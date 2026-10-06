//go:build linux

package main

// The file operations pi-durable's ExecutionEnv added over pi 0.80 (decision #87). Same
// shape as server.go: resolve within the root with openat2, act on fds or (dirfd, base),
// and return every failure as a FileErrorProto value. Still stateless: no handle outlives
// one call.

import (
	"context"
	"path"

	pb "github.com/simon/agent-platform/skeleton/daemon/gen/agentenvv1"
	"golang.org/x/sys/unix"
)

// ReadRange serves the client-side BinaryReader. The returned info carries the inode, so
// a client that opened one file can refuse a different file now at the same path.
func (s *server) ReadRange(_ context.Context, req *pb.ReadRangeRequest) (*pb.ReadRangeResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.ReadRangeResponse{Error: ferr}, nil
	}
	if req.GetOffset() < 0 {
		return &pb.ReadRangeResponse{Error: &pb.FileErrorProto{Code: "invalid", Message: "negative offset", Path: req.GetPath()}}, nil
	}
	// O_NONBLOCK: opening a FIFO must not hang the daemon; it is refused below anyway.
	flags := unix.O_RDONLY | unix.O_NONBLOCK
	if req.GetNoFollow() {
		flags |= unix.O_NOFOLLOW // a final-component symlink fails with ELOOP -> invalid
	}
	fd, err := s.root.open(rel, flags, 0)
	if err != nil {
		return &pb.ReadRangeResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer unix.Close(fd)
	var st unix.Stat_t
	if err := unix.Fstat(fd, &st); err != nil {
		return &pb.ReadRangeResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	switch st.Mode & unix.S_IFMT {
	case unix.S_IFREG:
	case unix.S_IFDIR:
		return &pb.ReadRangeResponse{Error: fileErr(unix.EISDIR, req.GetPath())}, nil
	default:
		return &pb.ReadRangeResponse{Error: &pb.FileErrorProto{Code: "invalid", Message: "not a regular file", Path: req.GetPath()}}, nil
	}
	n := int64(req.GetLength())
	if n > s.maxReadSize {
		n = s.maxReadSize
	}
	buf := make([]byte, n)
	got := 0
	for int64(got) < n {
		k, err := unix.Pread(fd, buf[got:], req.GetOffset()+int64(got))
		if err == unix.EINTR {
			continue
		}
		if err != nil {
			return &pb.ReadRangeResponse{Error: fileErr(err, req.GetPath())}, nil
		}
		if k == 0 {
			break // end of file: fewer bytes only here
		}
		got += k
	}
	return &pb.ReadRangeResponse{Data: buf[:got], Info: infoOf(path.Base(s.root.addrOf(rel)), s.root.addrOf(rel), &st)}, nil
}

func (s *server) Rename(_ context.Context, req *pb.RenameRequest) (*pb.VoidResponse, error) {
	srcRel, ferr := s.resolve(req.GetSource())
	if ferr != nil {
		return &pb.VoidResponse{Error: ferr}, nil
	}
	dstRel, ferr := s.resolve(req.GetDestination())
	if ferr != nil {
		return &pb.VoidResponse{Error: ferr}, nil
	}
	sfd, sbase, err := s.root.parent(srcRel)
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetSource())}, nil
	}
	defer unix.Close(sfd)
	dfd, dbase, err := s.root.parent(dstRel)
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetDestination())}, nil
	}
	defer unix.Close(dfd)
	// Neither final component is resolved: the entries themselves are renamed, a symlink
	// as a symlink, exactly like rename(2) on paths.
	if err := unix.Renameat(sfd, sbase, dfd, dbase); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetSource())}, nil
	}
	return &pb.VoidResponse{}, nil
}

func (s *server) Truncate(_ context.Context, req *pb.TruncateRequest) (*pb.VoidResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.VoidResponse{Error: ferr}, nil
	}
	if req.GetSize() < 0 {
		return &pb.VoidResponse{Error: &pb.FileErrorProto{Code: "invalid", Message: "negative size", Path: req.GetPath()}}, nil
	}
	fd, err := s.root.open(rel, unix.O_WRONLY|unix.O_NONBLOCK, 0)
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer unix.Close(fd)
	if err := unix.Ftruncate(fd, req.GetSize()); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.VoidResponse{}, nil
}

func (s *server) Flush(_ context.Context, req *pb.PathRequest) (*pb.VoidResponse, error) {
	rel, ferr := s.resolve(req.GetPath())
	if ferr != nil {
		return &pb.VoidResponse{Error: ferr}, nil
	}
	fd, err := s.root.open(rel, unix.O_RDONLY|unix.O_NONBLOCK, 0)
	if err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	defer unix.Close(fd)
	var st unix.Stat_t
	if err := unix.Fstat(fd, &st); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	if st.Mode&unix.S_IFMT == unix.S_IFDIR {
		return &pb.VoidResponse{Error: fileErr(unix.EISDIR, req.GetPath())}, nil
	}
	if err := unix.Fsync(fd); err != nil {
		return &pb.VoidResponse{Error: fileErr(err, req.GetPath())}, nil
	}
	return &pb.VoidResponse{}, nil
}
