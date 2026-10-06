//go:build linux

package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log"
	"os"
	"os/exec"
	"path"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"syscall"
	"time"

	pb "github.com/simon/agent-platform/skeleton/daemon/gen/agentenvv1"
	"golang.org/x/sys/unix"
)

// server implements the AgentEnv service.
//
// It is deliberately STATELESS: no per-connection cwd, no session affinity, no
// chdir. Every request carries an absolute addressed path and Exec carries its own
// working directory. A stateful daemon would need per-connection cleanup, would
// make concurrent RPCs on one connection order-dependent, and would create a
// second place where "which directory am I in" can be wrong.
type server struct {
	pb.UnimplementedAgentEnvServer
	root        *root
	openat2OK   bool
	execEnv     []string
	maxReadSize int64
	// Where createTempDir/createTempFile land. Under -isolate this is /tmp, a
	// never-captured tmpfs -- so a temp file structurally cannot reach the durable
	// store (lifecycle.md §2, decision #12).
	tempDir string
	// nil means tenant code runs as the daemon's own uid. Production must never
	// leave this nil -- see decision #17 and CVE-2026-46695.
	tenant   *tenantCredential
	isolated bool
}

// resolve is the shared front half of every filesystem handler.
func (s *server) resolve(p string) (string, *pb.FileErrorProto) {
	rel, err := s.root.rel(p)
	if err != nil {
		return "", &pb.FileErrorProto{Code: "invalid", Message: err.Error(), Path: p}
	}
	return rel, nil
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

func (s *server) ReadTextFile(_ context.Context, req *pb.PathRequest) (*pb.ReadTextFileResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.ReadTextFileResponse{Error: ferr}, nil
	}
	b, err := s.readAll(rel)
	if err != nil {
		return &pb.ReadTextFileResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.ReadTextFileResponse{Content: string(b)}, nil
}

func (s *server) ReadBinaryFile(_ context.Context, req *pb.PathRequest) (*pb.ReadBinaryFileResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.ReadBinaryFileResponse{Error: ferr}, nil
	}
	b, err := s.readAll(rel)
	if err != nil {
		return &pb.ReadBinaryFileResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.ReadBinaryFileResponse{Content: b}, nil
}

func (s *server) readAll(rel string) ([]byte, error) {
	f, err := s.root.openFile(rel, unix.O_RDONLY, 0)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	if st, serr := f.Stat(); serr == nil && st.IsDir() {
		return nil, unix.EISDIR
	}

	// REFUSE an oversized read; never truncate it silently.
	//
	// `[R]` This used to be io.ReadAll(io.LimitReader(f, maxReadSize)), which returns
	// exactly maxReadSize bytes with a nil error -- so the model received a file that
	// ended mid-line and had no way to know. That is the same silent-divergence class
	// as trap 1 below, and unlike readTextLines' maxLines the caller never asked for a
	// budget: -max-read is our limit, not their request. An error the model can act on
	// beats a corrupt prefix it cannot detect.
	//
	// Read one byte past the limit rather than trusting st.Size(), which is 0 for
	// procfs and other generated files.
	b, err := io.ReadAll(io.LimitReader(f, s.maxReadSize+1))
	if err != nil {
		return nil, err
	}
	if int64(len(b)) > s.maxReadSize {
		return nil, &overSizedError{limit: s.maxReadSize}
	}
	return b, nil
}

// overSizedError maps to FileErrorCode "invalid": the path is fine, the request is
// not satisfiable as asked.
type overSizedError struct{ limit int64 }

func (e *overSizedError) Error() string {
	return fmt.Sprintf("file exceeds the %d byte single-read limit; read it in ranges or via exec", e.limit)
}

func (s *server) ReadTextLines(_ context.Context, req *pb.ReadTextLinesRequest) (*pb.ReadTextLinesResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.ReadTextLinesResponse{Error: ferr}, nil
	}
	b, err := s.readAll(rel)
	if err != nil {
		return &pb.ReadTextLinesResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	lines := splitLinesJS(string(b))
	if n := int(req.GetMaxLines()); n > 0 && len(lines) > n {
		lines = lines[:n]
	}
	return &pb.ReadTextLinesResponse{Lines: lines}, nil
}

// splitLinesJS reproduces JavaScript's String.split(/\r\n|\n|\r/).
//
// Trap 1 from rpc-executionenv.md §3, and the reason the conformance suite exists:
// a Go implementation splitting on "\n" alone silently returns DIFFERENT LINE
// COUNTS for any file containing a bare \r. Not a crash -- a quiet divergence from
// the reference NodeExecutionEnv that only shows up as an off-by-N in a tool.
//
// These are not good semantics. They are pi's semantics, and pi's callers were
// written against them.
func splitLinesJS(s string) []string {
	out := make([]string, 0, 16)
	start := 0
	for i := 0; i < len(s); i++ {
		switch s[i] {
		case '\n':
			out = append(out, s[start:i])
			start = i + 1
		case '\r':
			out = append(out, s[start:i])
			if i+1 < len(s) && s[i+1] == '\n' {
				i++
			}
			start = i + 1
		}
	}
	return append(out, s[start:])
}

// ---------------------------------------------------------------------------
// Writes
// ---------------------------------------------------------------------------

func (s *server) WriteFile(_ context.Context, req *pb.WriteFileRequest) (*pb.VoidResponse, error) {
	return s.write(req, unix.O_WRONLY|unix.O_CREAT|unix.O_TRUNC)
}

func (s *server) AppendFile(_ context.Context, req *pb.WriteFileRequest) (*pb.VoidResponse, error) {
	return s.write(req, unix.O_WRONLY|unix.O_CREAT|unix.O_APPEND)
}

func (s *server) write(req *pb.WriteFileRequest, flags int) (*pb.VoidResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.VoidResponse{Error: ferr}, nil
	}
	// types.ts:277,279 -- both writeFile and appendFile create parent directories.
	if err := s.root.ensureParent(rel); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	f, err := s.root.openFile(rel, flags, 0o644)
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer f.Close()
	if err := s.root.handOver(int(f.Fd())); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	if _, err := f.Write(req.GetContent()); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.VoidResponse{}, nil
}

