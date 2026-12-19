# Projetos em lista Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a "janela de terminal" da seção Projetos por uma lista em acordeão, com faixa de fotos opcional por projeto, e adicionar 6 projetos do GitHub.

**Architecture:** Site estático sem build (HTML + CSS + JS em scripts clássicos com globais). `js/conteudo.js` guarda os dados; `js/projetos.js` passa a só montar a lista e controlar o acordeão e as fotos; `js/textos.js` chama a montagem no `render()` (troca de idioma). O modo terminal (`js/terminal.js`) continua lendo `PROJECTS`, `norm` e `slug`.

**Tech Stack:** JavaScript puro, CSS, sem dependências nem testes automatizados — verificação no navegador servindo a pasta com `python3 -m http.server 8765`.

**Spec:** `docs/superpowers/specs/2026-12-19-projetos-lista-design.md`

## Global Constraints

- Todo texto visível é `[português, inglês]` e passa por `tr()`.
- `calm` (prefers-reduced-motion) desliga animações.
- Globais que outros arquivos usam e devem continuar existindo: `norm`, `slug` (usados por `js/terminal.js`); `PROJECTS`, `UI`, `tr`, `$`, `$$`, `calm`, `light`.
- Comentários em português, no estilo dos arquivos atuais.
- Sem espaço reservado para fotos em projeto sem `fotos`.

## Review Focus

- Troca de idioma com um projeto aberto: ele continua aberto e com o texto no novo idioma (Task 2, passo de verificação).
- Abrir projeto no celular (375px): conteúdo não estoura a largura, fotos rolam de lado sem rolar a página (Task 3).
- Modo terminal `ls`/`cat` de um projeto novo (sem desenho): não lista nem quebra no `.ascii` (Task 1).
- Foto ampliada: Esc, clique e botão fecham; foco volta para a miniatura (Task 3).
- Clicar no mesmo projeto aberto fecha; abrir outro fecha o anterior (Task 2).

---

### Task 1: Dados dos projetos e modo terminal

**Files:**
- Modify: `js/conteudo.js` (6 projetos novos, campo `fotos`, textos de UI)
- Modify: `js/ascii.js` (expor se há desenho; remover o bloco que anima `#ascii` da seção, linhas ~289 até o fim)
- Modify: `js/terminal.js` (só oferecer `<slug>.ascii` quando houver desenho)

**Interfaces:**
- Produces: cada item de `PROJECTS` pode ter `fotos: [{ src: 'img/projetos/<id>/1.webp', alt: ['…','…'] }]` (opcional) e `lang: 'Go'` (linguagem principal, texto curto). `nodes`/`edges` passam a ser opcionais.
- Produces: `window.temAscii(id: string) -> boolean` em `js/ascii.js` (verdadeiro se `ART[id]` existe).
- Produces: `UI.andamento = ['em andamento', 'in progress']`, `UI.fotos = ['Fotos de', 'Photos of']`, `UI.ampliar = ['Ampliar foto', 'Enlarge photo']`.

- [ ] **Step 1:** Adicionar `lang` aos 7 projetos atuais (omni Go, bentester Python, pc-overview TypeScript, prompt-it, noxgui, robo, assistente conforme a `stack` de cada um).
- [ ] **Step 2:** Adicionar os 6 projetos novos com `kind: 'soft'`, `short`, `lead`, `role`, `stack`, `lang`, `links` (GitHub) escritos a partir dos READMEs: WebFVM (Go; Alpine/Lubuntu no navegador via Docker + TigerVNC + noVNC), WebLang (C; linguagem para web que gera JS/Node), KreatorJS (JavaScript/Electron; IDE visual arrastar e soltar; `draft: 1` porque o README avisa que está em teste), Code-Analyser-and-Visualizer (JavaScript; visualização de código com IA), React-Project-Generator (Python; gera app React + Tailwind + Supabase e publica no Surge), Vivid (Python; chatbot de apoio emocional, hackathon Silverback, em equipe). Para qualquer dado incerto (ex.: papel), usar `role` neutro: `['Projeto pessoal','Personal project']` ou `['Em equipe','Team project']`.
- [ ] **Step 3:** `window.temAscii` em `js/ascii.js`; apagar o bloco final que usa `$('#ascii')`, `asciiPick`, `__ascii`.
- [ ] **Step 4:** Em `js/terminal.js` (linhas ~33 e ~100), só criar o arquivo `<slug>.ascii` e o botão "ver desenho" quando `temAscii(p.id)`.
- [ ] **Step 5: Verificar** — no modo terminal: `ls projetos` lista os 13; `cd projetos/webfvm` + `ls` não mostra `.ascii`; `cat omni.ascii` ainda desenha. Console sem erros.
- [ ] **Step 6: Commit** `Projetos: seis projetos novos do GitHub e fotos opcionais nos dados`

