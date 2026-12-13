import test from 'node:test';
import assert from 'node:assert/strict';
import { apiOrigins, apiRequest } from '../src/lib/api-transport.ts';

const origins = ['https://a.example', 'https://b.example'];
const json = (body, status = 200) => Response.json(body, { status });

test('normalizes duplicate API origins and preserves same-origin fallback', () => {
  assert.deepEqual(apiOrigins('https://a.example/, https://b.example/api, https://a.example'), origins);
  assert.deepEqual(apiOrigins(''), ['']);
  assert.throws(() => apiOrigins('https://a.example/path'));
});

test('both requests start, a slow request is cancelled after a valid answer', async t => {
  let cancelled = false;
  const mock = t.mock.method(globalThis, 'fetch', (url, { signal }) => {
    if (url.startsWith(origins[1])) return Promise.resolve(json({ value: 2 }));
    return new Promise((_, reject) => signal.addEventListener('abort', () => {
      cancelled = true;
      reject(signal.reason);
    }));
  });
  assert.deepEqual(await apiRequest(origins, '/api/settings', {}), { value: 2 });
  assert.equal(mock.mock.callCount(), 2);
  assert.ok(cancelled);
});

test('network failures, invalid JSON, HTML, and a single 401 do not beat valid data', async t => {
  let fail;
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.startsWith(origins[0])) return fail();
    return json({ ok: true });
  });
  for (const bad of [() => { throw Error('offline'); }, () => new Response('<html>'),
    () => new Response('{', { headers: { 'Content-Type': 'application/json' } }),
    () => json({ error: 'auth' }, 401), () => json({ error: 'offline' }, 503)]) {
    fail = bad;
    assert.deepEqual(await apiRequest(origins, '/api/auth/me', {}), { ok: true });
  }
});

test('unanimous 401 is reported to the session handler', async t => {
  t.mock.method(globalThis, 'fetch', async () => json({ error: 'auth' }, 401));
  await assert.rejects(apiRequest(origins, '/api/auth/me', {}), { status: 401 });
});

test('POST, PUT, PATCH and DELETE race only health probes and never replay a failed write', async t => {
  const writes = [];
  let checks = 0;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.endsWith('/health')) {
      assert.equal(init.body, undefined);
      assert.equal(init.headers, undefined);
      checks++;
      return json({ ok: url.startsWith(origins[1]) });
    }
    writes.push(url);
    throw Error('connection lost');
  });
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    await assert.rejects(apiRequest(origins, '/api/test', { method, body: '{}' }), { status: 503 });
  }
  assert.equal(checks, 8);
  assert.deepEqual(writes, Array(4).fill(origins[1] + '/api/test'));
});
