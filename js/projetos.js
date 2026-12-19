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
              return `<div class="proj${fim ? ' fim' : ''}${ab ? ' aberto' : ''}" id="projeto-${p.id}"><button type="button" class="linha" data-p="${i}" aria-expanded="${ab}" aria-controls="corpo-${p.id}"><i aria-hidden="true">${fim ? '└─' : '├─'}</i><span class="nome"><b>${slug(i)}</b>${p.draft ? `<em class="tag">${tr(UI.andamento)}</em>` : ''}</span><span class="frase">${escP(tr(p.short))}</span><span class="lang">${p.lang || ''}</span></button><div class="corpo" id="corpo-${p.id}"${ab ? '' : ' hidden'}>${corpo(p)}</div></div>`;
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
// ---- fotos: faixa com altura fixa e largura livre (aceita qualquer proporção); clicar amplia
window.fotosHTML = (p) =>
  p.fotos && p.fotos.length
    ? `<div class="fotos-pe"><div class="fotos" role="group" aria-label="${tr(UI.fotos)} ${escP(tr(p.name))}">${p.fotos
        .map(
          (f, k) =>
            `<button type="button" class="foto" data-f="${k}" aria-label="${tr(UI.ampliar)}"><img src="${f.src || f}" alt="${escP(f.alt ? tr(f.alt) : tr(p.name))}" loading="lazy" decoding="async"></button>`,
        )
        .join('')}</div><span class="barra" aria-hidden="true"></span></div>`
    : '';
// a barrinha sobre a faixa mostra onde se está, como nos atalhos do terminal; só aparece quando a faixa não cabe
function barraDaFaixa(f) {
  const m = f.scrollWidth - f.clientWidth,
    pe = f.parentNode;
  pe.classList.toggle('rola', m > 4);
  pe.style.setProperty('--p', m > 0 ? Math.min(1, Math.max(0, f.scrollLeft / m)) : 0);
  pe.style.setProperty('--t', (f.clientWidth / f.scrollWidth) * 100 + '%');
}
const roFotos = new ResizeObserver((es) => es.forEach((e) => barraDaFaixa(e.target)));
window.barrasFotos = () =>
  $$('#plist .fotos').forEach((f) => {
    if (f.dataset.ok) return barraDaFaixa(f);
    f.dataset.ok = 1;
    f.addEventListener('scroll', () => barraDaFaixa(f), { passive: true });
    f.querySelectorAll('img').forEach((i) => i.addEventListener('load', () => barraDaFaixa(f)));
    roFotos.observe(f);
  });
const zoom = document.createElement('dialog');
zoom.className = 'zoom';
zoom.innerHTML = '<img alt=""><button type="button" class="sai"></button>';
document.body.append(zoom);
let deOnde = null;
$('#plist').addEventListener('click', (e) => {
  const b = e.target.closest('.foto');
  if (!b) return;
  const i = b.querySelector('img');
  deOnde = b;
  zoom.querySelector('img').src = i.src;
  zoom.querySelector('img').alt = i.alt;
  zoom.querySelector('.sai').textContent = '×';
  zoom.querySelector('.sai').setAttribute('aria-label', tr(UI.close));
  zoom.showModal();
});
zoom.addEventListener('click', () => zoom.close()); // clicar na foto, fora dela ou no × fecha
zoom.addEventListener('close', () => deOnde && deOnde.focus({ preventScroll: true }));
{
  // #projeto-<id> no endereço abre esse projeto
  const id = location.hash.startsWith('#projeto-') && location.hash.slice(9),
    i = PROJECTS.findIndex((p) => p.id === id);
  if (i >= 0) aberto = i;
}
render();