func (s *server) CreateDir(_ context.Context, req *pb.CreateDirRequest) (*pb.VoidResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.VoidResponse{Error: ferr}, nil
	}
	if req.GetRecursive() {
		if err := s.root.mkdirAll(rel, 0o755); err != nil {
			return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
		}
		return &pb.VoidResponse{}, nil
	}
	dirFD, base, err := s.root.parent(rel)
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer unix.Close(dirFD)
	if err := unix.Mkdirat(dirFD, base, 0o755); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	if err := s.root.handOverAt(dirFD, base); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.VoidResponse{}, nil
}

func (s *server) Remove(_ context.Context, req *pb.RemoveRequest) (*pb.VoidResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.VoidResponse{Error: ferr}, nil
	}
	dirFD, base, err := s.root.parent(rel)
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer unix.Close(dirFD)

	if req.GetRecursive() {
		err = removeAllAt(dirFD, base)
	} else {
		err = unix.Unlinkat(dirFD, base, 0)
		if errors.Is(err, unix.EISDIR) || errors.Is(err, unix.EPERM) {
			err = unix.Unlinkat(dirFD, base, unix.AT_REMOVEDIR)
		}
	}
	if err != nil && req.GetForce() && errors.Is(err, unix.ENOENT) {
		err = nil
	}
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.VoidResponse{}, nil
}

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

