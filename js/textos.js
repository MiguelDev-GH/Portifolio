const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let L = 0;
const tr = (v) => (Array.isArray(v) ? v[L] : v);
const MONTH = { jul: 'Jul', jun: 'Jun', mai: 'May' };

// ---------- títulos que se embaralham ----------
const SWAP = {
  A: '4',
  B: '8',
  C: '(',
  E: '3',
  G: '6',
  I: '1',
  J: ']',
  L: '|',
  M: '#',
  N: '%',
  O: '0',
  P: '9',
  R: '2',
  S: '5',
  T: '7',
  H: '4',
  U: 'V',
};
function setCode(el, txt, play = true) {
  clearInterval(el._t);
  el.setAttribute('aria-label', txt);
  el.innerHTML = txt
    .split(' ')
    .map(
      (w) =>
        '<span aria-hidden="true">' + [...w].map((c) => `<i data-c="${c}">${c}</i>`).join('') + '</span>',
    )
    .join('');
  if (calm || !play) return;
  const cs = [...el.querySelectorAll('i')];
  let n = 0;
  el._t = setInterval(() => {
    cs.forEach((c, k) => {
      const done = n > k * 0.9 + 4;
      c.textContent = done ? c.dataset.c : Object.values(SWAP)[(Math.random() * 17) | 0];
    });
    if (++n > cs.length * 0.9 + 6) clearInterval(el._t);
  }, 45);
}
if (!calm)
  setInterval(() => {
    // de vez em quando, uma letra troca e volta
    $$('.code').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const cs = [...el.querySelectorAll('i')],
        c = cs[(Math.random() * cs.length) | 0];
      if (!c || !SWAP[c.dataset.c]) return;
      c.classList.add('hit');
      c.textContent = SWAP[c.dataset.c];
      setTimeout(() => {
        c.classList.remove('hit');
        c.textContent = c.dataset.c;
      }, 900);
    });
  }, 1300);

