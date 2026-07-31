# Deliberately empty

This agent gets no manifest tools -- only the three built-ins from `tools.ts`
(`bash`, `read`, `write`).

The directory has to exist: `loadFleet` refuses a `toolsDir` that is missing, because a
mistyped path and an intentionally empty tool set are indistinguishable at runtime and
only one of them is a configuration.

`loadManifestTools` scans `*.json` only, so this file is invisible to it.
