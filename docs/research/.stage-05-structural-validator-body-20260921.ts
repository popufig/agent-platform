// Structural metadata only. Expectations are rendered from the frozen physical
// generation, never passed by a caller or learned from the inspected database.
import { types as structuralNativeTypes } from 'node:util';
const STRUCTURAL_EXPLICIT_SQL = `SELECT typeof(type) AS type_storage, CAST(type AS BLOB) AS type_value,
typeof(name) AS name_storage, CAST(name AS BLOB) AS name_value,
typeof(tbl_name) AS table_storage, CAST(tbl_name AS BLOB) AS table_value,
typeof(sql) AS sql_storage, CAST(sql AS BLOB) AS sql_value
FROM main.sqlite_schema WHERE sql IS NOT NULL
ORDER BY type COLLATE BINARY, name COLLATE BINARY`;
const STRUCTURAL_IMPLICIT_SQL = `SELECT typeof(type) AS type_storage, CAST(type AS BLOB) AS type_value,
typeof(name) AS name_storage, CAST(name AS BLOB) AS name_value,
typeof(tbl_name) AS table_storage, CAST(tbl_name AS BLOB) AS table_value,
typeof(sql) AS sql_storage, CAST(sql AS BLOB) AS sql_value
FROM main.sqlite_schema WHERE sql IS NULL
ORDER BY type COLLATE BINARY, name COLLATE BINARY`;
const STRUCTURAL_TEMP_SQL = 'SELECT name FROM temp.sqlite_schema';
const STRUCTURAL_MARKERS_SQL = `SELECT typeof(component) AS component_storage,
CAST(component AS BLOB) AS component_value, typeof(version) AS version_storage,
version AS version_value, typeof(applied_at_ms) AS time_storage, applied_at_ms AS time_value
FROM main.platform_schema_migrations ORDER BY component COLLATE BINARY`;
const STRUCTURAL_FK_SQL = 'PRAGMA main.foreign_key_check';
const STRUCTURAL_QUICK_SQL = 'PRAGMA main.quick_check';
class StructuralStoredCorruptionCandidate extends Error {
  constructor(){super('Global publication structural mismatch');}
}
function structuralCorrupt(): never { throw new StructuralStoredCorruptionCandidate(); }
const structuralSchemaKeys = Object.freeze(['type_storage','type_value','name_storage','name_value','table_storage','table_value','sql_storage','sql_value']);
const structuralMarkerKeys = Object.freeze(['component_storage','component_value','version_storage','version_value','time_storage','time_value']);
const structuralUtf8 = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const structuralTypedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const structuralBufferGetter = Object.getOwnPropertyDescriptor(structuralTypedArrayPrototype,'buffer')!.get!;
const structuralOffsetGetter = Object.getOwnPropertyDescriptor(structuralTypedArrayPrototype,'byteOffset')!.get!;
const structuralLengthGetter = Object.getOwnPropertyDescriptor(structuralTypedArrayPrototype,'byteLength')!.get!;
const structuralResizableGetter = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')!.get!;
function structuralRow(input: unknown, keys: readonly string[]): Record<string,unknown> {
  if(typeof input!=='object'||input===null||structuralNativeTypes.isProxy(input)||
     ![null,Object.prototype].includes(Object.getPrototypeOf(input)))throw new TypeError('Structural native row contract');
  const actual=Reflect.ownKeys(input);
  if(actual.length!==keys.length||actual.some((k,i)=>k!==keys[i]))throw new TypeError('Structural exact projection keys');
  for(const key of keys){const d=Object.getOwnPropertyDescriptor(input,key)!;if(!('value'in d)||!d.enumerable)throw new TypeError('Structural native projection accessor');}
  return input as Record<string,unknown>;
}
function structuralText(row: Record<string,unknown>, name: string): string {
  if(row[name+'_storage']!=='text')structuralCorrupt();
  const value=row[name+'_value'];
  if(typeof value!=='object'||value===null||structuralNativeTypes.isProxy(value)||!structuralNativeTypes.isUint8Array(value)||
     ![Uint8Array.prototype,Buffer.prototype].includes(Object.getPrototypeOf(value)))throw new TypeError('Structural native byte contract');
  const buffer=Reflect.apply(structuralBufferGetter,value,[]);
  if(!structuralNativeTypes.isArrayBuffer(buffer)||structuralNativeTypes.isSharedArrayBuffer(buffer)||
     Reflect.apply(structuralResizableGetter,buffer,[]))throw new TypeError('Structural fixed byte backing');
  const bytes=new Uint8Array(new Uint8Array(buffer,Reflect.apply(structuralOffsetGetter,value,[]),Reflect.apply(structuralLengthGetter,value,[])));
  let text: string;
  try{text=structuralUtf8.decode(bytes);}catch(error){if(error instanceof TypeError)structuralCorrupt();throw error;}
  if(text.includes('\0')||!Buffer.from(text,'utf8').equals(bytes))structuralCorrupt();
  return text;
}
function structuralInteger(row: Record<string,unknown>, name: string): bigint {
  if(row[name+'_storage']!=='integer')structuralCorrupt();
  const value=row[name+'_value'];
  if(typeof value!=='bigint'||value<-(1n<<63n)||value>=(1n<<63n))throw new TypeError('Structural signed-64 native projection');
  return value;
}
function assertStructuralObjectsCandidate(explicit: readonly unknown[], implicit: readonly unknown[]): void {
  if(explicit.length!==STRUCTURAL_EXPECTED_EXPLICIT.length||implicit.length!==STRUCTURAL_EXPECTED_IMPLICIT.length)structuralCorrupt();
  const names: string[]=[];
  for(let i=0;i<explicit.length;i++){
    const row=structuralRow(explicit[i],structuralSchemaKeys),expected=STRUCTURAL_EXPECTED_EXPLICIT[i]!;
    const type=structuralText(row,'type'),name=structuralText(row,'name'),table=structuralText(row,'table'),sql=structuralText(row,'sql');
    if(type!==expected.type||name!==expected.name||table!==expected.table||sql!==expected.sql)structuralCorrupt();
    names.push(name);
  }
  for(let i=0;i<implicit.length;i++){
    const row=structuralRow(implicit[i],structuralSchemaKeys),expected=STRUCTURAL_EXPECTED_IMPLICIT[i]!;
    const type=structuralText(row,'type'),name=structuralText(row,'name'),table=structuralText(row,'table');
    if(type!==expected.type||name!==expected.name||table!==expected.table||row.sql_storage!=='null'||row.sql_value!==null)structuralCorrupt();
    names.push(name);
  }
  // SQLite NOCASE folds ASCII only; Unicode lowercasing is not equivalent.
  const folded=new Set<string>();
  for(const name of names){const key=name.replace(/[A-Z]/g,c=>c.toLowerCase());if(folded.has(key))structuralCorrupt();folded.add(key);}
  if(folded.size!==STRUCTURAL_EXPECTED_EXPLICIT.length+STRUCTURAL_EXPECTED_IMPLICIT.length)structuralCorrupt();
  // This exact generation has zero AUTOINCREMENT owners. Exact full closure
  // consequently rejects sqlite_sequence itself and any supposed sequence row.
}
function assertStructuralMarkersCandidate(markers: readonly unknown[]): void {
  if(markers.length!==2)structuralCorrupt();
  const registry=structuralRow(markers[0],structuralMarkerKeys),authority=structuralRow(markers[1],structuralMarkerKeys);
  if(structuralText(registry,'component')!=='registry'||structuralText(authority,'component')!=='route-turn-authority'||
     structuralInteger(registry,'version')!==7n||structuralInteger(authority,'version')!==12n)structuralCorrupt();
  const first=structuralInteger(registry,'time'),last=structuralInteger(authority,'time');
  if(first<0n||last<0n||first>last)structuralCorrupt();
}
function assertStructuralObservationsCandidate(
  explicit: readonly unknown[], implicit: readonly unknown[], temporary: readonly unknown[],
  markers: readonly unknown[], foreignKeys: readonly unknown[], quick: readonly unknown[],
): void {
  assertStructuralObjectsCandidate(explicit,implicit);
  if(temporary.length!==0)structuralCorrupt();
  assertStructuralMarkersCandidate(markers);
  if(foreignKeys.length!==0||quick.length!==1)structuralCorrupt();
  const check=structuralRow(quick[0],['quick_check']);
  if(check.quick_check!=='ok')structuralCorrupt();
}