// ---------- textos e idioma ----------
const PT = {};
$$('[data-i]').forEach((e) => (PT[e.dataset.i] = e.dataset.code || e.textContent));
function rows() {
  $('#rows').innerHTML = [
    ['soft', 'software/'],
    ['hard', 'hardware/'],
  ]
    .map(([k, n]) => {
      const l = PROJECTS.map((p, i) => [p, i]).filter(([p]) => p.kind === k);
      return (
        `<p>${n}</p>` +
        l
          .map(
            ([p, i], j) =>
              `<button id="row-${p.id}" data-p="${i}" aria-current="${i === cur}"><i>${j === l.length - 1 ? '└─' : '├─'}</i><span>${slug(i)}</span></button>`,
          )
          .join('')
      );
    })
    .join('');
}
// a frase do início ocupa sempre a altura do idioma mais longo, para a foto e o nome não se moverem na troca
function reserva() {
  const p = $('.intro p'),
    c = p.cloneNode();
  c.style.cssText = `position:absolute;visibility:hidden;width:max-content;max-width:min(30em,${p.parentElement.clientWidth}px)`;
  p.parentElement.append(c);
  const altura = [PT, EN].map((t) => {
    c.textContent = t.intro;
    return c.offsetHeight;
  });
  c.remove();
  p.style.minHeight = Math.max(...altura) + 'px';
}
addEventListener('resize', reserva);
document.fonts.ready.then(reserva);
function render() {
  document.documentElement.lang = L ? 'en' : 'pt-BR';
  $$('[data-i]').forEach((e) => {
    const v = (L ? EN : PT)[e.dataset.i];
    e.classList.contains('code') ? setCode(e, v) : (e.textContent = v);
  });
  reserva();
  $('#copy').setAttribute('aria-label', tr(UI.copy));
  $('#eu').setAttribute('aria-label', tr(UI.eu));
  $('#copy').title = tr(UI.copy);
  $('#lang').setAttribute('aria-checked', !!L);
  $('#lang').setAttribute('aria-label', L ? 'English' : 'Inglês');
  $('#lang').title = L ? 'Mudar para português' : 'Switch to English';
  rows();
  termText();
  measure();
  window.indicaFaixa && indicaFaixa();
  window.assinaTexto && assinaTexto();
  $('#time').innerHTML = TIME.map(
    ([d, a, b, agora]) =>
      `<li${agora ? ' class="agora"' : ''}><time>${L ? d.replace(/^[a-z]+/, (m) => MONTH[m]) : d}</time><div>${tr(a)}<small>${tr(b)}</small></div></li>`,
  ).join('');
  $('#kit').innerHTML = KIT.map(
    ([h, t, s]) =>
      `<li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${s}</svg><h3>${tr(h)}</h3><p>${tr(t)}</p></li>`,
  ).join('');
  $$('.rv').forEach((u) => [...u.children].forEach((e, i) => e.style.setProperty('--n', i)));
  modeText();
  fill(cur);
}
const light = () => document.documentElement.dataset.mode === 'light';
function modeText() {
  const t = tr(UI.modeL[+light()]);
  $('#mode').setAttribute('aria-label', t);
  $('#mode').title = t;
}
let turning = false;
document.fonts.load('400 40px Nunito', 'PREPARE SEUS OLHOS YOUR EYES'); // já deixa a fonte do aviso pronta
// cores do tema como números, para os cinzas deslizarem até o tom certo em vez de pular
const TONS = [...document.styleSheets]
  .flatMap((s) => {
    try {
      return [...s.cssRules];
    } catch (e) {
      return [];
    }
  })
  .filter((q) => /^:root\[data-mode=["']?light["']?\]$/.test(q.selectorText || ''))
  .flatMap((q) => [...q.style])
  .filter((n) => n.startsWith('--'));
const cores = (inv) => {
  const o = {},
    e = document.createElement('i');
  document.body.append(e);
  for (const n of TONS) {
    e.style.color = '';
    e.style.color = `var(${n})`;
    const c = getComputedStyle(e)
      .color.match(/[\d.]+/g)
      .map(Number);
    o[n] = `rgba(${c
      .slice(0, 3)
      .map((k) => (inv ? 255 - k : k))
      .join()},${c[3] ?? 1})`;
  }
  e.remove();
  return o;
};
if (!calm)
  for (const n of TONS)
    try {
      CSS.registerProperty({ name: n, syntax: '<color>', inherits: true, initialValue: '#000' });
    } catch (e) {}
$('#mode').onclick = () => {
  if (turning) return;
  const set = () => {
    const n = light() ? 'dark' : 'light';
    document.documentElement.dataset.mode = n;
    try {
      localStorage.setItem('mode', n);
    } catch (e) {}
    modeText();
    dispatchEvent(new Event('mode'));
  };
  const x = innerWidth / 2,
    y = innerHeight / 2;
  if (light()) {
    // claro -> escuro: só o círculo, a partir do meio
    if (calm) return set();
    turning = true;
    const raiz = document.documentElement,
      v = document.createElement('div');
    v.id = 'vira';
    document.body.append(v);
    raiz.classList.add('vira');
    v.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(x, y) + 2}px at ${x}px ${y}px)`] },
      { duration: 800, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' },
    ).finished.finally(() => {
      const de = cores(1);
      set();
      const para = cores(0);
      v.remove();
      raiz.classList.remove('vira');
      raiz.animate([de, para], { duration: 350, easing: 'ease-out' });
      turning = false;
    });
    return;
  }
  // escuro -> claro: tela preta com o aviso, troca por baixo e o círculo se abre do meio
  turning = true;
  const e = document.createElement('div');
  e.id = 'eyes';
  e.setAttribute('role', 'status');
  const say = tr(UI.eyes);
  e.setAttribute('aria-label', say);
  e.innerHTML =
    '<p aria-hidden="true">' +
    [...say]
      .map((c, i) => `<i${c === ' ' ? ' class="gap"' : ''} style="--d:${i - (say.length - 1) / 2}">${c}</i>`)
      .join('') +
    '</p>';
  document.body.append(e); // cada letra se afasta do meio enquanto a frase aparece

  let went = false;
  const go = () => {
    if (went) return;
    went = true;
    if (!light()) set();
    const end = () => {
      e.remove();
      turning = false;
    };
    e.style.animation = 'none';
    if (!calm) e.firstChild.animate({ opacity: [1, 0] }, { duration: 420, fill: 'forwards' });
    calm || !window.iris ? end() : requestAnimationFrame(() => iris(e, x, y, 1300, end));
  };
  setTimeout(() => {
    if (!went) set();
  }, 480);
  setTimeout(go, 2000);
  e.onclick = go;
  addEventListener(
    'keydown',
    (k) => {
      if (k.key === 'Escape') go();
    },
    { once: true },
  );
};
if (!calm) {
  ['#time', '#kit'].forEach((s) => $(s).classList.add('rv'));
  const ioR = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        ioR.unobserve(e.target);
        e.target.classList.contains('code')
          ? setCode(e.target, e.target.getAttribute('aria-label'))
          : e.target.classList.add('seen');
      }),
    { rootMargin: '0px 0px -12% 0px' },
  );
  $$('.rv,.code').forEach((e) => {
    if (e.id !== 'rows') ioR.observe(e);
  });
  const ioT = new IntersectionObserver(
    ([e]) => {
      seen = e.isIntersecting;
      if (seen && !started) {
        started = true;
        pickP(0, true);
        setTour(innerWidth > 700);
      } else if (!seen) clearTimeout(tourT);
      else if (touring) setTour(true);
    },
    { threshold: 0.15 },
  );
  ioT.observe($('#term'));
}
function lang(n) {
  L = n;
  try {
    localStorage.setItem('lang', n);
  } catch (e) {}
  render();
}
try {
  L = +localStorage.getItem('lang') === 1 ? 1 : 0;
} catch (e) {}
$('#lang').onclick = () => {
  if (calm) return lang(L ? 0 : 1);
  if (censoring) return;
  censor();
};
// ---------- troca de idioma: tarjas cobrem cada linha, o texto muda por baixo e elas se abrem ----------
let censoring = false;
const tarja = document.createElement('div');
tarja.id = 'tarja';
tarja.setAttribute('aria-hidden', 'true');
document.body.append(tarja);
function lines() {
  // linhas de texto traduzível que estão na tela agora
  const out = new Map(),
    palco = $('#assinar .palco'),
    mov = palco && palco.style.transform;
  // a assinatura pode estar no meio da subida: mede como se já estivesse no lugar, porque as tarjas dela sobem junto
  if (mov) palco.style.transform = 'none';
  $$(
    '[data-i],#assinar .msg,#assinar .lbl,#assinar .feito .sig,#assinar .cnt,#assinar .nota,#treeh,#arth,#flowh,#tree button span,#dname,#dlead,#dfacts dt,#dfacts dd,#tour,#msg,#time div,#kit h3,#kit p',
  ).forEach((el, n) => {
    if (menu.classList.contains('abre') && !el.closest('#menu')) return;
    if (el.closest('.rv:not(.seen)') || (el.closest('.rows') && el.matches('em'))) return;
    const st = getComputedStyle(el);
    if (+st.opacity < 0.5 || st.display === 'none' || st.visibility === 'hidden') return;
    // mede só os textos: a caixa de um <small> ocuparia a largura toda
    const g = document.createRange(),
      ls = [],
      rets = [],
      nos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (nos.nextNode()) {
      g.selectNodeContents(nos.currentNode);
      rets.push(...g.getClientRects());
    }
    // a assinatura fica fixa na tela e só aparece abaixo de onde Contato termina
    const fixo = el.closest('#assinar'),
      teto = fixo ? Math.max(0, fixo.getBoundingClientRect().top) : 0;
    for (const r of rets) {
      if (r.width < 2 || r.bottom < teto || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      const c = r.top + r.height / 2,
        l = ls.find((o) => c > o.t && c < o.b);
      if (l) {
        l.l = Math.min(l.l, r.left);
        l.r = Math.max(l.r, r.right);
        l.t = Math.min(l.t, r.top);
        l.b = Math.max(l.b, r.bottom);
      } else ls.push({ l: r.left, r: r.right, t: r.top, b: r.bottom });
    }
    const top = !!el.closest('header,#btm') || !!fixo,
      fs = parseFloat(st.fontSize),
      cursiva = el.matches('.sig'),
      folga = cursiva ? fs * 0.42 : 3; // a letra cursiva passa da caixa do texto nos floreios (o "d" de Signed, uns 25px)
    ls.forEach((o, i) => {
      const m = (o.t + o.b) / 2,
        hh = cursiva ? (o.b - o.t) / 2 + fs * 0.1 : Math.min(o.b - o.t, fs * 1.16) / 2;
      out.set((el.id || el.dataset.i || el.tagName + n) + '|' + i, {
        x: o.l - folga + (top ? 0 : scrollX),
        y: m - hh + (top ? 0 : scrollY),
        w: o.r - o.l + folga * 2,
        h: hh * 2,
        v: m,
        top,
        color: top && !fixo ? 'var(--ink)' : st.color,
        palco: !!fixo,
      });
    });
  });
  if (mov) palco.style.transform = mov;
  return out;
}
// blocos que podem mudar de altura ou de lugar quando o texto muda: deslizam até a posição nova
const BLOCOS =
  'main h2.code,.big>p,#time li,#kit li,#term,#term .pane,#contato .wrap>*:not(h2),#contato>*:not(h2):not(.wrap)';
function lugares() {
  const m = new Map();
  $$(BLOCOS).forEach((e, i) => m.set(i, { e, t: e.getBoundingClientRect().top }));
  return m;
}
function trocaSuave(to, ms, curva) {
  const raiz = document.documentElement,
    antes = lugares(),
    y0 = scrollY;
  raiz.style.overflowAnchor = 'none';
  lang(to);
  let depois = lugares();
  // o bloco que está no alto da tela fica parado: só o que vem depois dele se ajusta
  let ancora = null;
  if (y0 > innerHeight * 0.5)
    for (const [i, o] of antes)
      if (o.t < innerHeight * 0.45 && (ancora === null || o.t > antes.get(ancora).t)) ancora = i;
  if (ancora !== null && depois.has(ancora)) {
    const d = depois.get(ancora).t - antes.get(ancora).t;
    if (Math.abs(d) > 0.5) {
      scrollTo({ top: scrollY + d, behavior: 'instant' });
      depois = lugares();
    }
  }
  const linhas = lines(), // mede no lugar final, antes de começar a deslizar
    desvio = new Map();
  depois.forEach((o, i) => antes.has(i) && desvio.set(o.e, antes.get(i).t - o.t));
  desvio.forEach((d, e) => {
    let pai = e.parentElement;
    while (pai && !desvio.has(pai)) pai = pai.parentElement;
    const v = d - (pai ? desvio.get(pai) : 0);
    if (Math.abs(v) > 0.5) e.animate({ translate: [`0 ${v}px`, '0 0'] }, { duration: ms, easing: curva });
  });
  raiz.style.overflowAnchor = '';
  window.rolagemMinha = scrollY !== y0;
  return [linhas, scrollY - y0];
}
async function censor() {
  censoring = true;
  const to = L ? 0 : 1,
    ease = 'cubic-bezier(.7,0,.2,1)',
    nap = (ms) => new Promise((r) => setTimeout(r, ms)),
    bars = new Map(),
    todas = [];
  $('#lang').setAttribute('aria-checked', !!to);
  // as tarjas da assinatura moram dentro dela, para pegar o mesmo desfoque, transparência e movimento
  const put = (k, o) => {
    const b = document.createElement('i');
    b.style.cssText = `position:${o.top && !o.palco ? 'fixed' : 'absolute'};left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;background:${o.color};pointer-events:none;transform-origin:left`;
    (o.palco ? $('#assinar .palco') : tarja).append(b);
    bars.set(k, b);
    todas.push(b);
    return b;
  };
  const wait = (o) => Math.max(0, Math.min(1, o.v / innerHeight)) * 170;
  try {
    const a = lines();
    a.forEach((o, k) =>
      put(k, o).animate(
        { transform: ['scaleX(0)', 'scaleX(1)'] },
        { duration: 300, delay: wait(o), easing: ease, fill: 'both' },
      ),
    );
    await nap(500);
    $$('.rv').forEach((e) => e.classList.add('still'));
    document.documentElement.classList.add('swap');
    const DESLIZA = 420,
      CURVA = 'cubic-bezier(.45,0,.15,1)',
      [z, rolou] = trocaSuave(to, DESLIZA, CURVA);
    if (rolou)
      bars.forEach(
        (b) =>
          b.parentNode === tarja &&
          b.style.position === 'absolute' &&
          (b.style.top = parseFloat(b.style.top) + rolou + 'px'),
      );
    bars.forEach((b, k) => {
      if (!z.has(k)) {
        b.animate({ transform: ['scaleX(1)', 'scaleX(0)'] }, { duration: 160, fill: 'both' });
        bars.delete(k);
      }
    });
    z.forEach((o, k) => {
      const b = bars.get(k);
      if (!b) return put(k, o);
      b.animate(
        [
          { left: b.style.left, top: b.style.top, width: b.style.width, height: b.style.height },
          { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', height: o.h + 'px' },
        ],
        { duration: DESLIZA, easing: CURVA, fill: 'both' },
      );
    });
    await nap(DESLIZA + 20);
    document.documentElement.classList.remove('swap');
    z.forEach((o, k) => {
      const b = bars.get(k);
      b.style.transformOrigin = 'right';
      b.animate(
        { transform: ['scaleX(1)', 'scaleX(0)'] },
        { duration: 360, delay: wait(o), easing: ease, fill: 'both' },
      );
    });
    await nap(560);
  } finally {
    if (L !== to) lang(to);
    document.documentElement.classList.remove('swap');
    tarja.textContent = '';
    todas.forEach((b) => b.remove());
    censoring = false;
  }
}
