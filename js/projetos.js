// ---------- projetos: lista em árvore; clicar num projeto abre os detalhes ali mesmo ----------
// norm, slug e dist também são usados pelo modo terminal.
const norm = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim(),
  slug = (i) => norm(tr(PROJECTS[i].name)).replace(/ /g, '-');
const dist = (a, b) => {
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let p = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1]));
      p = t;
    }
  }
  return d[b.length];
};
const escP = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let aberto = -1; // índice do projeto aberto; -1 quando nenhum
function corpo(p) {
  const fatos = [
    [UI.role, escP(tr(p.role))],
    [UI.stack, p.stack.split(/,\s*/).map((x) => `<span>${escP(x)}</span>`).join('')],
  ];
  return (
    `<h4>${escP(tr(p.name))}</h4><p class="sobre">${escP(tr(p.lead))}</p>` +
    `<dl>${fatos.map(([a, b]) => `<div><dt>${tr(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>` +
    (window.fotosHTML ? fotosHTML(p) : '') +
    (p.links.length
      ? `<div class="elos">${p.links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`
      : '')
  );
}
function lista() {
  const grupos = [
    ['soft', 'software/'],
    ['hard', 'hardware/'],
  ];
  $('#plist').innerHTML =
    `<h3>~/${tr(['projetos', 'projects'])}</h3>` +
    grupos
      .map(([k, n]) => {
        const l = PROJECTS.map((p, i) => [p, i]).filter(([p]) => p.kind === k);
        return (
          `<p class="grupo">${n}</p>` +
          l
            .map(([p, i], j) => {
              const fim = j === l.length - 1,
                ab = i === aberto;
              return `<div class="proj${fim ? ' fim' : ''}${ab ? ' aberto' : ''}" id="projeto-${p.id}"><button type="button" class="linha" data-p="${i}" aria-expanded="${ab}" aria-controls="corpo-${p.id}"><i aria-hidden="true">${fim ? '└─' : '├─'}</i><b>${slug(i)}</b>${p.draft ? `<em class="tag">${tr(UI.andamento)}</em>` : ''}<span class="frase">${escP(tr(p.short))}</span><span class="lang">${p.lang || ''}</span></button><div class="corpo" id="corpo-${p.id}"${ab ? '' : ' hidden'}>${corpo(p)}</div></div>`;
            })
            .join('')
        );
      })
      .join('');
  window.barrasFotos && barrasFotos();
}
// abre ou fecha um projeto, animando a altura
function mostra(i, sim, ja) {
  const el = $('#projeto-' + PROJECTS[i].id),
    c = el.querySelector('.corpo');
  el.querySelector('.linha').setAttribute('aria-expanded', sim);
  el.classList.toggle('aberto', sim);
  c.getAnimations().forEach((a) => a.cancel());
  c.style.overflow = '';
  if (calm || ja) return (c.hidden = !sim);
  c.hidden = false;
  const h = c.scrollHeight;
  c.style.overflow = 'hidden';
  const a = c.animate(
    { height: sim ? ['0px', h + 'px'] : [h + 'px', '0px'], opacity: sim ? [0, 1] : [1, 0] },
    { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
  a.onfinish = () => {
    c.style.overflow = '';
    if (!sim) c.hidden = true;
  };
  if (sim) window.barrasFotos && barrasFotos();
}
function alterna(i) {
  const ant = aberto;
  aberto = ant === i ? -1 : i;
  if (ant >= 0 && ant !== i) {
    // o anterior fecha na hora; se estava acima, a página compensa para a linha clicada não sair do lugar
    const b = $('#projeto-' + PROJECTS[i].id),
      y = b.getBoundingClientRect().top;
    mostra(ant, false, true);
    const dy = b.getBoundingClientRect().top - y;
    if (dy) scrollBy({ top: dy, behavior: 'instant' });
  }
  mostra(i, aberto === i);
}
$('#plist').addEventListener('click', (e) => {
  const b = e.target.closest('.linha');
  if (b) alterna(+b.dataset.p);
});
{
  // #projeto-<id> no endereço abre esse projeto
  const id = location.hash.startsWith('#projeto-') && location.hash.slice(9),
    i = PROJECTS.findIndex((p) => p.id === id);
  if (i >= 0) aberto = i;
}
render();
