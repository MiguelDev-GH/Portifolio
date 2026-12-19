# Assinaturas do portfólio — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uma seção no fim do site onde o visitante assina o portfólio. O botão vira a palavra "Assinado" escrita em cursivo, e o total vem de um contador no Redis, por meio de um Cloudflare Worker.

**Architecture:**
- `api/` é um Worker sem dependências em produção. Ele fala com o Upstash pela API REST usando `fetch`.
- A lógica fica em `trata(req, env, redis)`, que recebe um cliente Redis por parâmetro. Assim, os testes usam um Redis falso em memória.
- No site, um arquivo JS e um CSS novos, no mesmo estilo dos outros, sem build.

**Tech Stack:** Cloudflare Workers (wrangler), Upstash Redis REST, `node --test` (Node 26), HTML/CSS/JS puro, Google Fonts (Allura).

**Spec:** `docs/superpowers/specs/2026-12-19-assinaturas-redis-design.md`

## Global Constraints
- Sem segredos no repositório. Os segredos do Worker são `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` e `CHAVE_CODIGO`.
- Nenhum IP é guardado. Só `HMAC-SHA256(CHAVE_CODIGO, ip + "|" + user-agent)` em hexadecimal.
- Chaves do Redis:
  - `assinaturas:total`
  - `assinou:<codigo>`, com `SET NX EX 86400`
  - `limite:<codigo>`, com `INCR` e `EXPIRE 60` no primeiro; limite de 10 por minuto
- Origens permitidas: `https://migueldev-gh.github.io`, `http://localhost:8000` e `http://127.0.0.1:8000`.
- Textos exatos:
  - "1 pessoa assinou este portfólio" / "N pessoas assinaram este portfólio"
  - "1 person signed this portfolio" / "N people signed this portfolio"
  - zero: "Ainda sem assinaturas" / "No signatures yet"
  - botão: "Assinar" / "Sign"; assinatura: "Assinado" / "Signed"
  - erro: "Tente de novo" / "Try again"
  - já assinou: "Você já assinou esse portfólio" / "You already signed this portfolio"
  - terminal sem servidor: "Não consegui falar com o servidor agora" / "Couldn't reach the server right now"
- O visitante nunca vê erro de carregamento: se a API falhar ou passar de 5 segundos, a seção fica `hidden`.
- Respeitar `calm` (prefers-reduced-motion): sem animação, o estado final aparece direto.

## Review Focus
- **Resposta do Upstash fora do esperado** (por exemplo, `{error}` com status 200): a API deve responder `503`, não `500` nem um total `NaN`.
- **Pedido sem `CF-Connecting-IP`** (como no `wrangler dev`): a API usa `"0.0.0.0"` e continua funcionando.
- **Trocar o idioma depois de assinar:** a palavra cursiva troca sem repetir a animação e sem voltar a ser pílula.
- **Clique duplo rápido em "Assinar":** só um `POST` é enviado.
- **`localStorage` indisponível** (modo privado antigo, que lança exceção): o botão funciona mesmo assim, só sem lembrar a assinatura.

---

### Task 1: API do Worker

**Files:**
- Create: `api/package.json`. Tem `"type": "module"`, os scripts `test` (`node --test`), `deploy` (`wrangler deploy`) e `local` (`node dev/local.js`), e só `wrangler` em devDependencies.
- Create: `api/wrangler.toml`, com `name = "assinaturas"`, `main = "src/index.js"` e `compatibility_date = "2026-12-01"`.
- Create: `api/src/index.js`
- Create: `api/dev/local.js`. Um servidor HTTP do Node na porta 8787 que chama `trata` com `redisMemoria()` e `CHAVE_CODIGO = "local"`, para testar o site sem a nuvem.
- Create: `api/test/index.test.js`
- Modify: `.gitignore` (criar), com `api/node_modules/`, `api/.wrangler/` e `api/.dev.vars`.

**Interfaces (Produces):**
- `export async function codigo(chave: string, ip: string, ua: string): Promise<string>`: HMAC-SHA256 em hex, com `crypto.subtle`.
- `export function redisUpstash(url: string, token: string, f = fetch): { cmd(...args): Promise<any> }`
  - Faz `POST url` com `Authorization: Bearer token` e o corpo JSON `["SET","k","1","NX","EX","86400"]`.
  - Devolve `json.result`.
  - Lança erro se `!res.ok` ou se houver `json.error`.
