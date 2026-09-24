// PSE-private selection body only: NOT a completed/ACTIVE PSE verifier.
import { issuePSEScopeRecipientCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import type { ContentOperationCandidate } from './.stage-05-pse-readers-api-20260921.ts';
import { readB1ScopesForPSECandidate } from './.stage-05-pse-readers-b1-20260921.ts';
import type { B1ScopeRoleCandidate,B1ScopeEvidenceCandidate } from './.stage-05-pse-readers-b1-20260921.ts';
import { readB2ScopesForPSECandidate } from './.stage-05-pse-readers-b2-20260921.ts';
import type { B2ContentRoleCandidate,B2ContentEvidenceCandidate } from './.stage-05-pse-readers-b2-20260921.ts';
import { readB3ScopesForPSECandidate } from './.stage-05-pse-readers-b3-20260921.ts';
import type { B3ContentRoleCandidate,B3ContentEvidenceCandidate } from './.stage-05-pse-readers-b3-20260921.ts';
import { compareSessionScopeCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
import type { SessionScopeCandidate } from './.stage-05-pse-readers-scopes-20260921.ts';
function selectPSEScopesCandidate(operation:ContentOperationCandidate,
 b1Role:B1ScopeRoleCandidate,b1Evidence:B1ScopeEvidenceCandidate,
 b2Role:B2ContentRoleCandidate,b2Evidence:B2ContentEvidenceCandidate,
 b3Role:B3ContentRoleCandidate,b3Evidence:B3ContentEvidenceCandidate):readonly SessionScopeCandidate[]{
 const recipient=issuePSEScopeRecipientCandidate(operation);
 // All three distinct producer identities authenticate before union/dedup.
 const one=readB1ScopesForPSECandidate(b1Role,b1Evidence,recipient);
 const two=readB2ScopesForPSECandidate(b2Role,b2Evidence,recipient);
 const three=readB3ScopesForPSECandidate(b3Role,b3Evidence,recipient);
 const merged=[...one,...two,...three].sort(compareSessionScopeCandidate);
 const scopes:SessionScopeCandidate[]=[];
 for(const scope of merged)if(scopes.length===0||compareSessionScopeCandidate(scopes[scopes.length-1]!,scope)!==0)scopes.push(scope);
 return Object.freeze(scopes);
}
