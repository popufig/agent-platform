//go:build linux

package main

import (
	"errors"
	"fmt"
	"os"
	"path"
	"strings"
	"time"

	"golang.org/x/sys/unix"
)

// The flag pair from decision #5.6 as revised.
//
// RESOLVE_IN_ROOT, not RESOLVE_BENEATH: nd_jump_root() in fs/namei.c returns
// -EXDEV unconditionally under LOOKUP_BENEATH when it meets an absolute symlink,
// BEFORE testing whether the target is a descendant. Absolute symlinks pointing
// inside the sandbox are everywhere in a real rootfs (node_modules/.bin, pnpm
// store links, venvs), so RESOLVE_BENEATH breaks ordinary tool use.
// RESOLVE_IN_ROOT reinterprets them relative to the resolution root instead: the
// link resolves, and it still cannot escape.
//
// RESOLVE_NO_MAGICLINKS is non-negotiable -- it is what blocks /proc/self/fd/N
// and /proc/<pid>/root re-entry.
const resolveFlags = unix.RESOLVE_IN_ROOT | unix.RESOLVE_NO_MAGICLINKS

// EAGAIN retry budget.
//
// RESOLVE_IN_ROOT returns EAGAIN when the kernel cannot prove a ".." component
// did not escape during a racing rename or mount. runc measured ~3%
// container-start failures under an adversarial rename script saturating 16
// cores; their fix was 128 internal retries plus a deadline-bounded loop.
//
// Decision #7 puts tenant code in-guest, so a tenant can trigger this
// deliberately. Blast radius is self-DoS, not escape -- but a daemon treating
// EAGAIN as fatal produces flaky failures a tenant can summon on demand.
const (
	maxEagainRetries = 128
	eagainDeadline   = 2 * time.Millisecond
)

// probeOpenat2 is the Gate B startup probe. The daemon refuses to boot when this
// returns false.
//
// This is not defensive boilerplate. cyphar/filepath-securejoin and Go's stdlib
// treat ENOSYS as the signal to SILENTLY fall back to component-walk resolution
// -- the exact race openat2 exists to eliminate. Under gVisor (syscall 437 absent
// from both syscall tables) or a restrictive seccomp profile, a daemon that
// shrugged at ENOSYS would hold a containment guarantee it does not have.
// Failing closed converts a silent security downgrade into a loud refusal.
func probeOpenat2() error {
	fd, err := unix.Openat2(unix.AT_FDCWD, ".", &unix.OpenHow{
		Flags:   unix.O_RDONLY | unix.O_PATH,
		Resolve: resolveFlags,
	})
	if err != nil {
		return fmt.Errorf("openat2(RESOLVE_IN_ROOT|RESOLVE_NO_MAGICLINKS): %w", err)
	}
	_ = unix.Close(fd)
	return nil
}

func kernelRelease() string {
	var u unix.Utsname
	if err := unix.Uname(&u); err != nil {
		return "unknown"
	}
	return unix.ByteSliceToString(u.Release[:])
}

// root holds the resolution root as an O_PATH directory fd, opened once at
// startup. Every path operation is dirfd-relative against it.
//
// `owner`, when set, is the identity every file and directory this root CREATES is
// handed to. This is not cosmetic. Decision #17 runs tenant code as an unprivileged uid while
// the daemon stays root (it needs CAP_SYS_ADMIN at boot to build the namespace).
// Without a handover the two identities disagree about the same workspace: the
// agent writes a file over RPC as root 0644, and then its own `npm install` cannot
// touch it. The workspace belongs to the SESSION, so everything in it belongs to
// the tenant -- the daemon is a privileged helper, not an owner.
type root struct {
	fd      int
	addr    string // the addressed prefix pi sees, e.g. "/workspace"
	hostDir string // where it actually lives, for exec's working directory
	owner   *tenantCredential
}

func openRoot(hostDir, addr string) (*root, error) {
	fd, err := unix.Open(hostDir, unix.O_RDONLY|unix.O_DIRECTORY|unix.O_CLOEXEC, 0)
	if err != nil {
		return nil, fmt.Errorf("open root %s: %w", hostDir, err)
	}
	// Store the CANONICAL spelling. canonical() compares a path the kernel resolved
	// (via readlink on /proc/self/fd/N, always fully resolved) against this string, so
	// a -root argument containing a symlink -- "/data/current" for a release
	// directory, say -- would make that lexical prefix test fail for every path.
	resolved, rerr := os.Readlink(fmt.Sprintf("/proc/self/fd/%d", fd))
	if rerr != nil {
		_ = unix.Close(fd)
		return nil, fmt.Errorf("canonicalize root %s: %w", hostDir, rerr)
	}
	return &root{fd: fd, addr: path.Clean(addr), hostDir: resolved}, nil
}

// setOwner enables the ownership handover described on the root type.
func (r *root) setOwner(c *tenantCredential) { r.owner = c }

