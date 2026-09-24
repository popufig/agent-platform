export interface CompletedAU13DatabaseRoleCandidate { assertCompletedAU13DatabaseInJointSession():void }
export interface CompletedAU13DatabaseConstructionCandidate {
  createCompletedAU13DatabaseRole(lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedAU13DatabaseRoleCandidate;
  assertCompletedAU13DatabaseRole(role:CompletedAU13DatabaseRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void;
}
interface AU13DatabaseRecordCandidate {
  readonly factory:CompletedAU13DatabaseConstructionCandidate;
  readonly intrinsic:CompletedAStandardRecordCandidate;
  readonly seal:AU13SealRecordCandidate;
}
const aU13DatabaseRecordsCandidate=new WeakMap<object,AU13DatabaseRecordCandidate>();
function requireAU13DatabaseCandidate(role:CompletedAU13DatabaseRoleCandidate):AU13DatabaseRecordCandidate {
  const record=aU13DatabaseRecordsCandidate.get(role);
  if(record===undefined)throw new TypeError('A U13 database role origin');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.intrinsic.lifetime,record.intrinsic.acceptor);return record;
}
function publishAU13DatabaseCandidate(record:AU13DatabaseRecordCandidate):CompletedAU13DatabaseRoleCandidate {
  const role:CompletedAU13DatabaseRoleCandidate=Object.freeze({
    assertCompletedAU13DatabaseInJointSession(this:CompletedAU13DatabaseRoleCandidate):void {
      const own=requireAU13DatabaseCandidate(this);
      if(this!==role||own!==record)throw new TypeError('A U13 database method receiver');
      if(own.seal.databaseAttempted)throw new TypeError('A U13 database correlation already used');
      own.seal.databaseAttempted=true;
      const rows=readCompletedAStandardRowsCandidate(own.intrinsic);
      assertAU13DatabaseCorrelationCandidate(own.seal,rows.state,rows.bindings,rows.restores);
      own.seal.databasePassed=true;
    },
  });aU13DatabaseRecordsCandidate.set(role,record);return role;
}
function createAU13DatabaseConstructionCandidate(seal:AU13SealRecordCandidate,profile:CanonicalFinalV12ModelProfile):CompletedAU13DatabaseConstructionCandidate {
  const standard=createCompletedAStandardConstructionCandidate(profile);
  const factory:CompletedAU13DatabaseConstructionCandidate=Object.freeze({
    createCompletedAU13DatabaseRole(this:CompletedAU13DatabaseConstructionCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedAU13DatabaseRoleCandidate {
      if(this!==factory)throw new TypeError('A U13 database factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(seal.databaseAcquired||seal.databaseAttempted)throw new TypeError('A U13 database acquisition already used');
      seal.databaseAcquired=true;
      const inner=standard.createCompletedALocalIntrinsicRole(lifetime,acceptor,raw);
      standard.assertCompletedALocalIntrinsicRole(inner,lifetime,acceptor);
      const intrinsic=requireAStandardCandidate(inner);
      return publishAU13DatabaseCandidate(Object.freeze({factory,intrinsic,seal}));
    },
    assertCompletedAU13DatabaseRole(this:CompletedAU13DatabaseConstructionCandidate,role:CompletedAU13DatabaseRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void {
      if(this!==factory)throw new TypeError('A U13 database factory receiver');const record=requireAU13DatabaseCandidate(role);
      if(record.factory!==factory||record.seal!==seal||record.intrinsic.lifetime!==lifetime||record.intrinsic.acceptor!==acceptor)throw new TypeError('A U13 database expected factory/session');
    },
  });return factory;
}
