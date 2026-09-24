// Research literal fragment for AST-private integration, NOT a production reader.
// Canonical-token provenance is not recipient/F04/reference authorization.
import {
  acceptCanonicalToolManifestV2,
  acceptCanonicalSkillVersionV2,
} from '../../skeleton/runtime/src/platform/registry-agent-assets-v2.ts';

export interface DraftToolSummary {
  readonly assetDigest: string;
  readonly byteSize: bigint;
  readonly name: string;
}

export interface DraftSkillSummary {
  readonly assetDigest: string;
  readonly byteSize: bigint;
  readonly fileCount: bigint;
  readonly directoryCount: bigint;
  readonly name: string;
  readonly allowedTools: readonly string[];
}

export function draftToolSummary(value: unknown): DraftToolSummary {
  const asset = acceptCanonicalToolManifestV2(value);
  return Object.freeze(Object.assign(Object.create(null), {
    assetDigest: asset.assetDigest,
    byteSize: BigInt(asset.byteSize),
    name: asset.manifest.name,
  }));
}

export function draftSkillSummary(value: unknown): DraftSkillSummary {
  const asset = acceptCanonicalSkillVersionV2(value);
  // Preserve CFG's existing intrinsic definition, including the root directory.
  const directories: string[] = ['.'];
  for (const file of asset.files) {
    let slash = file.filePath.indexOf('/');
    while (slash >= 0) {
      const directory = file.filePath.slice(0, slash);
      if (!directories.includes(directory)) directories.push(directory);
      slash = file.filePath.indexOf('/', slash + 1);
    }
  }
  return Object.freeze(Object.assign(Object.create(null), {
    assetDigest: asset.assetDigest,
    byteSize: BigInt(asset.byteSize),
    fileCount: BigInt(asset.fileCount),
    directoryCount: BigInt(directories.length),
    name: asset.name,
    allowedTools: Object.freeze([...asset.allowedTools]),
  }));
}