// handOver gives an already-open object to the tenant.
//
// Reads the current owner first so this is idempotent and so a file the tenant
// already owns costs one fstat and no chown. A hydrated workspace whose files
// arrived root-owned is handed over on first write.
func (r *root) handOver(fd int) error {
	if r.owner == nil {
		return nil
	}
	var st unix.Stat_t
	if err := unix.Fstat(fd, &st); err != nil {
		return err
	}
	if st.Uid == r.owner.uid && st.Gid == r.owner.gid {
		return nil
	}
	return unix.Fchown(fd, int(r.owner.uid), int(r.owner.gid))
}

// handOverAt is handOver for a name that is not open, used right after mkdirat.
// AT_SYMLINK_NOFOLLOW so a symlink swapped into the slot cannot redirect the chown.
func (r *root) handOverAt(dirFD int, name string) error {
	if r.owner == nil {
		return nil
	}
	return unix.Fchownat(dirFD, name, int(r.owner.uid), int(r.owner.gid), unix.AT_SYMLINK_NOFOLLOW)
}

// rel converts an addressed path from the client into a root-relative path.
//
// IMPORTANT: this is ADDRESSING, not containment. Per decision #9, a path rule is
// never a boundary -- Shell.exec bypasses this layer entirely. Containment comes
// from the mount namespace (decision #20); openat2 + this.fd is depth. If this
// function were wrong in the client's favour, openat2 would still refuse to escape
// the root. It exists to give good errors and a stable namespace, nothing more.
func (r *root) rel(p string) (string, error) {
	if p == "" {
		return "", errors.New("empty path")
	}
	c := path.Clean(p)
	if !path.IsAbs(c) {
		// Relative paths are relative to cwd, which the client resolves before
		// sending. A relative path arriving here is a client bug.
		return "", fmt.Errorf("path must be absolute: %q", p)
	}
	// "/" is its own prefix, so it needs the empty string: r.addr+"/" would be "//"
	// and no real path starts with that. Decision #18 made this the PRODUCTION
	// configuration, not an edge case -- under -isolate the addressed root IS "/".
	prefix := r.addr
	if prefix == "/" {
		prefix = ""
	}
	switch {
	case c == r.addr:
		return ".", nil
	case strings.HasPrefix(c, prefix+"/"):
		return strings.TrimPrefix(c, prefix+"/"), nil
	default:
		return "", fmt.Errorf("path outside %s: %q", r.addr, p)
	}
}

// addr is the inverse of rel: a root-relative path back to what the client sees.
func (r *root) addrOf(rel string) string {
	if rel == "." || rel == "" {
		return r.addr
	}
	return path.Join(r.addr, rel)
}

// open resolves rel within the root and returns a raw fd.
func (r *root) open(rel string, flags int, mode uint32) (int, error) {
	how := &unix.OpenHow{
		Flags:   uint64(flags) | unix.O_CLOEXEC,
		Mode:    uint64(mode),
		Resolve: resolveFlags,
	}
	deadline := time.Now().Add(eagainDeadline)
	var err error
	for i := 0; i < maxEagainRetries; i++ {
		var fd int
		fd, err = unix.Openat2(r.fd, rel, how)
		if err == nil {
			return fd, nil
		}
		if !errors.Is(err, unix.EAGAIN) {
			return -1, err
		}
		if time.Now().After(deadline) {
			break
		}
	}
	return -1, err
}

// openFile is open() wrapped as an *os.File. The caller owns Close.
func (r *root) openFile(rel string, flags int, mode uint32) (*os.File, error) {
	fd, err := r.open(rel, flags, mode)
	if err != nil {
		return nil, err
	}
	return os.NewFile(uintptr(fd), r.addrOf(rel)), nil
}

// parent resolves everything up to the final path component and returns a dirfd
// plus the untouched basename.
//
// This is the TOCTOU-free shape and the reason it is worth the extra call: the
// FINAL component is never path-resolved. Mutating operations (unlink, mkdir,
// stat-without-follow) then run as *at() calls against (dirfd, base), so a
// symlink swapped in at the last component after we looked cannot redirect us.
// Resolving the whole path and then acting on the result is the bug this avoids.
func (r *root) parent(rel string) (dirFD int, base string, err error) {
	if rel == "." {
		return -1, "", errors.New("cannot address the root itself")
	}
	dir, base := path.Split(rel)
	base = strings.TrimSuffix(base, "/")
	if base == "" || base == "." || base == ".." {
		return -1, "", fmt.Errorf("invalid final component in %q", rel)
	}
	dir = path.Clean(dir)
	if dir == "" {
		dir = "."
	}
	fd, err := r.open(dir, unix.O_RDONLY|unix.O_DIRECTORY|unix.O_PATH, 0)
	if err != nil {
		return -1, "", err
	}
	return fd, base, nil
}

