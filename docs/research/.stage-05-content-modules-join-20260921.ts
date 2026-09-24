// R-owned candidate semantic implementation, separate from its upstream API.
import { issueContentRecipientCandidate } from './.stage-05-content-modules-api-20260921.ts';
import type { ContentOperationCandidate } from './.stage-05-content-modules-api-20260921.ts';
import { readB2ContentForRCandidate } from './.stage-05-content-modules-b2-20260921.ts';
import type { B2ContentRoleCandidate,B2ContentEvidenceCandidate } from './.stage-05-content-modules-b2-20260921.ts';
import { readB3ContentForRCandidate } from './.stage-05-content-modules-b3-20260921.ts';
import type { B3ContentRoleCandidate,B3ContentEvidenceCandidate } from './.stage-05-content-modules-b3-20260921.ts';
import { sameContentCandidateV1 } from './.stage-05-content-modules-codec-20260921.ts';
export function assertInteractionContentInRCandidate(operation:ContentOperationCandidate,
 b2Role:B2ContentRoleCandidate,b2Evidence:B2ContentEvidenceCandidate,
 b3Role:B3ContentRoleCandidate,b3Evidence:B3ContentEvidenceCandidate):void {
 const recipient=issueContentRecipientCandidate(operation);
 const left=readB2ContentForRCandidate(b2Role,b2Evidence,recipient);
 const right=readB3ContentForRCandidate(b3Role,b3Evidence,recipient);
 if(left.scope.orgId!==right.scope.orgId||left.scope.agentId!==right.scope.agentId||
    left.scope.sessionId!==right.scope.sessionId||left.scope.mutationId!==right.scope.mutationId||
    !sameContentCandidateV1(left.content,right.content))throw new TypeError('candidate interaction content relation');
}
