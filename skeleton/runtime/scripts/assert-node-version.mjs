import { readFile } from "node:fs/promises";

const canonicalNodeVersionUrl = new URL("../.node-version", import.meta.url);
const supportedNodeVersion = (await readFile(canonicalNodeVersionUrl, "utf8")).trim();
const expectedProcessVersion = `v${supportedNodeVersion}`;

if (process.version !== expectedProcessVersion) {
  process.stderr.write(
    `unsupported Node runtime: expected ${expectedProcessVersion}, observed ${process.version}\n`,
  );
  process.exitCode = 1;
}
