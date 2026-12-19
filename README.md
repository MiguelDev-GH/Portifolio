# Portfólio de Miguel Chagas Maciel

Site pessoal em preto e branco, com abertura animada, modo claro e escuro, português e inglês, e um modo terminal para navegar por comandos.

**Ver o site:** https://migueldev-gh.github.io/Portifolio/

Feito só com HTML, CSS e JavaScript, sem framework e sem etapa de build. Os efeitos usam WebGL e canvas.

## Rodar no computador

Abra a pasta em um servidor local:

```bash
python3 -m http.server 8000
```

Depois acesse http://localhost:8000. Com dois cliques no `index.html` o site também abre, mas a troca de tema perde a animação das cores.

## Onde mexer

| Para mudar | Arquivo |
| --- | --- |
| Projetos, linha do tempo, tecnologias e textos em inglês | `js/conteudo.js` |
| Textos em português e estrutura da página | `index.html` |
| Cores e fontes | `css/base.css` |
| Comandos do modo terminal | `js/terminal.js` |
| Abertura | `js/abertura.js` e `css/abertura.css` |
| Relevo do fundo | `js/relevo.js` |
| Nome com os símbolos | `js/nome.js` |
| Retrato em ASCII colorido (tamanho das letras, tempos) | `js/foto.js`, com as fotos em `js/fotos.js` |
| Linhas do mouse e pulso do clique | `js/ponteiro.js` |
| Assinaturas no fim da página (botão, textos e endereço da API) | `js/assinar.js` e `css/assinar.css`, com a API em `api/` |

A ordem dos arquivos CSS e JS no `index.html` importa: cada um usa o que veio antes.

## Assinaturas (API)

A seção do fim da página conta quantas pessoas assinaram o portfólio. O total fica num Redis grátis do [Upstash](https://upstash.com), e o site fala com ele por um Cloudflare Worker, que fica em `api/`. A senha do Redis fica só no Worker. Se a API não responder, a seção some e o site termina em Contato.

Para publicar a API, uma vez:

```bash
cd api
npm install
npx wrangler login
npx wrangler secret put UPSTASH_REDIS_REST_URL
npx wrangler secret put UPSTASH_REDIS_REST_TOKEN
npx wrangler secret put CHAVE_CODIGO   # um texto aleatório, como o de: openssl rand -hex 32
npm run deploy
```

O deploy mostra o endereço `https://assinaturas.<subdominio>.workers.dev`, que vai em `API_PADRAO`, no começo de `js/assinar.js`.

Outros comandos, dentro de `api/`:

| Comando | O que faz |
| --- | --- |
| `npm test` | roda os testes da API |
| `npm run local` | sobe a API em `http://localhost:8787` com um Redis de mentira; no navegador, rode `localStorage.assinaApi = 'http://localhost:8787'` e recarregue |

A mesma pessoa só soma uma vez a cada 24 horas: a API guarda um código feito do IP junto com o navegador, nunca o IP em si.

## Versão anterior

O portfólio antigo está na branch [`antigo`](https://github.com/MiguelDev-GH/Portifolio/tree/antigo).