- `export function redisMemoria(): { cmd(...args): Promise<any> }`: fica em `src/index.js` mesmo, porque é usado pelos testes e por `dev/local.js`. Ele entende `GET`, `INCR`, `EXPIRE` (pode ignorar o tempo) e `SET k v NX EX n`, devolvendo `"OK"` ou `null`.
- `export async function trata(req: Request, env, redis): Promise<Response>`
  - `GET /total` → `200 {total}`
  - `POST /assinar` → `200 {total, novo}` ou `429 {erro:"limite"}`
  - `OPTIONS` → `204`
  - outra rota → `404`
  - qualquer erro do Redis → `503 {erro:"indisponivel"}`
  - Cabeçalhos CORS só quando a `Origin` está na lista permitida (`Access-Control-Allow-Origin` com a origem, `Vary: Origin`).
  - IP de `CF-Connecting-IP`, ou `"0.0.0.0"` se não vier.
  - O total é sempre número: `Number(x) || 0`.
- `export default { fetch: (req, env) => trata(req, env, redisUpstash(env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN)) }`

- [ ] **Step 1: Escrever os testes que falham** em `api/test/index.test.js`, com `node:test` e `node:assert/strict`. Cada teste cria um `redisMemoria()` novo e usa o helper `pede(metodo, rota, {origin, ip, ua})`, que monta um `Request` em `https://api.test`. Testes:
  - `codigo é estável e não contém o IP`: `codigo('k','1.2.3.4','ua')` é igual nas duas chamadas, tem 64 caracteres hex, não contém `1.2.3.4` e muda se a chave mudar.
  - `GET /total começa em 0`: status 200, `{total:0}`.
  - `primeira assinatura soma 1`: `POST /assinar` dá `{total:1, novo:true}`; depois `GET /total` dá `{total:1}`.
  - `mesma pessoa no mesmo dia não soma`: o segundo `POST`, com o mesmo IP e o mesmo UA, dá `{total:1, novo:false}`.
  - `outro navegador na mesma rede soma`: o mesmo IP com outro UA dá `{total:2, novo:true}`.
  - `passa do limite dá 429`: 11 `POST`s com o mesmo IP e UA; o 11º tem status 429.
  - `CORS só para origem permitida`: com `origin: 'https://migueldev-gh.github.io'`, `Access-Control-Allow-Origin` é igual à origem; com `'https://mal.example'`, o cabeçalho é `null`.
  - `OPTIONS dá 204`.
  - `rota desconhecida dá 404`.
  - `Redis fora do ar dá 503`: o redis é `{cmd: async () => { throw new Error('x') }}`.
  - `sem CF-Connecting-IP funciona`: um `POST` sem IP dá 200.
  - `redisUpstash lança erro com {error}`: com um `f` falso que devolve `new Response('{"error":"ERR"}', {status:200})`, `cmd('GET','x')` rejeita.
  - `redisUpstash envia o comando e o token`: o `f` falso captura a URL, o `Authorization` e o corpo; o corpo é `'["INCR","a"]'` e o resultado é `json.result`.
- [ ] **Step 2: Rodar `cd api && node --test`.** Esperado: FAIL por causa de `Cannot find module '../src/index.js'`.
- [ ] **Step 3: Implementar `api/src/index.js`** com as interfaces acima. O fluxo do `POST`, em ordem:
  1. `INCR limite:<c>`; se o resultado for 1, faz `EXPIRE limite:<c> 60`; se for maior que 10, responde 429.
  2. `SET assinou:<c> 1 NX EX 86400`.
  3. Se for `"OK"`, faz `INCR assinaturas:total`; se não, faz `GET assinaturas:total`.
- [ ] **Step 4: Rodar `cd api && node --test`.** Esperado: todos os testes passam.
- [ ] **Step 5: Criar `api/dev/local.js`, rodar `node dev/local.js` e chamar `curl -s -X POST localhost:8787/assinar`.** Esperado: `{"total":1,"novo":true}`.
- [ ] **Step 6: Commit** de `api/` e `.gitignore`: "API: Worker de assinaturas com Upstash".

