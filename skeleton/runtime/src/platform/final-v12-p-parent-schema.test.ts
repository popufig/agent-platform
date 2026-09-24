import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./registry-admin-policy-v12-publication-contribution.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../deployment-binding-authority-v4-schema.ts";
import { installCanonicalFinalV12ModelProfileSchema, loadCanonicalFinalV12ModelProfile, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,
  PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import { installCanonicalFinalV12SandboxProfileSchema, PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./sandbox-profile-v1.ts";
import { createCanonicalFinalV12SandboxProfile, parseCanonicalFinalV12SandboxProfile } from "./sandbox-profile-v1.ts";

const sandboxSeed = {
  configuredImageReference: `registry.example/agent-runtime@sha256:${"a".repeat(64)}`,
  resourceLimits: {
    commandDurationMs: 30_000, cpuMillis: 1_000, memoryBytes: 536_870_912, outputBytesMax: 1_048_576,
    pidsMax: 256, turnDurationMs: 120_000, workspaceBytesMax: 1_073_741_824, workspaceFilesMax: 100_000,
  },
};

test("final sandbox profile derives one immutable owner value and copies retained bytes", () => {
  const profile = createCanonicalFinalV12SandboxProfile(sandboxSeed);
  const bytes = profile.canonicalProfileBytes;
  bytes.fill(0);
  assert.notEqual(profile.canonicalProfileBytes[0], 0);
  assert.deepEqual(parseCanonicalFinalV12SandboxProfile(profile.canonicalProfileBytes).sandboxProfileId, profile.sandboxProfileId);
});

const P = createCanonicalFinalV12SandboxProfile(sandboxSeed);
const SECOND = createCanonicalFinalV12SandboxProfile({...sandboxSeed,
  configuredImageReference: `registry.example/agent-runtime@sha256:${"b".repeat(64)}`});
const MODEL = loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:"https://relay.example.test/openai/v1",
  AGENT_MODEL:"gpt-5.6-sol", AGENT_EFFORT:"high"});
const SAFE = "PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; " +
  "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF";
type Driver = "node:sqlite" | "better-sqlite3";
type Native = DatabaseSync | BetterSqlite.Database;
const open = (driver:Driver,path=":memory:"):Native => {
  const db=driver==="node:sqlite"?new DatabaseSync(path):new BetterSqlite(path);
  db.exec(SAFE);return db;
};
const profileFields = ["sandbox_profile_id","sandbox_profile_digest","adapter_kind","configured_image_reference",
  "base_image_digest","resource_limits_digest","network_policy_digest","guest_contract_digest","canonical_profile_bytes",
  "created_by_service_principal_id","created_trace_id","created_reason","created_at_ms"];
