package main

import (
	"errors"
	"io/fs"

	pb "github.com/simon/agent-platform/skeleton/daemon/gen/agentenvv1"
	"golang.org/x/sys/unix"
)

// fileErr maps a Go/errno failure onto pi's FileErrorCode set (types.ts:119-127).
//
// Every failure becomes a VALUE on an OK gRPC response, because types.ts:257-258
// requires that operation methods never throw. A non-OK gRPC status is reserved
// for the wire itself breaking.
func fileErr(err error, addressed string) *pb.FileErrorProto {
	if err == nil {
		return nil
	}
	code := "unknown"
	var tooBig *overSizedError
	switch {
	// The path is fine; the request is not satisfiable as asked. `invalid` rather than
	// `unknown`, which is reserved for the wire breaking -- a model that reads
	// "unknown" retries, and this will never succeed on a retry.
	case errors.As(err, &tooBig):
		code = "invalid"
	case errors.Is(err, unix.ENOENT), errors.Is(err, fs.ErrNotExist):
		code = "not_found"
	case errors.Is(err, unix.EACCES), errors.Is(err, unix.EPERM), errors.Is(err, fs.ErrPermission):
		code = "permission_denied"
	case errors.Is(err, unix.ENOTDIR):
		code = "not_directory"
	case errors.Is(err, unix.EISDIR):
		code = "is_directory"
	// EXDEV is what RESOLVE_* returns on an attempted escape, and ELOOP is a
	// magic link refused by RESOLVE_NO_MAGICLINKS. Both are "you addressed
	// something outside your namespace", which is `invalid`, not `not_found`:
	// reporting not_found would tell a tenant that probing is worth repeating.
	case errors.Is(err, unix.EXDEV), errors.Is(err, unix.ELOOP):
		code = "invalid"
	case errors.Is(err, unix.ENAMETOOLONG), errors.Is(err, unix.EINVAL):
		code = "invalid"
	case errors.Is(err, unix.ENOSYS), errors.Is(err, unix.EOPNOTSUPP):
		code = "not_supported"
	case errors.Is(err, unix.ENOTEMPTY):
		code = "invalid"
	case errors.Is(err, unix.EAGAIN):
		// Only reachable after the bounded retry loop in resolve_linux.go gave
		// up. rpc-executionenv.md §2 forbids surfacing a raw EAGAIN -- it is a
		// transient kernel condition with no meaning to a model, and an agent
		// told "try again" rewrites its plan instead.
		code = "unknown"
	case errors.Is(err, unix.ECANCELED):
		code = "aborted"
	}
	return &pb.FileErrorProto{Code: code, Message: err.Error(), Path: addressed}
}

func execErr(code, message string) *pb.ExecutionErrorProto {
	return &pb.ExecutionErrorProto{Code: code, Message: message}
}
