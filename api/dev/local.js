// Roda a API no computador, com um Redis em memória, para testar o site sem a nuvem.
// No navegador: localStorage.assinaApi = 'http://localhost:8787' e recarregue.
import { createServer } from 'node:http';
import { redisMemoria, trata } from '../src/index.js';

const redis = redisMemoria(),
  env = { CHAVE_CODIGO: 'local' },
  porta = Number(process.env.PORT) || 8787;

createServer(async (req, res) => {
  const h = new Headers();
  for (const [k, v] of Object.entries(req.headers)) h.set(k, Array.isArray(v) ? v.join(', ') : v);
  h.set('CF-Connecting-IP', req.socket.remoteAddress || '0.0.0.0');
  const r = await trata(new Request('http://localhost:' + porta + req.url, { method: req.method, headers: h }), env, redis);
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(r.body ? Buffer.from(await r.arrayBuffer()) : undefined);
}).listen(porta, () => console.log('API local em http://localhost:' + porta));
