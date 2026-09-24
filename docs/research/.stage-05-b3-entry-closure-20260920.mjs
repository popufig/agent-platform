// Research-only B3-local selection algorithm, NOT a production reader or ABI.
// The test harness supplies a native read function. Production construction,
// recipient authentication and F16/F18 placement remain unselected.
import {types} from 'node:util';
import {entryByKey} from './.stage-05-b3-discovery-literals-20260918.mjs';

const scope = ['org_id', 'agent_id', 'session_id'];
export const referenceFields = Object.freeze([
  'parent_entry_id', 'leaf_target_entry_id',
  'label_target_entry_id', 'compaction_first_kept_entry_id',
]);
const bufferPrototype = Buffer.prototype;
const bytePrototype = Uint8Array.prototype;
const ownKeys = entryByKey.fields.flatMap(f => [f + '_storage', f + '_value']);
const storageClasses = new Set(['null', 'integer', 'real', 'text', 'blob']);

function copyBytes(value) {
  if (types.isProxy(value) || !types.isUint8Array(value)
      || ![bufferPrototype, bytePrototype].includes(Object.getPrototypeOf(value))) {
    throw new TypeError('non-native B3 locator byte representation');
  }
  return Buffer.from(value);
}

function arrayValues(array) {
  if (!Array.isArray(array) || types.isProxy(array)
      || Object.getPrototypeOf(array) !== Array.prototype) {
    throw new TypeError('non-native B3 locator array');
  }
  const descriptors = Object.getOwnPropertyDescriptors(array);
  const length = descriptors.length.value;
  if (Reflect.ownKeys(descriptors).length !== length + 1) {
    throw new TypeError('invalid B3 locator array shape');
  }
  const values = [];
  for (let i = 0; i < length; i++) {
    if (!Object.hasOwn(descriptors, i) || !Object.hasOwn(descriptors[i], 'value')) {
      throw new TypeError('non-data B3 locator array coordinate');
    }
    values.push(descriptors[i].value);
  }
  return values;
}

function copyKey(key) {
  const values = arrayValues(key);
  if (values.length !== 4) throw new TypeError('invalid research B3 entry key');
  return values.map(copyBytes);
}

// JSON framing is injective for these four byte strings; no delimiter joining,
// UTF-8 replacement, normalization, scope removal or semantic ID inference.
const keyIdentity = key => JSON.stringify(key.map(b => b.toString('base64')));

function nativeRow(row) {
  if (row === null || typeof row !== 'object' || types.isProxy(row)) {
    throw new TypeError('non-native B3 locator row');
  }
  const descriptors = Object.getOwnPropertyDescriptors(row);
  const keys = Reflect.ownKeys(descriptors);
  if (keys.length !== ownKeys.length || ownKeys.some(k => !Object.hasOwn(descriptors, k))
      || keys.some(k => typeof k !== 'string' || !Object.hasOwn(descriptors[k], 'value'))) {
    throw new TypeError('invalid B3 locator projection');
  }
  const values = Object.create(null), malformedFields = [];
  for (const field of entryByKey.fields) {
    const storage = descriptors[field + '_storage'].value;
    const value = descriptors[field + '_value'].value;
    if (!storageClasses.has(storage)) throw new TypeError('invalid native storage class');
    if (storage === 'null') {
      if (value !== null) throw new TypeError('inconsistent native NULL projection');
      values[field] = null;
      if (!referenceFields.includes(field)) malformedFields.push(field);
    } else {
      // The pinned SQL projects every non-NULL field through CAST(... AS BLOB).
      // Non-TEXT storage is a retained source observation, not a read failure.
      values[field] = copyBytes(value);
      if (storage !== 'text') malformedFields.push(field);
    }
  }
  return {values, malformedFields};
}

export function discoverB3EntryReferencesForResearch(nativeRead, roots) {
  const pending = [], scheduled = new Set(), observations = [], references = [];
  const ownerMutationKeys = new Map(), actionKeys = new Map();
  function schedule(key) {
    const copied = copyKey(key), identity = keyIdentity(copied);
    if (!scheduled.has(identity)) { scheduled.add(identity); pending.push(copied); }
    return copied;
  }
  for (const key of arrayValues(roots)) schedule(key);
  // Only this closed B3 entry relation can add work. No other owner is invoked,
  // no caller chooses a table/predicate, and no semantic owner is redispatched.
  for (let cursor = 0; cursor < pending.length; cursor++) {
    const key = pending[cursor];
    const result = nativeRead(entryByKey.sql, key.map(copyBytes));
    const rows = arrayValues(result).map(nativeRow);
    const observation = {key, rows};
    observations.push(observation); // Retain zero/multiple rows; never take first.
    rows.forEach((row, rowIndex) => {
      const {values: value, malformedFields: malformed} = row;
      const rowKey = [...scope, 'entry_id'].map(f => value[f]);
      if ([...scope, 'entry_id'].some(f => malformed.includes(f))) return;
      if (keyIdentity(rowKey) !== keyIdentity(key)) {
        throw new TypeError('B3 locator result does not match exact bound key');
      }
      for (const [field, destination] of [
        ['owner_mutation_id', ownerMutationKeys], ['action_id', actionKeys],
      ]) {
        if (!malformed.includes(field)) {
          const dependency = [...key.slice(0, 3), value[field]].map(copyBytes);
          destination.set(keyIdentity(dependency), dependency);
        }
      }
      for (const field of referenceFields) {
        if (value[field] === null || malformed.includes(field)) continue;
        const target = schedule([...key.slice(0, 3), value[field]]);
        // Every source/field edge survives scheduling de-duplication, including
        // self-cycles and two fields sharing a target. No cycle verdict is issued.
        references.push({source: key, rowIndex, field, target});
      }
    });
  }
  return {observations, references,
    ownerMutationKeys: [...ownerMutationKeys.values()], actionKeys: [...actionKeys.values()]};
}