function profileValues(profile=P) {
  return [profile.sandboxProfileId,profile.sandboxProfileDigest,"DOCKER_PREVIEW",profile.configuredImageReference,
    profile.baseImageDigest,profile.resourceLimitsDigest,profile.networkPolicyDigest,profile.guestContractDigest,
    profile.canonicalProfileBytes,"profile-parent-test","seed","parent-contract",0];
}
function insertProfile(db:Native,profile=P,verb="INSERT",rowid:number|null=null,suffix="") {
  const fields=rowid===null?profileFields:["rowid",...profileFields];
  const values=rowid===null?profileValues(profile):[rowid,...profileValues(profile)];
  db.prepare(`${verb} INTO platform_sandbox_profiles (${fields.join(",")}) VALUES (${fields.map(()=>"?").join(",")}) ${suffix}`)
    .run(...values);
}
function installRealParents(db:Native,authority=true) {
  db.exec("BEGIN IMMEDIATE");
  try {
    // Consume whole owners. These are not miniature service/singleton fixture parents.
    for(const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS)db.exec(object.sql);
    if(db instanceof DatabaseSync) {
      // Preserve coverage of both existing Node-typed installers without a driver cast or fixture parent.
      installCanonicalFinalV12SandboxProfileSchema(db);
      installCanonicalFinalV12ModelProfileSchema(db);
    } else {
      for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
        PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS])db.exec(sql);
    }
    for(const sql of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT)db.exec(sql);
    db.prepare("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)").run("profile-parent-test");
    insertProfile(db);
    if(authority) {
      db.prepare("INSERT INTO platform_authority_state_model_profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(
        MODEL.profileDigest,MODEL.canonicalBytes,MODEL.source.provider,MODEL.source.api,MODEL.source.baseUrl,
        MODEL.source.modelId,MODEL.source.effort,1,"text",400000,128000,"profile-parent-test","seed","parent-contract",0);
      db.prepare("INSERT INTO platform_authority_state(singleton,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,updated_at_ms) VALUES (1,1,?,?,?,0)")
        .run(MODEL.profileDigest,P.sandboxProfileId,P.sandboxProfileDigest);
    }
    db.exec("COMMIT");
  } catch(error) {
    try {db.exec("ROLLBACK");} catch { /* Preserve the original setup error if SQLite already aborted. */ }
    throw error;
  }
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
  for(const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS)
    assert.equal((db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(object.name) as {sql:string}).sql,object.sql);
  const pTriggerNames=[...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS]
    .map(sql=>/^CREATE TRIGGER (\w+)/u.exec(sql)![1]!);
  assert.equal(pTriggerNames.length,6);
  assert.deepEqual((db.prepare("SELECT name FROM sqlite_schema WHERE type='trigger' AND tbl_name IN ('platform_sandbox_profiles','platform_authority_state_model_profile') ORDER BY name")
    .all() as Array<{name:string}>).map(row=>row.name),pTriggerNames.sort());
  const expectedNames=[...REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS.map(object=>object.name),
    "platform_sandbox_profiles","platform_authority_state_model_profile",...pTriggerNames,
    ...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.map(sql=>/^CREATE (?:TABLE|TRIGGER|INDEX) (\w+)/u.exec(sql)![1]!)].sort();
  assert.deepEqual((db.prepare("SELECT name FROM sqlite_schema WHERE name NOT GLOB 'sqlite_*' ORDER BY name")
    .all() as Array<{name:string}>).map(row=>row.name),expectedNames);
}
function profileSnapshot(db:Native) {
  return JSON.stringify(db.prepare("SELECT rowid,* FROM platform_sandbox_profiles ORDER BY rowid").all()
    .map(row=>({...row as object})));
}
function rejectsUnchanged(db:Native,action:()=>unknown,pattern:RegExp) {
  const before=profileSnapshot(db);
  assert.throws(action,pattern);
  assert.equal(profileSnapshot(db),before);
  assert.equal((db.prepare("SELECT count(*) AS n FROM platform_sandbox_profiles").get() as {n:number}).n,1);
}
// A private test child probes the P key; it is never a production parent, manifest or Stage-4 owner.
const PROBE = `CREATE TABLE profile_parent_key_probe (
  probe_id INTEGER PRIMARY KEY,
  sandbox_profile_id TEXT COLLATE BINARY NOT NULL,
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL,
  base_image_digest TEXT COLLATE BINARY NOT NULL,
  FOREIGN KEY (sandbox_profile_id,sandbox_profile_digest,base_image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id,sandbox_profile_digest,base_image_digest)
) STRICT`;
function probe(db:Native,ordinal=1,id:string=P.sandboxProfileId,digest:string=P.sandboxProfileDigest,image:string=P.baseImageDigest) {
  db.prepare("INSERT INTO profile_parent_key_probe VALUES (?,?,?,?)").run(ordinal,id,digest,image);
}