### Task 2: Lista em acordeão

**Files:**
- Modify: `index.html` (trocar `<div class="tui" id="term">…</div>` por `<div class="plist" id="plist"></div>`)
- Rewrite: `js/projetos.js` (remover diagrama, painel README, linha de comando, tour, setas/trilho da faixa; manter `norm` e `slug`)
- Modify: `js/textos.js` (`rows()`, `termText()`, `measure()`, `indicaFaixa`, `fill(cur)`, `pickP`, `setTour`, observador de `#term` → uma chamada `lista()`)
- Modify: `css/projetos.css` (remover estilos da TUI; estilos da lista)

**Interfaces:**
- Consumes: `PROJECTS[i].lang`, `.draft`, `.fotos`, `UI.andamento` (Task 1).
- Produces: `function lista()` (global, em `js/projetos.js`) que (re)monta `#plist` preservando o projeto aberto; `let aberto = -1` (índice aberto).
- Produces: marcação por projeto: `<div class="proj" id="projeto-<id>"><button class="linha" aria-expanded aria-controls="corpo-<id>"><i>├─</i><b>slug</b><span class="lang">Go</span><span class="frase">short</span>[<em class="tag">em andamento</em>]</button><div class="corpo" id="corpo-<id>" hidden>…lead, dl(role, stack), links, [faixa de fotos]…</div></div>`, agrupado por `<p class="grupo">software/</p>` e `hardware/`.

- [ ] **Step 1:** Escrever `lista()` e o clique: abre um, fecha o anterior, clicar no aberto fecha. Animação de altura (de 0 até `scrollHeight`, ~280ms) quando `!calm`; `hidden` removido antes de animar e reposto ao fechar.
- [ ] **Step 2:** Se `location.hash` for `#projeto-<id>`, abrir esse projeto ao carregar.
- [ ] **Step 3:** Limpar `js/textos.js` dos ganchos antigos e chamar `lista()` no `render()`.
- [ ] **Step 4:** CSS: lista mono no estilo do `~/projetos` (cabeçalho `~/projetos`, `├─`/`└─`), linha inteira clicável com hover, `lang` à direita no desktop e abaixo do nome com `max-width: 700px`, etiqueta discreta, corpo com recuo alinhado ao nome.
- [ ] **Step 5: Verificar** em 1280px e 375px: 13 projetos em dois grupos; abrir/fechar; abrir outro fecha o anterior; trocar idioma com projeto aberto mantém aberto e traduz; `#projeto-webfvm` abre ao carregar; sem erros no console; arte ASCII, diagrama e linha de comando não aparecem.
- [ ] **Step 6: Commit** `Projetos: lista em acordeão no lugar da janela de terminal`

### Task 3: Faixa de fotos e foto ampliada

**Files:**
- Modify: `js/projetos.js`, `css/projetos.css`
- Create: `img/projetos/.gitkeep` (pasta onde as fotos vão morar)

**Interfaces:**
- Consumes: `PROJECTS[i].fotos`, `UI.fotos`, `UI.ampliar` (Task 1); `lista()` (Task 2).

- [ ] **Step 1:** No corpo do projeto com `fotos`, renderizar `<div class="fotos-pe"><div class="fotos" aria-label="Fotos de <nome>">` com `<button class="foto" aria-label="Ampliar foto"><img src alt loading="lazy" decoding="async"></button>` + `<span class="barra">`. Altura da faixa 240px (160px com `max-width: 700px`), imagens `height:100%; width:auto`, `border-radius` igual aos cards do site, rolagem horizontal com `overscroll-behavior-x: contain` e a mesma barrinha de posição dos atalhos do terminal (`--p`/`--t`, só quando não couber).
- [ ] **Step 2:** Foto ampliada: um `<dialog class="zoom">` único com a imagem em `max-width: 92vw; max-height: 88vh`, botão fechar (`UI.close`); fecha com clique fora/na imagem, Esc e botão; ao fechar, foco volta à miniatura.
- [ ] **Step 3: Verificar** com 3 imagens temporárias de proporções diferentes (ex.: copiar `img/previa.png` e um recorte vertical para `fotos` de omni, sem commitar as imagens): faixa aparece só no omni; rola de lado no celular sem rolar a página; ampliar e fechar pelos 3 jeitos; projeto sem fotos não tem espaço vazio.
- [ ] **Step 4:** Remover as imagens e o campo `fotos` temporários.
- [ ] **Step 5: Commit** `Projetos: faixa de fotos com foto ampliada`
