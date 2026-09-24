// Research-only fixed R-private relation over minimum separately authenticated
// B1/B3 facts. No SQL, reader, decoder or recipient authority is granted here.
export {};
interface ReconciliationSourceForRV12 {
  readonly orgId:string;readonly agentId:string;readonly sessionId:string;readonly reconciliationId:string;
  readonly workspaceVersion:bigint;readonly workspaceManifestId:string|null;readonly captureOperationId:string|null;
}
interface ReconciliationCaptureForRV12 {
  readonly orgId:string;readonly agentId:string;readonly sessionId:string;readonly operationId:string;readonly mutationId:string;
}
interface ReconciliationWorkspaceProofForRV12 {
  readonly orgId:string;readonly agentId:string;readonly sessionId:string;
  readonly workspaceVersion:bigint;readonly workspaceManifestId:string|null;readonly publicationMutationId:string|null;
}
function reconciliationCapturePublicationMatchesV12(sources:readonly ReconciliationSourceForRV12[],captures:readonly ReconciliationCaptureForRV12[],proofs:readonly ReconciliationWorkspaceProofForRV12[]):boolean {
  const scope=(r:{readonly orgId:string;readonly agentId:string;readonly sessionId:string})=>[r.orgId,r.agentId,r.sessionId];
  const versions=new Map<string,ReconciliationWorkspaceProofForRV12>(),publishers=new Map<string,ReconciliationCaptureForRV12>(),operationIds=new Set<string>(),boundaries=new Set<string>();
  for(const proof of proofs){const key=JSON.stringify([...scope(proof),proof.workspaceVersion.toString()]);if(versions.has(key))return false;versions.set(key,proof);}
  for(const capture of captures){const key=JSON.stringify([...scope(capture),capture.mutationId]);if(publishers.has(key)||operationIds.has(capture.operationId))return false;publishers.set(key,capture);operationIds.add(capture.operationId);}
  for(const source of sources){
    if(boundaries.has(source.reconciliationId))return false;boundaries.add(source.reconciliationId);
    const proof=versions.get(JSON.stringify([...scope(source),source.workspaceVersion.toString()]));
    if(proof===undefined||proof.workspaceManifestId!==source.workspaceManifestId)return false;
    const capture=proof.publicationMutationId===null?undefined:publishers.get(JSON.stringify([...scope(proof),proof.publicationMutationId]));
    if(source.captureOperationId!==(capture?.operationId??null))return false;
  }
  return true;
}