// mkdirAll creates rel and any missing parents, each step dirfd-relative so no
// intermediate component is ever resolved as a whole path.
func (r *root) mkdirAll(rel string, mode uint32) error {
	if rel == "." || rel == "" {
		return nil
	}
	// Every segment is resolved from r.fd with its full accumulated prefix, NOT by
	// chaining one segment's dirfd into the next.
	//
	// `[R]` The chained-dirfd version was wrong in a way that only showed up on
	// symlinks: RESOLVE_IN_ROOT treats the dirfd it is given as the resolution root,
	// so an absolute symlink at an intermediate segment resolved against THAT segment
	// rather than against the session root, and `..` was clamped there too. That is
	// decision #18's bug reintroduced per-segment -- writeFile would fail with
	// not_found on a path that readTextFile and listDir resolve happily, because those
	// pass the whole relative path with r.fd as the root. One code path must not have
	// different symlink semantics from the others.
	//
	// The cost is one extra open per level. Depths here are small and a wrong
	// resolution is not worth saving them.
	prefix := ""
	for _, seg := range strings.Split(rel, "/") {
		if seg == "" || seg == "." {
			continue
		}
		dirFD := r.fd
		if prefix != "" {
			fd, err := r.open(prefix, unix.O_RDONLY|unix.O_DIRECTORY|unix.O_PATH, 0)
			if err != nil {
				return err
			}
			dirFD = fd
		}
		mkErr := unix.Mkdirat(dirFD, seg, mode)
		if mkErr == nil {
			// Only chown what we actually created. An existing directory keeps
			// whatever ownership it had -- silently reassigning it would be a way
			// to walk up a shared tree taking things over.
			mkErr = r.handOverAt(dirFD, seg)
		} else if errors.Is(mkErr, unix.EEXIST) {
			mkErr = nil
		}
		if prefix != "" {
			_ = unix.Close(dirFD)
		}
		if mkErr != nil {
			return mkErr
		}
		prefix = path.Join(prefix, seg)
	}
	return nil
}

// ensureParent is what makes writeFile/appendFile satisfy types.ts:277 ("creating
// parent directories when supported").
func (r *root) ensureParent(rel string) error {
	dir := path.Dir(rel)
	if dir == "." || dir == "/" {
		return nil
	}
	return r.mkdirAll(dir, 0o755)
}

// removeAll deletes (dirFD, base) recursively, never re-resolving a path.
func removeAllAt(dirFD int, base string) error {
	err := unix.Unlinkat(dirFD, base, 0)
	if err == nil || errors.Is(err, unix.ENOENT) {
		return nil
	}
	if !errors.Is(err, unix.EISDIR) && !errors.Is(err, unix.EPERM) && !errors.Is(err, unix.ENOTEMPTY) {
		return err
	}
	sub, oerr := unix.Openat(dirFD, base, unix.O_RDONLY|unix.O_DIRECTORY|unix.O_NOFOLLOW|unix.O_CLOEXEC, 0)
	if oerr != nil {
		return err
	}
	names, rerr := readNames(sub, base)
	if rerr != nil {
		_ = unix.Close(sub)
		return rerr
	}
	for _, n := range names {
		if cerr := removeAllAt(sub, n); cerr != nil {
			_ = unix.Close(sub)
			return cerr
		}
	}
	_ = unix.Close(sub)
	return unix.Unlinkat(dirFD, base, unix.AT_REMOVEDIR)
}

// readNames lists a directory fd without taking ownership of it.
func readNames(dirFD int, name string) ([]string, error) {
	dup, err := unix.Dup(dirFD)
	if err != nil {
		return nil, err
	}
	f := os.NewFile(uintptr(dup), name)
	defer f.Close()
	return f.Readdirnames(-1)
}

// canonical resolves rel through symlinks, contained by RESOLVE_IN_ROOT, and
// returns the addressed canonical path.
//
// Reading /proc/self/fd here is safe and is not a RESOLVE_NO_MAGICLINKS
// violation: we are asking the kernel to name an fd WE already opened under the
// resolve flags, not resolving client input through a magic link.
func (r *root) canonical(rel string) (string, error) {
	fd, err := r.open(rel, unix.O_PATH, 0)
	if err != nil {
		return "", err
	}
	defer unix.Close(fd)
	hostPath, err := os.Readlink(fmt.Sprintf("/proc/self/fd/%d", fd))
	if err != nil {
		return "", err
	}
	inner, err := filepathRelUnder(r.hostDir, hostPath)
	if err != nil {
		return "", err
	}
	return r.addrOf(inner), nil
}

func filepathRelUnder(base, target string) (string, error) {
	base = path.Clean(base)
	target = path.Clean(target)
	if target == base {
		return ".", nil
	}
	// Same "/" is its own prefix problem as rel(): base+"/" would be "//".
	if base == "/" {
		base = ""
	}
	if strings.HasPrefix(target, base+"/") {
		return strings.TrimPrefix(target, base+"/"), nil
	}
	return "", fmt.Errorf("resolved path %q escaped root %q", target, base)
}
