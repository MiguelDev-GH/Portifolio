import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codigo, redisMemoria, redisUpstash, trata } from '../src/index.js';

const env = { CHAVE_CODIGO: 'teste' };
const pede = (metodo, rota, { origin, ip = '1.2.3.4', ua = 'firefox' } = {}) => {
  const h = new Headers({ 'User-Agent': ua });
  if (ip) h.set('CF-Connecting-IP', ip);
  if (origin) h.set('Origin', origin);
  return new Request('https://api.test' + rota, { method: metodo, headers: h });
};
const json = async (r) => [r.status, await r.json()];

test('codigo é estável e não contém o IP', async () => {
  const a = await codigo('k', '1.2.3.4', 'ua');
  assert.equal(a, await codigo('k', '1.2.3.4', 'ua'));
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.ok(!a.includes('1.2.3.4'));
  assert.notEqual(a, await codigo('outra', '1.2.3.4', 'ua'));
});

test('GET /total começa em 0', async () => {
  assert.deepEqual(await json(await trata(pede('GET', '/total'), env, redisMemoria())), [200, { total: 0 }]);
});

test('primeira assinatura soma 1', async () => {
  const r = redisMemoria();
  assert.deepEqual(await json(await trata(pede('POST', '/assinar'), env, r)), [200, { total: 1, novo: true }]);
  assert.deepEqual(await json(await trata(pede('GET', '/total'), env, r)), [200, { total: 1 }]);
});

test('mesma pessoa no mesmo dia não soma', async () => {
  const r = redisMemoria();
  await trata(pede('POST', '/assinar'), env, r);
  assert.deepEqual(await json(await trata(pede('POST', '/assinar'), env, r)), [200, { total: 1, novo: false }]);
});

test('outro navegador na mesma rede soma', async () => {
  const r = redisMemoria();
  await trata(pede('POST', '/assinar'), env, r);
  assert.deepEqual(await json(await trata(pede('POST', '/assinar', { ua: 'chrome' }), env, r)), [
    200,
    { total: 2, novo: true },
  ]);
});

test('passa do limite dá 429', async () => {
  const r = redisMemoria();
  let ult;
  for (let i = 0; i < 11; i++) ult = await trata(pede('POST', '/assinar'), env, r);
  assert.equal(ult.status, 429);
});

test('CORS só para origem permitida', async () => {
  const ok = await trata(pede('GET', '/total', { origin: 'https://migueldev-gh.github.io' }), env, redisMemoria());
  assert.equal(ok.headers.get('Access-Control-Allow-Origin'), 'https://migueldev-gh.github.io');
  const mal = await trata(pede('GET', '/total', { origin: 'https://mal.example' }), env, redisMemoria());
  assert.equal(mal.headers.get('Access-Control-Allow-Origin'), null);
});

test('OPTIONS dá 204', async () => {
  const r = await trata(pede('OPTIONS', '/assinar', { origin: 'http://localhost:8000' }), env, redisMemoria());
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'http://localhost:8000');
});

test('rota desconhecida dá 404', async () => {
  assert.equal((await trata(pede('GET', '/nada'), env, redisMemoria())).status, 404);
});

test('Redis fora do ar dá 503', async () => {
  const caido = {
    cmd: async () => {
      throw new Error('x');
    },
  };
  assert.equal((await trata(pede('POST', '/assinar'), env, caido)).status, 503);
  assert.equal((await trata(pede('GET', '/total'), env, caido)).status, 503);
});

test('sem CF-Connecting-IP funciona', async () => {
  assert.equal((await trata(pede('POST', '/assinar', { ip: null }), env, redisMemoria())).status, 200);
});

test('redisUpstash lança erro com {error}', async () => {
  const f = async () => new Response('{"error":"ERR"}', { status: 200 });
  await assert.rejects(redisUpstash('https://u', 't', f).cmd('GET', 'x'));
});

test('redisUpstash envia o comando e o token', async () => {
  let visto;
  const f = async (url, o) => {
    visto = { url, auth: o.headers.Authorization, body: o.body };
    return new Response('{"result":7}');
  };
  assert.equal(await redisUpstash('https://u', 'tok', f).cmd('INCR', 'a'), 7);
  assert.deepEqual(visto, { url: 'https://u', auth: 'Bearer tok', body: '["INCR","a"]' });
});