func (s *server) FileInfo(_ context.Context, req *pb.PathRequest) (*pb.FileInfoResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.FileInfoResponse{Error: ferr}, nil
	}
	var st unix.Stat_t
	if rel == "." {
		if err := unix.Fstatat(s.root.fd, "", &st, unix.AT_EMPTY_PATH); err != nil {
			return &pb.FileInfoResponse{Error: fileErr(err, req.GetPath())}, nil
		}
		return &pb.FileInfoResponse{Info: infoOf(path.Base(s.root.addr), s.root.addr, &st)}, nil
	}
	dirFD, base, err := s.root.parent(rel)
	if err != nil {
		return &pb.FileInfoResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer unix.Close(dirFD)
	// AT_SYMLINK_NOFOLLOW: types.ts:281 says fileInfo does not follow symlinks.
	// Combined with parent(), the final component is never resolved -- so a
	// symlink swapped in after we looked cannot redirect the stat.
	if err := unix.Fstatat(dirFD, base, &st, unix.AT_SYMLINK_NOFOLLOW); err != nil {
		return &pb.FileInfoResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.FileInfoResponse{Info: infoOf(base, s.root.addrOf(rel), &st)}, nil
}

func (s *server) ListDir(_ context.Context, req *pb.PathRequest) (*pb.ListDirResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.ListDirResponse{Error: ferr}, nil
	}
	dirFD, err := s.root.open(rel, unix.O_RDONLY|unix.O_DIRECTORY, 0)
	if err != nil {
		return &pb.ListDirResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer unix.Close(dirFD)
	names, err := readNames(dirFD, req.GetPath())
	if err != nil {
		return &pb.ListDirResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	sort.Strings(names)
	entries := make([]*pb.FileInfoProto, 0, len(names))
	for _, n := range names {
		var st unix.Stat_t
		if err := unix.Fstatat(dirFD, n, &st, unix.AT_SYMLINK_NOFOLLOW); err != nil {
			continue // raced away between readdir and stat; an absence, not an error
		}
		info := infoOf(n, path.Join(s.root.addrOf(rel), n), &st)
		// Trap 2 from rpc-executionenv.md §3: the reference NodeExecutionEnv
		// lstats every entry and SILENTLY DROPS what it cannot classify, because
		// FileKind has exactly three members (types.ts:116) and there is nowhere
		// to report a FIFO, socket or device node. Preserved deliberately -- it is
		// the safe direction -- but it means "the file exists and listDir does not
		// show it" is expected behaviour, not a bug.
		if info == nil {
			continue
		}
		entries = append(entries, info)
	}
	return &pb.ListDirResponse{Entries: entries}, nil
}

func infoOf(name, addressed string, st *unix.Stat_t) *pb.FileInfoProto {
	var kind string
	switch st.Mode & unix.S_IFMT {
	case unix.S_IFREG:
		kind = "file"
	case unix.S_IFDIR:
		kind = "directory"
	case unix.S_IFLNK:
		kind = "symlink"
	default:
		return nil // unclassifiable -- see trap 2 above
	}
	return &pb.FileInfoProto{
		Name:    name,
		Path:    addressed,
		Kind:    kind,
		Size:    st.Size,
		MtimeMs: st.Mtim.Nano() / int64(time.Millisecond),
		Mode:    uint32(st.Mode & 0o7777),
		Ino:     st.Ino,
		Dev:     uint64(st.Dev),
	}
}

func (s *server) CanonicalPath(_ context.Context, req *pb.PathRequest) (*pb.PathResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.PathResponse{Error: ferr}, nil
	}
	p, err := s.root.canonical(rel)
	if err != nil {
		return &pb.PathResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.PathResponse{Path: p}, nil
}

// ---------------------------------------------------------------------------
// Temp files
//
// `[R]` These used to be created INSIDE the session root on the reasoning that they
// would be captured with it. Under -isolate they go to /tmp instead (main.go), which
// is the never-captured tmpfs -- deliberately, per lifecycle.md Â§2: a temp file is by
// definition not durable state, and putting tenant scratch next to /etc and /usr in a
// root of "/" is worse.
//
// `[U]` Consequence worth knowing: the returned path is outside the tool-layer policy
// roots (decision #23), so a model handed "/tmp/tmp-XXXX" and passing it back as a
// `path` argument is refused. Either the policy grows a second root or callers use
// createTempDir inside the workspace. Not resolved here.
// ---------------------------------------------------------------------------

func (s *server) CreateTempDir(_ context.Context, req *pb.CreateTempDirRequest) (*pb.PathResponse, error) {
	prefix := orDefault(req.GetPrefix(), "tmp-")
	hostDir, err := os.MkdirTemp(s.tempBase(), prefix)
	if err != nil {
		return &pb.PathResponse{Error: fileErr(err, "")}, nil
	}
	if s.tenant != nil {
		if err := os.Chown(hostDir, int(s.tenant.uid), int(s.tenant.gid)); err != nil {
			return &pb.PathResponse{Error: fileErr(err, hostDir)}, nil
		}
	}
	return s.addressed(hostDir)
}

func (s *server) CreateTempFile(_ context.Context, req *pb.CreateTempFileRequest) (*pb.PathResponse, error) {
	f, err := os.CreateTemp(s.tempBase(), req.GetPrefix()+"*"+req.GetSuffix())
	if err != nil {
		return &pb.PathResponse{Error: fileErr(err, "")}, nil
	}
	defer f.Close()
	if err := s.root.handOver(int(f.Fd())); err != nil {
		return &pb.PathResponse{Error: fileErr(err, f.Name())}, nil
	}
	return s.addressed(f.Name())
}

func (s *server) tempBase() string {
	if s.tempDir != "" {
		return s.tempDir
	}
	return s.root.hostDir
}

// addressed converts a host path the daemon created itself into the addressed path
// the client sees.
//
// Not path.Base + addrOf: once tempDir can differ from the root (as it does under
// -isolate, where the root is "/" and temp is "/tmp"), a basename loses the
// intermediate directories and produces a path that does not exist.
func (s *server) addressed(hostPath string) (*pb.PathResponse, error) {
	rel, err := filepath.Rel(s.root.hostDir, hostPath)
	// `..` alone or a leading `../` means escape. A bare HasPrefix(rel, "..") also
	// rejects a legitimate name like "..cache", which os.MkdirTemp can produce from a
	// caller-supplied prefix.
	if err != nil || rel == ".." || strings.HasPrefix(rel, "../") {
		// We created this object a moment ago. Returning an error without removing it
		// would leak one directory or file per rejected call.
		if rerr := os.RemoveAll(hostPath); rerr != nil {
			log.Printf("warning: could not remove %s after rejecting it: %v", hostPath, rerr)
		}
		return &pb.PathResponse{Error: &pb.FileErrorProto{
			Code:    "invalid",
			Message: fmt.Sprintf("%s is not inside the root %s", hostPath, s.root.hostDir),
			Path:    hostPath,
		}}, nil
	}
	return &pb.PathResponse{Path: s.root.addrOf(rel)}, nil
}

func orDefault(v, d string) string {
	if v == "" {
		return d
	}
	return v
}

// ---------------------------------------------------------------------------
// Exec
// ---------------------------------------------------------------------------

// Exec streams output chunks then exactly one result.
//
// Note what this handler does NOT do: it does not validate paths inside the
// command string. It cannot. `sh -c "cat ../../etc/passwd"` never touches the RPC
// layer, which is decision #9's governing insight and precisely why the mount
// namespace -- not this code -- is the boundary. openat2 above hardens the RPC
// path so it is not INDEPENDENTLY exploitable; it was never the containment.
func (s *server) Exec(req *pb.ExecRequest, stream pb.AgentEnv_ExecServer) error {
	ctx := stream.Context()
	if req.GetTimeoutMs() > 0 {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, time.Duration(req.GetTimeoutMs())*time.Millisecond)
		defer cancel()
	}

	workDir := s.root.hostDir
	if c := req.GetCwd(); c != "" {
		rel, ferr := s.resolve(c)
		if ferr != nil {
			return stream.Send(resultEvent(execErr("spawn_error", ferr.GetMessage()), 0, pb.ExecResult_TERM_REASON_EXITED, 0))
		}
		hp, err := s.root.hostPathOf(rel)
		if err != nil {
			return stream.Send(resultEvent(execErr("spawn_error", err.Error()), 0, pb.ExecResult_TERM_REASON_EXITED, 0))
		}
		workDir = hp
	}

	base := s.execEnv
	if req.GetNoInheritEnv() {
		// pi's inheritEnv === false: nothing of the Session's projection, only what a
		// process needs to start, plus the caller's own variables.
		base = []string{"PATH=" + defaultExecPath, "HOME=/workspace"}
	}
	env := mergeEnv(base, req.GetEnv())
	var cmd *exec.Cmd
	if argv := req.GetArgv(); len(argv) > 0 {
		// No shell. The program is looked up in the TENANT's PATH, not the daemon's:
		// exec.Command would consult the daemon's own environment.
		prog, lerr := lookPath(argv[0], envValue(env, "PATH"))
		if lerr != nil {
			return stream.Send(resultEvent(execErr("spawn_error", lerr.Error()), 0, pb.ExecResult_TERM_REASON_EXITED, 0))
		}
		cmd = exec.CommandContext(ctx, prog, argv[1:]...)
		cmd.Args[0] = argv[0]
	} else {
		cmd = exec.CommandContext(ctx, "/bin/sh", "-c", req.GetCommand())
	}
	cmd.Dir = workDir
	cmd.Env = env
	// Own process group so a timeout kills the whole tree, not just /bin/sh.
	sp := &syscall.SysProcAttr{Setpgid: true}
	if s.tenant != nil {
		// Decision #17. Every read-only bind mount in namespace_linux.go is
		// worthless against a tenant who can become root in the guest and simply
		// remount it rw -- which is exactly how CVE-2026-46695 (CVSS 10.0) worked.
		sp.Credential = &syscall.Credential{Uid: s.tenant.uid, Gid: s.tenant.gid}
	}
	cmd.SysProcAttr = sp
	cmd.Cancel = func() error {
		if cmd.Process != nil {
			return syscall.Kill(-cmd.Process.Pid, syscall.SIGKILL)
		}
		return nil
	}

	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return stream.Send(resultEvent(execErr("spawn_error", err.Error()), 0, pb.ExecResult_TERM_REASON_EXITED, 0))
	}
	stderr, err := cmd.StderrPipe()
	if err != nil {
		return stream.Send(resultEvent(execErr("spawn_error", err.Error()), 0, pb.ExecResult_TERM_REASON_EXITED, 0))
	}
	if err := cmd.Start(); err != nil {
		return stream.Send(resultEvent(execErr("spawn_error", err.Error()), 0, pb.ExecResult_TERM_REASON_EXITED, 0))
	}

	var mu sync.Mutex // gRPC streams are not safe for concurrent Send
	var wg sync.WaitGroup
	pump := func(r io.Reader, which pb.ExecChunk_Stream) {
		defer wg.Done()
		buf := make([]byte, 32*1024)
		for {
			n, rerr := r.Read(buf)
			if n > 0 {
				mu.Lock()
				_ = stream.Send(&pb.ExecEvent{Event: &pb.ExecEvent_Chunk{Chunk: &pb.ExecChunk{
					Stream: which,
					Data:   append([]byte(nil), buf[:n]...),
				}}})
				mu.Unlock()
			}
			if rerr != nil {
				return
			}
		}
	}
	wg.Add(2)
	go pump(stdout, pb.ExecChunk_STREAM_STDOUT)
	go pump(stderr, pb.ExecChunk_STREAM_STDERR)
	wg.Wait()
	waitErr := cmd.Wait()

	exitCode, reason, sig := classifyExit(cmd.ProcessState, waitErr, ctx)
	mu.Lock()
	defer mu.Unlock()
	return stream.Send(resultEvent(nil, exitCode, reason, sig))
}