for(const driver of ["node:sqlite","better-sqlite3"] as const) {
  test(`${driver}: P has exactly its three BINARY non-partial profile candidate keys`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);
      const indexes=db.prepare("SELECT name,partial FROM pragma_index_list('platform_sandbox_profiles') WHERE [unique]=1")
        .all() as Array<{name:string;partial:number}>;
      assert.deepEqual(indexes.map(i=>i.name).sort(),[1,2,3].map(n=>`sqlite_autoindex_platform_sandbox_profiles_${n}`));
      const keys=indexes.map(i=>{
        assert.equal(i.partial,0);
        const key=(db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as
          Array<{name:string;coll:string}>).map(c=>{assert.equal(c.coll,"BINARY");return c.name;}).join(",");
        const ordinal=Number(i.name.slice(-1));
        assert.equal(key,["sandbox_profile_id","sandbox_profile_id,sandbox_profile_digest",
          "sandbox_profile_id,sandbox_profile_digest,base_image_digest"][ordinal-1]);
        return key;
      });
      assert.deepEqual(keys.sort(),["sandbox_profile_id","sandbox_profile_id,sandbox_profile_digest",
        "sandbox_profile_id,sandbox_profile_digest,base_image_digest"].sort());
      assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE name='platform_sandbox_profiles'").get() as object},{wr:0,strict:1});
    } finally {db.close();}
  });
  test(`${driver}: real P permits exact triple child commit and rejects each mismatching parent byte`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);db.exec(PROBE);
      db.exec("BEGIN IMMEDIATE");probe(db);db.exec("COMMIT");
      for(const [id,digest,image] of [[SECOND.sandboxProfileId,P.sandboxProfileDigest,P.baseImageDigest],
        [P.sandboxProfileId,SECOND.sandboxProfileDigest,P.baseImageDigest],
        [P.sandboxProfileId,P.sandboxProfileDigest,SECOND.baseImageDigest],
        [P.sandboxProfileId,P.sandboxProfileDigest,P.baseImageDigest.toUpperCase()]]) {
        assert.throws(()=>probe(db,2,id!,digest!,image!),/FOREIGN KEY constraint failed/u);
        assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,1);
      }
      assert.throws(()=>db.prepare("INSERT INTO profile_parent_key_probe VALUES (2,?,?,NULL)").run(P.sandboxProfileId,P.sandboxProfileDigest),/NOT NULL/u);
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
    } finally {db.close();}
  });
  for(const authority of [false,true]) for(const recursive of [0,1])
    test(`${driver}: all-domain retention with selector=${authority}, recursive=${recursive}`,()=>{
      const db=open(driver);
      try {
        installRealParents(db,authority);
        // OFF is a deliberately unsupported-mode negative control, not an operating-mode option.
        db.exec(`PRAGMA recursive_triggers=${recursive}`);
        for(const [profile,rowid] of [[P,null],[P,1],[SECOND,1],[SECOND,2]] as const)
          rejectsUnchanged(db,()=>insertProfile(db,profile,"INSERT OR REPLACE",rowid),/sandbox profile singleton already exists/u);
        for(const target of ["sandbox_profile_id","sandbox_profile_id,sandbox_profile_digest"])
          rejectsUnchanged(db,()=>insertProfile(db,P,"INSERT",null,
            `ON CONFLICT (${target}) DO UPDATE SET created_reason='rewritten'`),/sandbox profile singleton already exists/u);
        for(const column of ["rowid",...profileFields])
          rejectsUnchanged(db,()=>db.prepare(`UPDATE OR REPLACE platform_sandbox_profiles SET ${column}=${column}`).run(),/sandbox profile is immutable/u);
        rejectsUnchanged(db,()=>db.prepare("UPDATE OR REPLACE platform_sandbox_profiles SET rowid=2").run(),/sandbox profile is immutable/u);
        rejectsUnchanged(db,()=>db.prepare("DELETE FROM platform_sandbox_profiles").run(),/sandbox profile is retained/u);
        if(authority)rejectsUnchanged(db,()=>db.prepare("UPDATE platform_authority_state SET active_sandbox_profile_id=?,active_sandbox_profile_digest=? WHERE singleton=1")
          .run(SECOND.sandboxProfileId,SECOND.sandboxProfileDigest),/sandbox profile selector is immutable/u);
        assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
      } finally {db.close();}
    });
  test(`${driver}: new triple conflict target is resolved and rejected by the existing singleton guard`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);
      rejectsUnchanged(db,()=>insertProfile(db,P,"INSERT",null,
        "ON CONFLICT (sandbox_profile_id,sandbox_profile_digest,base_image_digest) DO UPDATE SET created_reason='rewritten'"),
      /sandbox profile singleton already exists/u);
    } finally {db.close();}
  });
  test(`${driver}: exact child rollback and retry preserve the retained real profile`,()=>{
    const db=open(driver);
    try {
      installRealParents(db);db.exec(PROBE);
      const before=profileSnapshot(db);
      db.exec("BEGIN IMMEDIATE");probe(db);db.exec("ROLLBACK");
      assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,0);
      assert.equal(profileSnapshot(db),before);
      db.exec("BEGIN IMMEDIATE");probe(db);db.exec("COMMIT");
      assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,1);
      assert.equal(profileSnapshot(db),before);
    } finally {db.close();}
  });
  test(`${driver}: committed triple child survives opposite-driver reopen with unchanged canonical parent`,()=>{
    const dir=mkdtempSync(join(tmpdir(),"profile-parent-contract-")),path=join(dir,"authority.sqlite");
    let db:Native|undefined;
    try {
      db=open(driver,path);installRealParents(db);db.exec(PROBE);probe(db);db.close();db=undefined;
      db=open(driver==="node:sqlite"?"better-sqlite3":"node:sqlite",path);
      assert.equal((db.prepare("SELECT count(*) AS n FROM profile_parent_key_probe").get() as {n:number}).n,1);
      const row=db.prepare("SELECT canonical_profile_bytes FROM platform_sandbox_profiles").get() as {canonical_profile_bytes:Uint8Array};
      assert.deepEqual(Buffer.from(row.canonical_profile_bytes),Buffer.from(P.canonicalProfileBytes));
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
      assert.throws(()=>probe(db!,2,P.sandboxProfileId,P.sandboxProfileDigest,SECOND.baseImageDigest),/FOREIGN KEY/u);
    } finally {db?.close();rmSync(dir,{recursive:true,force:true});}
  });
}
