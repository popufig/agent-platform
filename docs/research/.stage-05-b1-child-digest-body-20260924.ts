type B1ChildDigestScalarCandidate=null|string|bigint;
type B1ChildDigestRowCandidate=Record<string,B1ChildDigestScalarCandidate>;
// Private fixed-projection decoding. It is not an authority reader or a public codec.
function decodeB1ChildDigestRowsCandidate(values:readonly unknown[],keys:readonly string[],layout:readonly (readonly [string,'TEXT'|'INTEGER',boolean,number])[]):B1ChildDigestRowCandidate[]{
  return values.map(value=>{
    const row=b1WorkspaceRow(value,keys),decoded:B1ChildDigestRowCandidate=Object.create(null);
    for(const [field,type,nullable,maximum]of layout){
      decoded[field]=nullable&&b1WorkspaceNull(row,field)?null:type==='INTEGER'?b1WorkspaceInteger(row,field,0n):field==='immutable_input_digest'?b1WorkspaceDigest(row,field):b1WorkspaceText(row,field,maximum);
    }
    return decoded;
  });
}
function hashB1ChildDigestTupleCandidate(domain:string,tuple:readonly string[],row:B1ChildDigestRowCandidate):B1ReconciliationHashCandidate {
  const hash=b1ReconciliationCreateHashCandidate('sha256');hash.update(domain+'\0','ascii');
  for(const field of tuple)appendB1ReconciliationFieldCandidate(hash,row[field]);
  return hash;
}
function assertB1ChildDigestTupleCandidate(domain:string,tuple:readonly string[],rows:readonly B1ChildDigestRowCandidate[]):void {
  for(const row of rows)if(hashB1ChildDigestTupleCandidate(domain,tuple,row).digest('hex')!==row.immutable_input_digest)b1WorkspaceCorrupt();
}
function assertCompletedB1ChildDigestRowsCandidate(
  lazyRows:readonly unknown[],lazyRecoveryRows:readonly unknown[],startupRows:readonly unknown[],workspaceRows:readonly unknown[],
  cleanupRows:readonly unknown[],cleanupRouteRows:readonly unknown[],restoreCrashRows:readonly unknown[],orphanRows:readonly unknown[],failedRows:readonly unknown[],
  routeMembershipRows:readonly unknown[],batchMembershipRows:readonly unknown[],
):void {
  const lazy=decodeB1ChildDigestRowsCandidate(lazyRows,B1_CHILD_LAZY_STARTUP_KEYS_CANDIDATE,B1_CHILD_LAZY_STARTUP_LAYOUT_CANDIDATE);
  const lazyRecovery=decodeB1ChildDigestRowsCandidate(lazyRecoveryRows,B1_CHILD_LAZY_RECOVERY_KEYS_CANDIDATE,B1_CHILD_LAZY_RECOVERY_LAYOUT_CANDIDATE);
  const startups=decodeB1ChildDigestRowsCandidate(startupRows,B1_CHILD_ROUTE_STARTUP_KEYS_CANDIDATE,B1_CHILD_ROUTE_STARTUP_LAYOUT_CANDIDATE);
  const workspace=decodeB1ChildDigestRowsCandidate(workspaceRows,B1_CHILD_WORKSPACE_KEYS_CANDIDATE,B1_CHILD_WORKSPACE_LAYOUT_CANDIDATE);
  const cleanups=decodeB1ChildDigestRowsCandidate(cleanupRows,B1_CHILD_CLEANUP_KEYS_CANDIDATE,B1_CHILD_CLEANUP_LAYOUT_CANDIDATE);
  const children=decodeB1ChildDigestRowsCandidate(cleanupRouteRows,B1_CHILD_CLEANUP_ROUTE_KEYS_CANDIDATE,B1_CHILD_CLEANUP_ROUTE_LAYOUT_CANDIDATE);
  const restoreCrashes=decodeB1ChildDigestRowsCandidate(restoreCrashRows,B1_CHILD_RESTORE_CRASH_KEYS_CANDIDATE,B1_CHILD_RESTORE_CRASH_LAYOUT_CANDIDATE);
  const orphans=decodeB1ChildDigestRowsCandidate(orphanRows,B1_CHILD_ORPHAN_KEYS_CANDIDATE,B1_CHILD_ORPHAN_LAYOUT_CANDIDATE);
  const failed=decodeB1ChildDigestRowsCandidate(failedRows,B1_CHILD_FAILED_RECOVERY_KEYS_CANDIDATE,B1_CHILD_FAILED_RECOVERY_LAYOUT_CANDIDATE);
  const routeMembers=decodeB1ChildDigestRowsCandidate(routeMembershipRows,B1_CHILD_ROUTE_MEMBERSHIP_KEYS_CANDIDATE,B1_CHILD_ROUTE_MEMBERSHIP_LAYOUT_CANDIDATE);
  const batchMembers=decodeB1ChildDigestRowsCandidate(batchMembershipRows,B1_CHILD_BATCH_MEMBERSHIP_KEYS_CANDIDATE,B1_CHILD_BATCH_MEMBERSHIP_LAYOUT_CANDIDATE);
  assertB1ChildDigestTupleCandidate(B1_CHILD_LAZY_STARTUP_DOMAIN_CANDIDATE,B1_CHILD_LAZY_STARTUP_TUPLE_CANDIDATE,lazy);
  assertB1ChildDigestTupleCandidate(B1_CHILD_LAZY_RECOVERY_DOMAIN_CANDIDATE,B1_CHILD_LAZY_RECOVERY_TUPLE_CANDIDATE,lazyRecovery);
  assertB1ChildDigestTupleCandidate(B1_CHILD_ROUTE_STARTUP_DOMAIN_CANDIDATE,B1_CHILD_ROUTE_STARTUP_TUPLE_CANDIDATE,startups);
  assertB1ChildDigestTupleCandidate(B1_CHILD_WORKSPACE_DOMAIN_CANDIDATE,B1_CHILD_WORKSPACE_TUPLE_CANDIDATE,workspace);
  assertB1ChildDigestTupleCandidate(B1_CHILD_RESTORE_CRASH_DOMAIN_CANDIDATE,B1_CHILD_RESTORE_CRASH_TUPLE_CANDIDATE,restoreCrashes);
  assertB1ChildDigestTupleCandidate(B1_CHILD_ORPHAN_DOMAIN_CANDIDATE,B1_CHILD_ORPHAN_TUPLE_CANDIDATE,orphans);
  assertB1ChildDigestTupleCandidate(B1_CHILD_FAILED_RECOVERY_DOMAIN_CANDIDATE,B1_CHILD_FAILED_RECOVERY_TUPLE_CANDIDATE,failed);
  // Derive cleanup membership from all retained startups, not from the supplied child list.
  const sourceByRoute=new Map<string,B1ChildDigestRowCandidate>(),sourcesByBatch=new Map<string,B1ChildDigestRowCandidate[]>();
  for(const row of startups){
    const route=row.route_id as string,batch=row.batch_id as string;
    if(sourceByRoute.has(route))b1WorkspaceCorrupt();sourceByRoute.set(route,row);
    const group=sourcesByBatch.get(batch);if(group===undefined)sourcesByBatch.set(batch,[row]);else group.push(row);
  }
  const parents=new Map<string,B1ChildDigestRowCandidate>(),batches=new Set<string>(),childrenByParent=new Map<string,B1ChildDigestRowCandidate[]>(),seen=new Set<string>();
  const batchesById=new Map<string,B1ChildDigestRowCandidate>(),routesByBatch=new Map<string,B1ChildDigestRowCandidate[]>(),routeIds=new Set<string>();
  for(const row of batchMembers){const id=row.batch_id as string;if(batchesById.has(id))b1WorkspaceCorrupt();batchesById.set(id,row);}
  for(const row of routeMembers){
    const id=row.route_id as string,batch=row.batch_id as string;if(routeIds.has(id))b1WorkspaceCorrupt();routeIds.add(id);
    const group=routesByBatch.get(batch);if(group===undefined)routesByBatch.set(batch,[row]);else group.push(row);
  }
  for(const row of cleanups){
    const id=row.recovery_operation_id as string,batch=row.batch_id as string;
    if(parents.has(id)||batches.has(batch))b1WorkspaceCorrupt();parents.set(id,row);batches.add(batch);
    const declared=batchesById.get(batch),members=routesByBatch.get(batch)??[],startupMembers=sourcesByBatch.get(batch)??[];
    if(declared===undefined||declared.scope_id!==row.scope_id||declared.scope_epoch!==row.scope_epoch||declared.declared_member_count!==BigInt(members.length)||members.length===0||startupMembers.length!==members.length)b1WorkspaceCorrupt();
    const ordinals=new Set<bigint>();
    for(const member of members){
      const source=sourceByRoute.get(member.route_id as string);if(source===undefined)b1WorkspaceCorrupt();
      for(const field of B1_CHILD_ROUTE_MEMBERSHIP_TUPLE_CANDIDATE)if(member[field]!==source[field])b1WorkspaceCorrupt();
      const ordinal=member.batch_member_ordinal as bigint;if(ordinal>=BigInt(members.length)||ordinals.has(ordinal))b1WorkspaceCorrupt();ordinals.add(ordinal);
    }
  }
  for(const row of children){
    const id=row.recovery_operation_id as string,parent=parents.get(id),source=sourceByRoute.get(row.route_id as string);
    if(parent===undefined||source===undefined)b1WorkspaceCorrupt();
    for(const field of ['scope_id','scope_epoch','batch_id'])if(row[field]!==parent[field])b1WorkspaceCorrupt();
    for(const field of ['org_id','agent_id','session_id','route_id','scope_id','scope_epoch','batch_id','batch_member_ordinal','generation','sandbox_instance_id','config_version','configuration_digest','resolved_bundle_digest','deployment_epoch','workspace_manifest_id','workspace_revision','image_digest','label_set_digest','transport','bootstrap_mount_source','skills_mount_source','workspace_mount_source','bootstrap_mount_destination','skills_mount_destination','workspace_mount_destination','bootstrap_mount_rw','skills_mount_rw','workspace_mount_rw'])if(row[field]!==source[field])b1WorkspaceCorrupt();
    for(const [child,original]of [['known_container_name','container_name'],['known_host_ip','host_ip'],['known_host_port','host_port'],['known_guest_port','guest_port'],['ordinal','batch_member_ordinal']])if(row[child]!==source[original])b1WorkspaceCorrupt();
    const identity=JSON.stringify([id,row.route_id]);if(seen.has(identity))b1WorkspaceCorrupt();seen.add(identity);
    const group=childrenByParent.get(id);if(group===undefined)childrenByParent.set(id,[row]);else group.push(row);
  }
  for(const parent of cleanups){
    const id=parent.recovery_operation_id as string,actual=childrenByParent.get(id)??[],expected=sourcesByBatch.get(parent.batch_id as string)??[];
    if(actual.length!==expected.length||expected.some(row=>!seen.has(JSON.stringify([id,row.route_id]))))b1WorkspaceCorrupt();
    actual.sort((left,right)=>{for(const field of ['org_id','agent_id','session_id','route_id']){const result=Buffer.compare(Buffer.from(left[field] as string,'utf8'),Buffer.from(right[field] as string,'utf8'));if(result!==0)return result;}return 0;});
    const hash=hashB1ChildDigestTupleCandidate(B1_CHILD_CLEANUP_DOMAIN_CANDIDATE,B1_CHILD_CLEANUP_TUPLE_CANDIDATE,parent);
    appendB1ReconciliationFieldCandidate(hash,BigInt(actual.length));
    for(const row of actual)for(const field of B1_CHILD_CLEANUP_ROUTE_TUPLE_CANDIDATE)appendB1ReconciliationFieldCandidate(hash,row[field]);
    if(hash.digest('hex')!==parent.immutable_input_digest)b1WorkspaceCorrupt();
  }
}
