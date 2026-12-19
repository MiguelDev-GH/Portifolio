# Assinaturas do portfólio com Redis

## Intenção
Quem visita o site pode apertar um botão para "assinar o portfólio", ou seja, deixar a marca de que passou por lá. O site mostra quantas pessoas já assinaram. Além disso, o recurso mostra Redis funcionando de verdade, já que ele aparece na lista de tecnologias do Miguel, e rende assunto em entrevista.

Tudo precisa ser grátis e sem login.

## Objetivos
- Uma seção nova no fim do site, depois de Contato e de tudo o mais, com a mesma altura da seção de início (`100svh`, mínimo 560px). No meio dela fica só a área de assinatura, sem título:
  ```
           Você já assinou esse portfólio       ← linha de mensagem
                   ( Assinar )                  ← pílula com borda fina
      142 pessoas assinaram este portfólio
  ```
- **Parece estar no fundo do site.** O conteúdo da seção fica fixo na tela, e a seção funciona como uma janela: conforme a pessoa desce, Contato sobe e vai revelando a assinatura por baixo, que não se move. O relevo do fundo continua aparecendo atrás. Técnica: a seção tem `clip-path: inset(0)` e o conteúdo dentro dela tem `position: fixed`.
- **O botão vira a assinatura.** Ao assinar:
  1. O texto "Assinar" se abre e some.
  2. A pílula se achata e se estica até virar uma linha fina.
  3. "Assinado" / "Signed" é escrito sobre a linha, em cursivo, da esquerda para a direita. O efeito é uma máscara que revela a palavra, na fonte **Allura** do Google Fonts, escolhida por enquanto.
  4. O total atualiza.
  Nas próximas visitas do mesmo navegador, a área já começa como linha com "Assinado", sem animação.
- Mensagens aparecem numa linha própria **acima do botão, fora dele**. O texto do botão nunca muda para mostrar erro.
  - **Erro, em vermelho:** "Tente de novo" / "Try again".
  - **Já assinou, em branco:** "Você já assinou esse portfólio" / "You already signed this portfolio". Aparece quando a pessoa clica na assinatura que já está lá, e também quando a API responde que o código dela já existia.
  - No modo claro, o branco ficaria invisível no fundo claro, então a mensagem usa a cor do texto (`var(--ink)`): branca no escuro e preta no claro. O vermelho tem um tom para cada modo, legível nos dois.
- Textos em português e inglês, trocando junto com o resto da página:
  - "1 pessoa assinou este portfólio" / "N pessoas assinaram este portfólio"
  - "1 person signed this portfolio" / "N people signed this portfolio"
  - Total zero: "Ainda sem assinaturas" / "No signatures yet"
  - Botão: "Assinar" / "Sign"; depois de assinado, a palavra cursiva "Assinado" / "Signed"
- Modo terminal: `assinar` (atalho `sign`) assina e responde com o total; `assinaturas` (atalho `signatures`) mostra o total. Os dois entram no `help`, na seção de atalhos.
- Uma assinatura por pessoa, com trava básica:
  - **No navegador:** `localStorage` guarda que a pessoa assinou.
  - **Na API:** guarda por 24 horas um código feito do IP junto com o `User-Agent`. Se o código ainda existir, o clique não soma de novo. A resposta diz que a pessoa já assinou, a área vira "Assinado" e aparece a mensagem "Você já assinou esse portfólio".
- Limite de pedidos: no máximo 10 assinaturas por minuto por código. Acima disso, a API responde `429`.

## Fora do escopo
- Login, nome, mensagem ou livro de visitas.
- Desfazer a assinatura.
- Painel de administração. O total pode ser visto direto no console do Upstash.