### Task 2: Seção de assinatura no site

**Files:**
- Create: `js/assinar.js`, `css/assinar.css`
- Modify: `index.html`. Mudanças:
  - adicionar `&family=Allura` ao link do Google Fonts;
  - `<link rel="stylesheet" href="css/assinar.css">` depois de `diagrama.css`;
  - `<section id="assinar" class="assina" hidden>`, logo depois de `</main>`;
  - `<script src="js/assinar.js"></script>` depois de `textos.js` e antes de `projetos.js`.
- Modify: `css/base.css`, com `--erro: #ff7a7a` no escuro e `--erro: #c62828` no claro.
- Modify: `js/textos.js`. Em `render()`, chamar `window.assinaTexto && assinaTexto();`. No seletor de `lines()`, incluir `#assinar .msg,#assinar .lbl,#assinar .cnt`.

**Interfaces:**
- Consumes: de `textos.js`, os globais `$`, `L`, `calm` e `tr`.
- Produces (usados pelo terminal na Task 3):
  - `window.assina.assinar(): Promise<{estado:'novo'|'ja'|'erro', total:number|null}>`: o mesmo fluxo do botão, incluindo animação e mensagens.
  - `window.assina.total(): Promise<number|null>`
  - `window.assina.texto(n:number): string`: a frase do total no idioma atual.
  - `window.assinaTexto(): void`: aplica o idioma na seção.

**Estrutura HTML da seção:**
```html
<section id="assinar" class="assina" hidden aria-label="Assinaturas">
  <div class="palco">
    <p class="msg" role="status"></p>
    <button type="button" class="area"><span class="forma"></span><span class="lbl">Assinar</span><span class="sig" aria-hidden="true">Assinado</span></button>
    <p class="cnt" aria-live="polite"></p>
  </div>
</section>
```

**CSS (decisões do spec):**
- `.assina`: `position: relative; height: 100svh; min-height: 560px; clip-path: inset(0)`.
- `.palco`: `position: fixed; inset: 0; display: grid; place-content: center; justify-items: center; gap: 18px; z-index: 0`. É isso que faz a seção parecer estar no fundo do site.
- `.msg`: `min-height: 1.5em`, com a fonte `var(--ui)`, 15px, em `var(--ink)`. Com a classe `.erro`, fica em `var(--erro)`.
- `.forma`: começa como pílula de 150×50, borda de 1px em `var(--ink)` e `border-radius: 999px`. Em `.feito`, vira 230×0, com `border-width: 0 0 1px`, raio 0 e cor `var(--edge)`. As transições são iguais às da demonstração aprovada (0.55s, com `cubic-bezier(.6,0,.2,1)`).
- `.sig`: fonte `'Allura', cursive`, `clamp(52px, 7vw, 72px)`, revelada da esquerda para a direita por `mask-image: linear-gradient(90deg,#000 46%,transparent 54%)`, com `mask-size: 230% 100%` e `mask-position` indo de `100% 0` até `0 0` em 1.5s, depois de 0.55s.
- `.ja`: o estado final sem animação, para quem volta ao site já tendo assinado.
- `.cnt`: `var(--mono)`, 13px, em `var(--soft)`.
- Em `calm`, nada anima: o CSS global de reduced-motion já zera animações e transições. Também é preciso garantir que o estado final da máscara apareça, com `.feito .sig { mask-position: 0 0 }` como valor final, além da animação.

