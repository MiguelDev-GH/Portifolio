// ---------- ícones, menu, copiar ----------
let k = 0;
if (!calm)
  setInterval(() => {
    const li = $$('.kit li'),
      r = $('#kit').getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || $('#kit').matches(':hover')) return;
    li.forEach((e, i) => e.classList.toggle('on', i === k % li.length));
    k++;
  }, 1500);
$('#kit').addEventListener('pointerover', (e) => {
  const t = e.target.closest('li');
  if (t) $$('.kit li').forEach((x) => x.classList.toggle('on', x === t));
});
$$('.net a').forEach((a) => {
  a.onpointerenter = a.onfocus = () => a.classList.add('on');
  a.onpointerleave = a.onblur = () => a.classList.remove('on');
});
let hvT;
$('header .pill').addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  clearTimeout(hvT);
  if (e.target.closest('a,button')) $('header').classList.add('hv');
});
$('header .pill').addEventListener('pointerleave', () => {
  clearTimeout(hvT);
  hvT = setTimeout(() => $('header').classList.remove('hv'), 360);
}); // espera o fundo sumir
const links = $$('.pill a,#menu a'),
  secs = ['#contato', '#sobre', '#projetos', '#inicio'].map($);
function mark() {
  const s = secs.find((x) => x.getBoundingClientRect().top < innerHeight * 0.45) || secs[3];
  links.forEach((a) => a.classList.toggle('on', a.hash === '#' + s.id));
  $('header').classList.toggle('fora', s.id !== 'inicio');
}
let sy = scrollY;
addEventListener(
  'scroll',
  () => {
    mark();
    const y = scrollY;
    if (window.rolagemMinha) {
      // ajuste da troca de idioma, não é a pessoa rolando
      window.rolagemMinha = false;
      sy = y;
      return;
    }
    if (Math.abs(y - sy) > 6) {
      $('header').classList.toggle('up', y > sy && y > innerHeight * 0.5);
      sy = y;
    }
  },
  { passive: true },
);
mark();
const menu = $('#menu'),
  bM = $('#abremenu');
function abreMenu(v) {
  if (v === menu.classList.contains('abre')) return;
  menu.classList.toggle('abre', v);
  menu.inert = !v;
  $$('main,footer').forEach((e) => (e.inert = v));
  bM.setAttribute('aria-expanded', v);
  document.documentElement.style.overflow = v ? 'hidden' : '';
}
bM.onclick = () => abreMenu(!menu.classList.contains('abre'));
menu.onclick = () => abreMenu(false);
$('.logo').addEventListener('click', () => abreMenu(false)); // clicar num tópico leva até ele; fora dos textos, só fecha
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('abre')) {
    abreMenu(false);
    bM.focus();
  }
});
matchMedia('(max-width:700px)').addEventListener('change', () => abreMenu(false));
let okT;
$('#copy').onclick = async () => {
  let m = UI.copied;
  try {
    await navigator.clipboard.writeText('miguelchagasmaciel@gmail.com');
  } catch (x) {
    m = UI.fail;
  }
  const b = $('#copy');
  $('#copied').textContent = tr(m);
  b.classList.toggle('done', m === UI.copied);
  if (m !== UI.copied) $('#copied').style.opacity = 1;
  clearTimeout(okT);
  okT = setTimeout(() => {
    b.classList.remove('done');
    $('#copied').style.opacity = '';
  }, 2200);
};
