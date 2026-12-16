import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from './flow.mjs';

const requestKey = 'synthetic-request-key-not-a-real-secret';
const reviewKey = 'synthetic-review-key-not-a-real-secret';
const id = '0a84d076-427b-4a54-9089-6e5af3359390';
const otherId = '4d78793a-c50f-4bec-85de-94af671fbc60';
const at = '2026-12-16T10:00:00.000Z';
const config = { enabled: true, requestKey, reviewKey };

function memory() {
  const records = new Map();
  const keys = (kind, id) => kind + '/' + id;
  return {
    records,
    async get(kind, id) { return records.get(keys(kind, id)) ?? null; },
    async create(kind, id, fields) {
      const key = keys(kind, id);
      if (records.has(key)) return false;
      records.set(key, { ...structuredClone(fields), at });
      return true;
    },
  };
}

function call(handler, action, key, opts = {}) {
  const method = opts.method ?? 'POST';
  const headers = { 'Content-Type': 'application/json' };
  if (key !== undefined) headers.Authorization = 'Bearer ' + key;
  return handler(new Request('https://preview.example.test/api/respaldos', {
    method, headers,
    body: method === 'POST' ? (opts.raw ?? JSON.stringify(opts.body ?? { action, id: opts.id ?? id })) : undefined,
  }));
}

test('request and validation persist independently; history is review-only', async () => {
  const store = memory();
  const handler = createHandler({config, store});
  assert.equal((await call(handler, 'solicitar', requestKey)).status, 201);
  assert.equal(store.records.size, 1);
  const original = structuredClone(await store.get('solicitudes', id));
  assert.equal(original.at, at);
  assert.equal(await store.get('validaciones', id), null);
  assert.equal((await call(handler, 'historial', requestKey)).status, 401);
  assert.equal((await call(handler, 'validar', reviewKey)).status, 201);
  assert.deepEqual(await store.get('solicitudes', id), original);
  assert.equal((await store.get('validaciones', id)).at, at);
  const freshHandler = createHandler({config, store});
  const res = await call(freshHandler, 'historial', reviewKey);
  assert.equal(res.status, 200);
  const payload = await res.json();
  assert.notEqual(payload, null);
  assert.equal(typeof payload, 'object');
  assert.doesNotMatch(JSON.stringify(payload), /synthetic-(request|review)-key/);
});

test('only one request or validation is created during concurrent replay', async () => {
  const store = memory();
  const handler = createHandler({config, store});
  for (const [action, key] of [['solicitar', requestKey], ['validar', reviewKey]]) {
    const replies = await Promise.all(Array.from({length: 6}, () => call(handler, action, key)));
    assert.deepEqual(replies.map(res => res.status).sort(), [200, 200, 200, 200, 200, 201]);
  }
  assert.equal(store.records.size, 2);
});

test('unknown ID cannot be validated or retrieved', async () => {
  const store = memory();
  const handler = createHandler({config, store});
  await call(handler, 'solicitar', requestKey);
  for (const action of ['validar', 'historial']) {
    assert.equal((await call(handler, action, reviewKey, {id: otherId})).status, 404);
  }
  assert.equal(store.records.size, 1);
});

test('missing or wrong credentials never allow private reads or writes', async () => {
  const store = memory();
  const handler = createHandler({config, store});
  for (const action of ['solicitar', 'validar', 'historial']) {
    for (const key of [undefined, 'wrong-key']) {
      assert.equal((await call(handler, action, key)).status, 401);
    }
  }
  assert.equal((await call(handler, 'validar', requestKey)).status, 401);
  assert.equal(store.records.size, 0);
});

test('reject unsupported methods and invalid JSON, action, UUID, or extra fields', async () => {
  const store = memory();
  const handler = createHandler({config, store});
  assert.equal((await call(handler, 'historial', reviewKey, {method: 'GET'})).status, 405);
  assert.equal((await call(handler, 'solicitar', requestKey, {raw: '{'})).status, 400);
  for (const body of [
    {action:'solicitar'}, {action:'otro', id}, {action:'solicitar', id: 'not-a-uuid'},
    {action:'solicitar', id: id.replace('-4a54-', '-1a54-')},
    {action:'solicitar', id, reviewer: 'Demo'}, {action:'solicitar', id, email:'demo@example.test'},
    [id],
  ]) {
    assert.equal((await call(handler, 'solicitar', requestKey, {body})).status, 400);
  }
  assert.equal(store.records.size, 0);
});

test('invalid configuration is unavailable and does not persist', async () => {
  for (const override of [{enabled: false}, {requestKey: ''}, {requestKey: reviewKey}]) {
    const store = memory();
    const handler = createHandler({config:{...config, ...override}, store});
    assert.equal((await call(handler, 'solicitar', requestKey)).status, 503);
    assert.equal(store.records.size, 0);
  }
});

test('storage errors remain unavailable rather than confirming or claiming not found', async () => {
  const store = memory();
  const fail = async () => { throw new Error('private implementation detail'); };
  const writer = createHandler({config, store:{...store, create: fail}});
  const reader = createHandler({config, store:{...store, get: fail}});
  for (const res of [
    await call(writer, 'solicitar', requestKey),
    await call(reader, 'historial', reviewKey),
    await call(reader, 'validar', reviewKey),
  ]) {
    assert.equal(res.status, 503);
    assert.doesNotMatch(await res.text(), /private implementation detail/);
  }
  assert.equal(store.records.size, 0);
});
