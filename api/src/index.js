// API das assinaturas do portfólio: um contador no Redis (Upstash), com trava de 24 horas por pessoa.
// O IP nunca é guardado: vira um código HMAC junto com o navegador.

const ORIGENS = ['https://migueldev-gh.github.io', 'http://localhost:8000', 'http://127.0.0.1:8000'];
const TOTAL = 'assinaturas:total';
const TRAVA = 86400; // segundos que a mesma pessoa fica sem poder somar de novo
const LIMITE = 10; // assinaturas por minuto por código

export async function codigo(chave, ip, ua) {
  const k = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(chave),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(ip + '|' + ua));
  return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// cliente do Upstash pela API REST: cada comando é um array JSON
export function redisUpstash(url, token, f = fetch) {
  return {
    async cmd(...args) {
      const r = await f(url, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token },
        body: JSON.stringify(args),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) throw new Error('upstash: ' + (j.error || r.status));
      return j.result;
    },
  };
}

// Redis de mentira, para os testes e para rodar o site no computador
export function redisMemoria() {
  const m = new Map();
  return {
    async cmd(c, k, v, ...resto) {
      switch (c) {
        case 'GET':
          return m.has(k) ? String(m.get(k)) : null;
        case 'INCR':
          m.set(k, (Number(m.get(k)) || 0) + 1);
          return m.get(k);
        case 'EXPIRE':
          return 1;
        case 'SET':
          if (resto.includes('NX') && m.has(k)) return null;
          m.set(k, v);
          return 'OK';
        default:
          throw new Error('comando não suportado: ' + c);
      }
    },
  };
}

const resposta = (corpo, status, origem) => {
  const h = { 'Content-Type': 'application/json', Vary: 'Origin' };
  if (ORIGENS.includes(origem)) {
    h['Access-Control-Allow-Origin'] = origem;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Max-Age'] = '86400';
  }
  return new Response(corpo === null ? null : JSON.stringify(corpo), { status, headers: h });
};

export async function trata(req, env, redis) {
  const origem = req.headers.get('Origin'),
    rota = new URL(req.url).pathname;
  if (req.method === 'OPTIONS') return resposta(null, 204, origem);
  try {
    if (req.method === 'GET' && rota === '/total')
      return resposta({ total: Number(await redis.cmd('GET', TOTAL)) || 0 }, 200, origem);
    if (req.method === 'POST' && rota === '/assinar') {
      const c = await codigo(
        env.CHAVE_CODIGO,
        req.headers.get('CF-Connecting-IP') || '0.0.0.0',
        req.headers.get('User-Agent') || '',
      );
      const n = await redis.cmd('INCR', 'limite:' + c);
      if (n === 1) await redis.cmd('EXPIRE', 'limite:' + c, 60);
      if (n > LIMITE) return resposta({ erro: 'limite' }, 429, origem);
      const novo = (await redis.cmd('SET', 'assinou:' + c, '1', 'NX', 'EX', TRAVA)) === 'OK';
      const total = Number(await redis.cmd(novo ? 'INCR' : 'GET', TOTAL)) || 0;
      return resposta({ total, novo }, 200, origem);
    }
    return resposta({ erro: 'rota' }, 404, origem);
  } catch {
    return resposta({ erro: 'indisponivel' }, 503, origem);
  }
}

export default {
  fetch: (req, env) => trata(req, env, redisUpstash(env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN)),
};
