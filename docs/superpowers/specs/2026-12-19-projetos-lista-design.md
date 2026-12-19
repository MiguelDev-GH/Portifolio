# Projetos: lista que se abre no clique

## Intenção
A seção Projetos deixa de ser uma "janela de terminal" com vários painéis e vira uma lista simples, no estilo da `~/projetos` atual, estendida até o fim da seção. Quem visita vê de uma vez tudo o que o Miguel já fez; os detalhes só aparecem quando a pessoa clica num projeto. Alguns projetos terão fotos (enviadas depois, de tamanhos desconhecidos).

## Objetivos
- Uma linha por projeto: nome (slug), linguagem principal e uma frase curta. Mantém o agrupamento `software/` e `hardware/` com `├─` / `└─`.
- Projetos incompletos (`draft`) ganham a etiqueta "em andamento" / "in progress".
- Clicar abre o projeto ali mesmo, empurrando os de baixo (acordeão). Só um aberto por vez; clicar de novo fecha. Funciona igual no celular. Teclado: botões nativos com `aria-expanded`.
- Conteúdo aberto: texto do README (`lead`), meu papel, tecnologias, links e, se houver, a faixa de fotos.
- Fotos: faixa horizontal com altura fixa (~240px, menor no celular) e largura livre, que aceita qualquer proporção; rola de lado com a mesma barrinha de posição usada nos atalhos do terminal. Clicar numa foto amplia em tela cheia (fecha com clique, Esc ou botão). Projeto sem fotos não mostra a faixa.
- Fotos vêm de um campo novo `fotos: ['img/projetos/<id>/1.webp', ...]` em cada projeto de `js/conteudo.js`; `alt` opcional.
- Novos projetos (texto a partir dos READMEs do GitHub): WebFVM, WebLang, KreatorJS, Code-Analyser-and-Visualizer, React-Project-Generator, Vivid.

## Fora do escopo
- A arte em ASCII, o diagrama de arquitetura, a linha de comando e o tour saem da seção (código e CSS deles removidos da página).
- O modo terminal continua listando os projetos; para os projetos novos, sem desenho, ele não mostra o arquivo `.ascii`. Os desenhos dos 7 projetos atuais continuam no modo terminal.
- Não reescrever os textos dos projetos atuais.

## Anti-objetivos
- A página não pode pular quando um projeto abre ou fecha além do próprio acordeão (sem rolagem automática brusca).
- Não pode haver espaço vazio reservado para fotos em projetos sem foto.

## Abordagens consideradas
1. **Acordeão na própria lista (escolhida):** simples, funciona igual em desktop e celular, cresce com o conteúdo e aceita fotos de qualquer tamanho.
2. Lista à esquerda + painel fixo à direita: parecido com o atual, mas não "vai até o fim da página" e no celular vira o mesmo acordeão.
3. Página/modal por projeto: tira a pessoa da lista e complica o link direto.

## Decisões do construtor
- Animação de abrir/fechar por altura (respeitando `prefers-reduced-motion` via `calm`).
- Hash `#projeto-<id>` abre o projeto correspondente ao carregar (opcional, se barato).
- Linguagem principal mostrada como texto mono discreto à direita da linha; no celular, vai para baixo do nome.
