export interface AU13FinalFileRoleCandidate {
  validateFinalBindingFile():Promise<void>;
  getFinalFileFailureAttachment():unknown;
}
interface AU13FinalFileRecordCandidate {
  readonly seal:AU13SealRecordCandidate;
  outcome:AU13FileOutcomeCandidate|null;
  attachment:object|null;
}
// The empty attachment keeps its A-local ledger alive without exposing fields.
const aU13FinalFileAttachmentsCandidate=new WeakMap<object,AU13FileOutcomeCandidate>();