## Anti-objetivos
- O visitante nunca vê um erro. Se a API não responder em 5 segundos, ou responder com erro, a seção inteira fica escondida (atributo `hidden`), sem deixar espaço vazio: o site termina em Contato, como hoje.
- Nenhuma senha no código do site nem no repositório.
- Nenhum IP guardado, nem em log. Só o código gerado com HMAC e uma chave secreta.
- Não barrar para sempre pessoas diferentes na mesma rede: a trava da API dura 24 horas e inclui o `User-Agent`.
- Nada que possa gerar cobrança: plano grátis no Upstash e na Cloudflare, sem cartão cadastrado.

## Restrições
- O site é estático no GitHub Pages (https://migueldev-gh.github.io/Portifolio/), feito só com HTML, CSS e JavaScript, sem framework e sem etapa de build. O botão segue esse jeito: um arquivo novo em `js/` e outro em `css/`, carregados em ordem no `index.html`.
- A API roda num Cloudflare Worker grátis, com 100 mil pedidos por dia, publicado em `*.workers.dev`. A conta e o subdomínio já existem.
- O Redis é um banco grátis no Upstash, com 500 mil comandos por mês, acessado pela API REST. O banco já existe.
- Os segredos ficam só no Worker: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` e `CHAVE_CODIGO`. O próprio Miguel os cadastra com `wrangler secret put`.
- O código da API fica em `api/`, neste repositório. O GitHub Pages também publica essa pasta, o que não é problema porque não há segredos nela. `api/node_modules` fica no `.gitignore`.

## Abordagens consideradas
1. **Worker chamando a API REST do Upstash com `fetch` (escolhida).** Não tem dependência em produção e combina com o site, que também não usa bibliotecas. Os comandos Redis ficam explícitos no código, o que é bom para mostrar em entrevista.
2. **Worker com o SDK `@upstash/redis`.** O código fica um pouco mais curto, mas adiciona uma dependência e esconde os comandos.
3. **Supabase em vez de Redis.** Também resolveria, e seria melhor para um livro de visitas, mas perde o motivo principal, que é mostrar Redis.

Para a trava, as opções eram: só o navegador (aba anônima assina de novo), o meio-termo com IP e navegador por 24 horas, ou login (garante uma assinatura por pessoa, mas afasta recrutadores). O Miguel pediu uma trava básica e sem login. O meio-termo foi a proposta, e ele não pediu para trocar.

## Como funciona

### API (Worker)
| Rota | O que faz | Resposta |
| --- | --- | --- |
| `GET /total` | lê o total | `{ "total": 142 }` |
| `POST /assinar` | registra a assinatura | `{ "total": 143, "novo": true }`, ou `"novo": false` se o código já existia |
| `OPTIONS *` | pré-requisição do CORS | `204` |

Chaves no Redis:
- `assinaturas:total`: o contador (`GET` e `INCR`).
- `assinou:<codigo>`: a trava de 24 horas (`SET ... NX EX 86400`).
- `limite:<codigo>`: o limite por minuto (`INCR` e, no primeiro pedido, `EXPIRE 60`).

O código é `HMAC-SHA256(CHAVE_CODIGO, ip + "|" + user-agent)` em hexadecimal, com o IP vindo do cabeçalho `CF-Connecting-IP`.

Fluxo do `POST /assinar`:
1. `INCR limite:<codigo>`, com `EXPIRE` quando o resultado for 1. Se passar de 10, responde `429`.
2. `SET assinou:<codigo> 1 NX EX 86400`.
3. Se gravou, faz `INCR assinaturas:total` e responde `novo: true`. Se não gravou, faz `GET assinaturas:total` e responde `novo: false`.

Isso dá uns 4 comandos por assinatura e 1 por visita, bem longe do limite do plano grátis.

CORS: só aceita as origens `https://migueldev-gh.github.io`, `http://localhost:8000` e `http://127.0.0.1:8000`, com os métodos `GET`, `POST` e `OPTIONS`. Qualquer erro do Upstash vira `503` com corpo curto, sem detalhes. Rotas desconhecidas respondem `404`.

### Site
- O endereço da API fica numa constante no início do arquivo novo (`js/assinar.js`).
- Ao carregar a página: se houver `assinou` no `localStorage`, a área já começa como linha com "Assinado", sem animação. Em seguida o site faz `GET /total`. Se der certo, mostra a seção; se falhar, ela continua escondida.
- Depois de assinado, a área continua clicável (`aria-disabled="true"`, não `disabled`), para poder mostrar a mensagem de quem já assinou.
- Ao clicar em `Assinar`: o botão fica ocupado (ignora novos cliques) e o site faz `POST /assinar`.
  - **Resposta `200` com `novo: true`:** grava `assinou`, mostra o total que veio e começa a animação do botão virando assinatura.
  - **Resposta `200` com `novo: false`:** faz o mesmo e ainda mostra, em branco, "Você já assinou esse portfólio".
  - **Resposta `429` ou erro:** o botão continua como pílula `Assinar` e aparece, em vermelho, "Tente de novo".
- Ao clicar na assinatura: nenhum pedido à API. Só aparece a mensagem em branco.
- As mensagens ficam na linha acima do botão, com `role="status"`, e somem depois de alguns segundos. Essa linha tem altura reservada, para o botão não pular quando uma mensagem aparece ou some.
- No terminal, `assinar` de quem já assinou responde "Você já assinou esse portfólio", e um erro responde em vermelho.
- Quando o idioma muda, os textos da seção são traduzidos (a palavra cursiva troca sem repetir a animação) junto com o resto (`render()` em `js/textos.js`), e entra na lista de linhas cobertas pelas tarjas da troca de idioma.
- O total usa `aria-live="polite"` para leitores de tela.
- Visual: a pílula tem borda de 1px em `var(--ink)` e texto em IBM Plex Sans; o total usa IBM Plex Mono em `var(--soft)`; a linha final usa `var(--edge)`. A fonte Allura entra no link do Google Fonts que já existe no `index.html`.

### Testes
- **API:** testes com `node --test` em `api/`, usando um Redis falso em memória no lugar do `fetch`. Eles cobrem:
  - primeira assinatura;
  - assinatura repetida no mesmo dia;
  - limite por minuto;
  - CORS para origem permitida e negada;
  - Upstash fora do ar;
  - rota desconhecida.
- **Site:** testado à mão com `python3 -m http.server 8000`: com a API no ar, com a API fora do ar (linha some), na troca de idioma e no modo terminal.

### Publicação
1. Miguel roda os três `npx wrangler secret put` em `api/`.
2. `npx wrangler deploy`, rodado por Miguel ou pelo Claude quando ele pedir. O comando mostra o endereço `workers.dev`.
3. Esse endereço entra na constante de `js/assinar.js`.
4. Commit e push. O GitHub Pages publica o site.

O README ganha uma seção curta explicando a pasta `api/`, os segredos e como publicar.

## Decisões do construtor
- Os arquivos novos são `css/assinar.css` e `js/assinar.js`. `js/assinar.js` carrega depois de `js/textos.js` e antes de `js/terminal.js`. Ele expõe as funções de assinar e ler o total para o terminal usar, e `render()` chama a tradução dele do mesmo jeito que já chama `indicaFaixa`, ou seja, só se ela existir.
- No terminal, se a API estiver fora do ar, os comandos respondem "Não consegui falar com o servidor agora" / "Couldn't reach the server right now".
- `api/` tem um `package.json` só com `wrangler` como dependência de desenvolvimento, e um `wrangler.toml` com o nome `assinaturas`.
- Nomes de arquivos, classes e funções, seguindo o estilo em português do projeto.
- Quanto tempo as mensagens ficam na tela, e o tom exato do vermelho em cada modo (com contraste AA no fundo).
- Os detalhes de animação do botão, respeitando `prefers-reduced-motion` (via `calm`).
- Se as chamadas ao Upstash vão uma por vez ou agrupadas no `/pipeline`, desde que o fluxo acima continue correto.
