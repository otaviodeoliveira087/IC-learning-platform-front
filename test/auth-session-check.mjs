import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import axios from 'axios';

// Execute the actual interceptor with Axios and a deterministic response adapter.
const values = new Map();
globalThis.localStorage = { getItem: key => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
globalThis.window = { location: { hash: '' } };
const source = (await readFile(new URL('../src/service/api.tsx', import.meta.url), 'utf8'))
  .replace('import.meta.env.VITE_API_URL', JSON.stringify('http://127.0.0.1:3000'));
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  .replace('from "axios"', `from ${JSON.stringify(import.meta.resolve('axios'))}`);
const { default: api } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
function reset() { values.clear(); values.set('token', 'old-session'); values.set('user', 'test-user'); window.location.hash = '/criar-material'; }
async function reject(status, url = '/curso/por-usuario/me', replaceToken) {
  api.defaults.adapter = async config => {
    assert.equal(config.headers.Authorization, 'Bearer old-session');
    if (replaceToken) values.set('token', replaceToken);
    throw new axios.AxiosError('HTTP failure', 'ERR_BAD_REQUEST', config, null,
      { status, statusText: 'failure', data: {}, headers: {}, config });
  };
  await assert.rejects(api.get(url), error => axios.isAxiosError(error) && error.response.status === status);
}
reset(); await reject(401);
assert.equal(values.has('token'), false); assert.equal(values.has('user'), false);
assert.equal(window.location.hash, '/login?session=expired');
for (const url of ['/auth/login', '/auth/register']) {
  reset(); await reject(401, url);
  assert.equal(values.get('token'), 'old-session'); assert.equal(window.location.hash, '/criar-material');
}
reset(); await reject(401, '/curso/por-usuario/me', 'new-session');
assert.equal(values.get('token'), 'new-session'); assert.equal(window.location.hash, '/criar-material');
for (const status of [403, 500]) {
  reset(); await reject(status);
  assert.equal(values.get('token'), 'old-session'); assert.equal(window.location.hash, '/criar-material');
}
values.clear(); window.location.hash = '/cursos';
api.defaults.adapter = async config => {
  assert.equal(config.headers.Authorization, undefined);
  throw new axios.AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null,
    { status: 401, statusText: 'Unauthorized', data: {}, headers: {}, config });
};
await assert.rejects(api.get('/curso/1'));
assert.equal(window.location.hash, '/cursos');
console.log('Session handling: expired token, login/register failure, stale 401, 403/500 and anonymous request: OK');