- [ ] **Step 1: Implementar o HTML, o CSS e as mudanças em `base.css` e `textos.js`** listadas acima.
- [ ] **Step 2: Implementar `js/assinar.js`:**
  - `const API = ''`. Vazio deixa a seção escondida; o endereço real entra depois do deploy. `localStorage.assinaApi` substitui esse valor, para testar com `dev/local.js`.
  - `pede(metodo, rota)` usa `fetch` com `AbortSignal.timeout(5000)` e devolve `{status, dados}`, ou lança erro.
  - `lembra()` e `assinou()` envolvem o `localStorage` em `try/catch`.
  - Ao iniciar: se `assinou()`, aplica `.feito.ja`; depois faz `GET /total`; se der certo, tira o `hidden` e mostra o total; se não, não faz nada.
  - Clique: se estiver ocupado, ignora. Se já estiver `.feito`, mostra a mensagem branca. Se não, marca como ocupado, faz `POST /assinar` e trata as respostas como o spec define. A mensagem some depois de 4 segundos.
  - Textos PT/EN num objeto `TX` com pares `[pt, en]`, lidos com `tr()`.
  - `aria-label` do botão: "Assinar o portfólio" / "Sign the portfolio"; depois de assinar, "Você já assinou" / "You already signed". O `aria-disabled` muda junto.
- [ ] **Step 3: Rodar a verificação no navegador:**
  - subir `python3 -m http.server 8000` e `node api/dev/local.js`;
  - no navegador, rodar `localStorage.assinaApi='http://localhost:8787'` e recarregar.

  Esperado:
  - a seção aparece depois de Contato;
  - ao rolar, a assinatura fica parada enquanto Contato sobe;
  - clicar transforma a pílula em linha e escreve "Assinado";
  - o total vai para 1;
  - clicar de novo mostra a mensagem branca;
  - trocar para EN mostra "Signed" sem animar de novo.
- [ ] **Step 4: Verificar as falhas no navegador:**
  - com `dev/local.js` parado, ao recarregar, a seção some e o site termina em Contato;
  - com `localStorage.removeItem('assinou')` e recarga, o servidor local ainda responde `novo:false`, o botão vira assinatura e aparece a mensagem branca.
- [ ] **Step 5: Commit** dos arquivos do site: "Assinaturas: seção no fim do site, com o botão virando assinatura".

### Task 3: Terminal e README

**Files:**
- Modify: `js/terminal.js`. Mudanças:
  - em `CMD`, adicionar `assinar()` e `assinaturas()`;
  - em `APE`, adicionar `sign: 'assinar'` e `signatures: 'assinaturas'`;
  - em `AJ()`, na seção atalhos, adicionar `['assinar', t('assina o portfólio', 'signs the portfolio')]` e `['assinaturas', t('quantas pessoas assinaram', 'how many people signed')]`.
- Modify: `css/terminal.css`, com `.sai p.erro { color: var(--erro) }`.
- Modify: `README.md`. Na tabela "Onde mexer", adicionar uma linha para "Assinaturas", apontando para `js/assinar.js`, `css/assinar.css` e `api/`. Criar também uma seção "Assinaturas (API)" com os comandos `npm install`, `npx wrangler secret put` (os três), `npm run deploy`, `npm test` e `npm run local`.

**Interfaces:** consome `window.assina` da Task 2.

- [ ] **Step 1: Implementar os comandos:**
  - `assinar`: chama `assina.assinar()`. Com `novo`, `diz(assina.texto(total))`. Com `ja`, mostra a frase de quem já assinou. Com `erro`, mostra a frase sem servidor, com `diz(..., 'erro')`.
  - `assinaturas`: chama `assina.total()`; se vier `null`, mostra o erro.
  - Se `window.assina` não existir, os dois comandos respondem com o erro.
- [ ] **Step 2: Verificar no navegador**, com o servidor local:
  - `assinar` responde com o total ou com "já assinou";
  - `assinaturas` mostra o total;
  - `help` lista os dois comandos;
  - com o servidor parado, a mensagem vermelha aparece.
- [ ] **Step 3: Commit:** "Assinaturas: comandos no terminal e README".

### Task 4: Publicação (depende do Miguel)
- [ ] Miguel roda, em `api/`: `npm install` e depois os três `npx wrangler secret put`.
- [ ] `npm run deploy`, rodado pelo Miguel ou pelo Claude quando ele pedir. O comando mostra o endereço `https://assinaturas.<sub>.workers.dev`.
- [ ] Colocar esse endereço em `const API` em `js/assinar.js` e fazer o commit.
- [ ] Testar o site local contra a API real: a origem `localhost:8000` é permitida.
- [ ] Push, com o pedido do Miguel.
