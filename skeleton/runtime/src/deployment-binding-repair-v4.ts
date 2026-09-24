import { isCanonicalBindingV4, type CanonicalBindingV4 } from "./deployment-binding-v4.ts";

const PERMIT_BRAND = Symbol("FileRepairPermitV4");
const permits = new WeakMap<object, CanonicalBindingV4>();
const consumed = new WeakSet<object>();

export type FileRepairPermitV4 = Readonly<{ readonly [PERMIT_BRAND]: true }>;
export type FileRepairActionV4 = Readonly<{ readonly expectedBinding: CanonicalBindingV4; readonly dispatch: () => Promise<void> }>;
export type FileRepairResultV4 = Readonly<{ readonly outcome: "REPAIRED" | "ALREADY_EXACT" }>;

export type RepairErrorCodeV4 = "INVALID_PERMIT" | "REPAIR_REPLAY" | "REPAIR_CONFLICT" | "REPAIR_FAILED";
export class RepairProvenanceErrorV4 extends Error {
  constructor(readonly code: RepairErrorCodeV4, message: string, options: { readonly cause?: unknown } = {}) { super(message, options); this.name = "RepairProvenanceErrorV4"; }
}

export interface ALocalRepairProvenancePortV1 {
  readonly mintFileRepairPermit: (binding: CanonicalBindingV4) => FileRepairPermitV4;
  readonly acceptFileRepair: (permit: FileRepairPermitV4, action: FileRepairActionV4) => Promise<FileRepairResultV4>;
}

export function createALocalRepairProvenancePort(): ALocalRepairProvenancePortV1 {
  const mintFileRepairPermit = (binding: CanonicalBindingV4): FileRepairPermitV4 => {
    if (!isCanonicalBindingV4(binding)) throw new RepairProvenanceErrorV4("INVALID_PERMIT", "binding must be minted by the v4 owner");
    const permit = Object.freeze({ [PERMIT_BRAND]: true as const });
    permits.set(permit, binding);
    return permit;
  };
  const acceptFileRepair = async (permit: FileRepairPermitV4, action: FileRepairActionV4): Promise<FileRepairResultV4> => {
    if (permit === null || typeof permit !== "object" || (permit as Record<PropertyKey, unknown>)[PERMIT_BRAND] !== true || !permits.has(permit)) throw new RepairProvenanceErrorV4("INVALID_PERMIT", "permit was not minted by this closure");
    if (consumed.has(permit)) throw new RepairProvenanceErrorV4("REPAIR_REPLAY", "repair permit is single-use");
    const expected = permits.get(permit)!;
    if (action === null || typeof action !== "object" || action.expectedBinding !== expected || typeof action.dispatch !== "function") throw new RepairProvenanceErrorV4("REPAIR_CONFLICT", "repair action does not match the minted binding");
    consumed.add(permit);
    try {
      await action.dispatch();
      return Object.freeze({ outcome: "REPAIRED" as const });
    } catch (error) {
      throw new RepairProvenanceErrorV4("REPAIR_FAILED", "repair dispatch failed closed", { cause: error });
    }
  };
  return Object.freeze({ mintFileRepairPermit, acceptFileRepair });
}
