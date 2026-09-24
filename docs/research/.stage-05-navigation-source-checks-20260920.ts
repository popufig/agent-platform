// Three temporal selection cuts in existing full-parent research flows.
// This test runner reads both families; it is NOT a production recipient.
import assert from 'node:assert/strict';
import {actionByNavigationRequest} from './.stage-05-b3-navigation-source-literal-20260920.mjs';
import {attemptsByRequest} from './.stage-05-b2-discovery-literals-20260918.mjs';
import {attemptByMutation,attemptByAction,firstPlanByAction,entryByAction} from './.stage-05-b3-discovery-literals-20260918.mjs';
const bytes=(s:string)=>Buffer.from(s,'utf8');
export function checkNavigationSourceCut(h:any,requestId:string,actionId:string|null,laterOwner:string|null,expectedLaterAttempts:number){
  const {all,S}=h;
  const key=[S.org_id,S.agent_id,S.session_id,requestId].map(bytes);
  const before=all('SELECT total_changes() AS n')[0].n;
  const source=all(attemptsByRequest.sql,key);assert.ok(source.length>0,'Request has its retained B2 binding source');
  const actions=all(actionByNavigationRequest.sql,key);assert.equal(actions.length,actionId===null?0:1);
  assert.doesNotMatch(actionByNavigationRequest.sql,/\b(?:JOIN|LIMIT|action_kind\s*=|visibility|status|rowid)\b/iu);
  if(actionId!==null){
    const action=actions[0];assert.equal(action.action_id_storage,'text');
    assert.equal(Buffer.from(action.action_id_value).toString(),actionId);
    assert.equal(Buffer.from(action.navigation_request_id_value).toString(),requestId);
    const actionKey=[...key.slice(0,3),action.action_id_value];
    const attempts=all(attemptByAction.sql,actionKey),plans=all(firstPlanByAction.sql,actionKey),entries=all(entryByAction.sql,actionKey);
    assert.equal(plans.length,1);assert.ok(attempts.length>0);assert.ok(entries.length>0);
    const bindingOwners=new Set(source.map((r:any)=>Buffer.from(r.admin_mutation_id_value).toString('base64')));
    // This equality/membership assertion is a valid-fixture witness, NOT an
    // early production filter discarding wrong-correlated stored children.
    for(const r of [...attempts,...entries])assert.ok(bindingOwners.has(Buffer.from(r.owner_mutation_id_value).toString('base64')));
    assert.ok(bindingOwners.has(Buffer.from(plans[0].first_owner_mutation_id_value).toString('base64')));
  }
  if(laterOwner!==null){
    assert.equal(source.length,2);
    assert.equal(all(attemptByMutation.sql,[...key.slice(0,3),bytes(laterOwner)]).length,expectedLaterAttempts);
    assert.equal(actions.length,1,'retained Action does not depend on later-owner attempt birth');
  }
  for(let i=0;i<key.length;i++){
    const wrong=[...key];wrong[i]=bytes('not-this-source-coordinate');
    assert.deepEqual(all(actionByNavigationRequest.sql,wrong),[]);
  }
  assert.deepEqual(all(actionByNavigationRequest.sql,[null,null,null,null]),[]);
  assert.equal(all('SELECT total_changes() AS n')[0].n,before);
}