// classifyExit implements Adjudication D.
//
// nodejs.ts:389 reports exitCode 0 for a signal-killed process, so an OOM-killed
// build currently reads to the model as a PASS. We return 128+signal, the POSIX
// shell convention -- 137 for SIGKILL is a number the model has seen a million
// times -- plus a discriminant so programmatic callers never parse the number.
//
// Not an error: the command RAN. How it ended is the result, not a failure of the
// call. Making it an error would force every call site to handle a non-error in
// its error path.
func classifyExit(st *os.ProcessState, waitErr error, ctx context.Context) (int32, pb.ExecResult_TermReason, int32) {
	if ctx.Err() == context.DeadlineExceeded {
		return 128 + int32(syscall.SIGKILL), pb.ExecResult_TERM_REASON_TIMEOUT, int32(syscall.SIGKILL)
	}
	if st == nil {
		if waitErr != nil {
			return -1, pb.ExecResult_TERM_REASON_EXITED, 0
		}
		return 0, pb.ExecResult_TERM_REASON_EXITED, 0
	}
	if ws, ok := st.Sys().(syscall.WaitStatus); ok && ws.Signaled() {
		sig := int32(ws.Signal())
		return 128 + sig, pb.ExecResult_TERM_REASON_SIGNALED, sig
	}
	return int32(st.ExitCode()), pb.ExecResult_TERM_REASON_EXITED, 0
}

