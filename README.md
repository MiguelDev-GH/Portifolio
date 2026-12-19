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

A ordem dos arquivos CSS e JS no `index.html` importa: cada um usa o que veio antes.

## Versão anterior

O portfólio antigo está na branch [`antigo`](https://github.com/MiguelDev-GH/Portifolio/tree/antigo).
