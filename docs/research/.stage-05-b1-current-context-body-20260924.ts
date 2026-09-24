import {createRequire as b1ContextCreateRequire} from 'node:module';
import type B1ContextBetter from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import {assertRegistryJointDatabaseSessionLifetimePairActiveV12} from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type {RegistryJointDatabaseSessionLifetimeV12,RegistryJointDatabaseSessionLifetimeAcceptorV12} from './.stage-05-frame-auth-literal-draft-20260921.ts';
// Research spelling only; complete F18 must retain the one fixed production driver edge.
const B1ContextBetterDriverCandidate=b1ContextCreateRequire(import.meta.url)('../../skeleton/runtime/node_modules/better-sqlite3') as typeof B1ContextBetter;
const b1ContextPrepareCandidate=B1ContextBetterDriverCandidate.prototype.prepare;
function assertCompletedB1CurrentContextRowsCandidate(rows:readonly unknown[]):void {
  for(const value of rows){const row=b1WorkspaceRow(value,B1_CURRENT_CONTEXT_KEYS_CANDIDATE);b1WorkspaceScope(row);assertB1CanonicalContextCandidate(row,'cwd','agent_env_json',null);}
}
// Private prototype for the X05 component of C05, not an additional provider position.
interface CompletedB1CurrentContextRoleCandidate {assertCompletedB1CurrentContexts():void;}
interface CompletedB1CurrentContextFactoryCandidate {
  createCompletedB1CurrentContext(lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:B1ContextBetter.Database):CompletedB1CurrentContextRoleCandidate;
  assertCompletedB1CurrentContextRole(role:CompletedB1CurrentContextRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void;
}
interface CompletedB1CurrentContextRecordCandidate {
  readonly factory:CompletedB1CurrentContextFactoryCandidate;
  readonly phase:'COMPLETED';
  readonly lifetime:RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly statement:B1ContextBetter.Statement;
}
const completedB1CurrentContextRolesCandidate=new WeakMap<object,CompletedB1CurrentContextRecordCandidate>();
function requireCompletedB1CurrentContextCandidate(role:CompletedB1CurrentContextRoleCandidate):CompletedB1CurrentContextRecordCandidate {
  const record=completedB1CurrentContextRolesCandidate.get(role);
  if(record===undefined||record.phase!=='COMPLETED')throw new TypeError('B1 current-context role is not genuine');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);
  return record;
}
function publishCompletedB1CurrentContextCandidate(record:CompletedB1CurrentContextRecordCandidate):CompletedB1CurrentContextRoleCandidate {
  const role:CompletedB1CurrentContextRoleCandidate=Object.freeze({
    assertCompletedB1CurrentContexts(this:CompletedB1CurrentContextRoleCandidate):void {
      const own=requireCompletedB1CurrentContextCandidate(this);
      if(this!==role||own!==record)throw new TypeError('B1 current-context method receiver');
      const rows=own.statement.all();
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(own.lifetime,own.acceptor);
      assertCompletedB1CurrentContextRowsCandidate(rows);
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(own.lifetime,own.acceptor);
    },
  });
  completedB1CurrentContextRolesCandidate.set(role,record);return role;
}
function createCompletedB1CurrentContextFactoryCandidate():CompletedB1CurrentContextFactoryCandidate {
  const factory:CompletedB1CurrentContextFactoryCandidate=Object.freeze({
    createCompletedB1CurrentContext(this:CompletedB1CurrentContextFactoryCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:B1ContextBetter.Database):CompletedB1CurrentContextRoleCandidate {
      if(this!==factory)throw new TypeError('B1 current-context factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(typeof raw!=='object'||raw===null||b1WorkspaceUtil.isProxy(raw)||!(raw instanceof B1ContextBetterDriverCandidate))throw new TypeError('B1 current-context native driver');
      const statement=Reflect.apply(b1ContextPrepareCandidate,raw,[B1_CURRENT_CONTEXT_SQL_CANDIDATE]) as B1ContextBetter.Statement;
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      return publishCompletedB1CurrentContextCandidate(Object.freeze({factory,phase:'COMPLETED',lifetime,acceptor,statement}));
    },
    assertCompletedB1CurrentContextRole(this:CompletedB1CurrentContextFactoryCandidate,role:CompletedB1CurrentContextRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void {
      if(this!==factory)throw new TypeError('B1 current-context factory receiver');
      const record=requireCompletedB1CurrentContextCandidate(role);
      if(record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor)throw new TypeError('B1 current-context expected factory/session mismatch');
    },
  });return factory;
}