func resultEvent(e *pb.ExecutionErrorProto, code int32, reason pb.ExecResult_TermReason, sig int32) *pb.ExecEvent {
	return &pb.ExecEvent{Event: &pb.ExecEvent_Result{Result: &pb.ExecResult{
		Error:      e,
		ExitCode:   code,
		TermReason: reason,
		Signal:     sig,
	}}}
}

func envValue(env []string, name string) string {
	for i := len(env) - 1; i >= 0; i-- {
		if strings.HasPrefix(env[i], name+"=") {
			return env[i][len(name)+1:]
		}
	}
	return ""
}

// lookPath finds an executable regular file for `name` along `pathList`; a name with a
// slash is used as given.
func lookPath(name, pathList string) (string, error) {
	if name == "" {
		return "", errors.New("empty program name")
	}
	if strings.Contains(name, "/") {
		return name, nil
	}
	for _, dir := range filepath.SplitList(pathList) {
		if dir == "" {
			dir = "."
		}
		p := filepath.Join(dir, name)
		if st, err := os.Stat(p); err == nil && st.Mode().IsRegular() && st.Mode()&0o111 != 0 {
			return p, nil
		}
	}
	return "", fmt.Errorf("%s: not found in PATH", name)
}

// mergeEnv layers per-request overrides onto the allowlisted base.
//
// It must NEVER return nil. os/exec treats a nil Cmd.Env as "inherit the parent's
// environment" and an empty non-nil slice as "empty" -- a one-character difference
// that would silently undo execenv_linux.go's whole reason for existing. Pinned by
// TestMergeEnvNeverReturnsNil.
func mergeEnv(base []string, overrides map[string]string) []string {
	if len(overrides) == 0 {
		if base == nil {
			return []string{}
		}
		return base
	}
	out := make([]string, 0, len(base)+len(overrides))
	skip := make(map[string]bool, len(overrides))
	for k := range overrides {
		skip[k] = true
	}
	for _, kv := range base {
		if i := strings.IndexByte(kv, '='); i > 0 && skip[kv[:i]] {
			continue
		}
		out = append(out, kv)
	}
	for k, v := range overrides {
		out = append(out, k+"="+v)
	}
	return out
}

func (r *root) hostPathOf(rel string) (string, error) {
	fd, err := r.open(rel, unix.O_PATH|unix.O_DIRECTORY, 0)
	if err != nil {
		return "", err
	}
	defer unix.Close(fd)
	return os.Readlink(fmt.Sprintf("/proc/self/fd/%d", fd))
}

func (s *server) Health(_ context.Context, _ *pb.HealthRequest) (*pb.HealthResponse, error) {
	return &pb.HealthResponse{
		Root:                    s.root.addr,
		Openat2ResolveSupported: s.openat2OK,
		Kernel:                  kernelRelease(),
		Isolated:                s.isolated,
	}, nil
}
