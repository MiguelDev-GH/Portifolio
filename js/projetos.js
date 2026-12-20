// ---------- janela do projeto e diagrama ----------
let cur = 0;
function diagram(p) {
  const svg = $('#dia'),
    W = svg.clientWidth || 600,
    tall = W < 620,
    nc = new Set(p.nodes.map((n) => n[1])).size,
    bw = tall ? Math.min(150, (W - 62) / 2) : Math.min(180, (W - 60) / nc - 24),
    bh = 58;
  const mc = Math.max(...p.nodes.map((n) => n[1])),
    H = tall ? 60 + bh + mc * 104 : Math.max(...p.nodes.map((n) => n[2])) > 0.5 ? 250 : 170;
  const pos = {};
  p.nodes.forEach(
    ([id, c, r]) =>
      (pos[id] = tall
        ? [22 + bw / 2 + r * (W - 44 - bw), 30 + bh / 2 + c * 104]
        : [30 + bw / 2 + (c / mc) * (W - 60 - bw), 34 + bh / 2 + r * (H - 68 - bh)]),
  );
  const single = p.nodes.every((n) => n[2] === 0.5);
  if (single && !tall) for (const k in pos) pos[k][1] = H / 2;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.height = H + 'px';
  let o = '';
  p.edges.forEach((e, i) => {
    const [a, b] = e.split('-').map((k) => pos[k]);
    let d;
    if (tall) {
      const s = Math.sign(b[1] - a[1]);
      if (!s) {
        const t = Math.sign(b[0] - a[0]);
        d = `M${a[0] + (t * bw) / 2} ${a[1]}H${b[0] - (t * bw) / 2}`;
      } else if (s < 0) d = `M${a[0] + bw / 2} ${a[1]}H${W - 12}V${b[1]}H${b[0] + bw / 2}`;
      else {
        const y1 = a[1] + (s * bh) / 2,
          y2 = b[1] - (s * bh) / 2,
          m = (y1 + y2) / 2;
        d = `M${a[0]} ${y1}V${m}H${b[0]}V${y2}`;
      }
    } else {
      const s = Math.sign(b[0] - a[0]);
      if (!s) {
        const t = Math.sign(b[1] - a[1]);
        d = `M${a[0]} ${a[1] + (t * bh) / 2}V${b[1] - (t * bh) / 2}`;
      } else if (s < 0) {
        d = `M${a[0]} ${a[1] + bh / 2}V${H - 14}H${b[0]}V${b[1] + bh / 2}`;
      } else {
        const x1 = a[0] + bw / 2,
          x2 = b[0] - bw / 2,
          m = (x1 + x2) / 2;
        d = `M${x1} ${a[1]}H${m}V${b[1]}H${x2}`;
      }
    }
    o +=
      `<path class="w" pathLength="1" style="animation-delay:${0.25 + i * 0.22}s" d="${d}"/>` +
      (calm
        ? ''
        : `<circle r="3" opacity="0"><animateMotion dur="2.4s" begin="${1.4 + i * 0.35}s" repeatCount="indefinite" path="${d}"/><set attributeName="opacity" to="1" begin="${1.4 + i * 0.35}s"/></circle>`);
  });
  p.nodes.forEach(([id, , , t, s], i) => {
    const [x, y] = pos[id];
    o += `<g class="n" style="animation-delay:${i * 0.12}s"><rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="9"/><text x="${x}" y="${y + (s ? -4 : 5)}" text-anchor="middle">${tr(t)}</text>${s ? `<text class="s" x="${x}" y="${y + 16}" text-anchor="middle">${tr(s)}</text>` : ''}</g>`;
  });
  svg.innerHTML = o;
  svg.setAttribute(
    'aria-label',
    p.nodes.map((n) => tr(n[3]) + (n[4] ? ' (' + tr(n[4]) + ')' : '')).join(', '),
  );
  svg.setCurrentTime && svg.setCurrentTime(0);
}
function text(i) {
  const p = PROJECTS[i];
  $('#dname').textContent = tr(p.name);
  $('#dlead').textContent = tr(p.lead);
  $('#dfacts').innerHTML = [
    [UI.role, tr(p.role)],
    [UI.stack, p.stack],
    ...(p.draft ? [[UI.state, tr(UI.draftT)]] : []),
  ]
    .map(([a, b]) => `<div><dt>${tr(a)}</dt><dd>${b}</dd></div>`)
    .join('');
  $('#dlinks').innerHTML = p.links
    .map(([t, u]) => `<a href="${u}">${L && t === 'Site' ? 'Website' : t}</a>`)
    .join('');
}
function fill(i) {
  cur = i;
  text(i);
  diagram(PROJECTS[i]);
  $('#arth').textContent = slug(i) + '.ascii';
  window.galeria && galeria(PROJECTS[i]);
}
function measure() {
  const e = $('#read');
  e.style.minHeight = '';
  let m = 0;
  PROJECTS.forEach((_, i) => {
    text(i);
    m = Math.max(m, e.offsetHeight);
  });
  text(cur);
  if (innerWidth > 700) e.style.minHeight = m + 'px';
} // painel não muda de altura ao trocar de projeto
let rw = innerWidth;
addEventListener('resize', () => {
  if (innerWidth !== rw) {
    rw = innerWidth;
    measure();
    diagram(PROJECTS[cur]);
  }
});
// ---------- terminal: tudo funciona por clique; digitar é um extra ----------
const norm = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim(),
  slug = (i) => norm(tr(PROJECTS[i].name)).replace(/ /g, '-');
let typing,
  started = calm,
  seen = false,
  hist = [],
  hp = 0,
  touring = false,
  tourT,
  hov;
const TXT = {
  phm: ['ou digite help', 'or type help'],
  ph: ['passe o mouse, use as setas ou digite help', 'hover, use the arrows or type help'],
  tree: ['projetos', 'projects'],
  flow: ['arquitetura', 'architecture'],
  tour: [
    ['pausar tour', 'tour'],
    ['pause tour', 'tour'],
  ],
  help: [
    `open <nome>   mostra um projeto, ex.: open omni
ls            lista todos
next, prev    anda pelos projetos
tour          passa os projetos sozinho
sobre         quem eu sou
contato       como falar comigo
tema, idioma  muda o site`,
    `open <name>   shows a project, e.g. open omni
ls            lists them all
next, prev    moves through the projects
tour          plays the projects by itself
about         who I am
contact       how to reach me
theme, lang   changes the site`,
  ],
  who: ['visitante curioso, seja bem-vindo', 'curious visitor, welcome'],
  sudo: ['Permissão concedida. Próximo passo: ', 'Permission granted. Next step: '],
  sudoGo: ['falar com o Miguel', 'talk to Miguel'],
  miss: ['Comando não encontrado: ', 'Command not found: '],
  mean: ['Você quis dizer ', 'Did you mean '],
  tip: ['Digite help para ver os comandos.', 'Type help to see the commands.'],
  which: ['Qual projeto? Ex.: ', 'Which project? E.g. '],
  nav: [
    ['Projeto anterior', 'Previous project'],
    ['Próximo projeto', 'Next project'],
  ],
};
function termText() {
  $('#treeh').textContent = '~/' + tr(TXT.tree);
  $('#flowh').textContent = tr(TXT.flow);
  $('#tin').placeholder = tr(innerWidth > 700 ? TXT.ph : TXT.phm);
  $('#tin').setAttribute('aria-label', tr(TXT.ph));
  $('#prev').setAttribute('aria-label', tr(TXT.nav[0]));
  $('#next').setAttribute('aria-label', tr(TXT.nav[1]));
  $('#tour').textContent = TXT.tour[L][touring ? 0 : 1];
  if (!typing) $('#typed').textContent = 'cat ' + slug(cur) + '/README.md';
}
function type(txt) {
  clearInterval(typing);
  typing = 0;
  const el = $('#typed');
  if (calm) return (el.textContent = txt);
  let n = 0;
  el.classList.add('ing');
  typing = setInterval(() => {
    n += 3;
    el.textContent = txt.slice(0, n);
    if (n >= txt.length) {
      clearInterval(typing);
      typing = 0;
      el.classList.remove('ing');
    }
  }, 24);
}
function pickP(i, force) {
  if (i === cur && !force) return;
  fill(i);
  $$('#rows button').forEach((b) => b.setAttribute('aria-current', +b.dataset.p === i));
  type('cat ' + slug(i) + '/README.md');
  window.asciiPick && asciiPick();
  if (!calm)
    ['#dname', '#dlead', '#dfacts', '#dlinks'].forEach((s, k) =>
      $(s).animate(
        { clipPath: ['inset(0 100% 0 0)', 'inset(0)'], opacity: [0, 1] },
        { duration: 420, delay: 60 + k * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
      ),
    );
  const b = $('#row-' + PROJECTS[i].id),
    box = $('#rows');
  if (innerWidth <= 700)
    box.scrollTo({
      left: b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2,
      behavior: calm ? 'auto' : 'smooth',
    });
}
const walk = (d) => pickP((cur + d + PROJECTS.length) % PROJECTS.length);
function setTour(on) {
  clearTimeout(tourT);
  touring = on && !calm;
  const b = $('#tour');
  b.classList.remove('play', 'wait');
  b.textContent = TXT.tour[L][touring ? 0 : 1];
  b.hidden = calm;
  if (!touring) return;
  void b.offsetWidth;
  b.classList.add('play');
  tourT = setTimeout(() => {
    if (document.hidden || !seen) return setTour(true);
    walk(1);
    setTour(true);
  }, 9000);
}
const stop = () => {
  if (touring) setTour(false);
};
function say(t, act, go) {
  const m = $('#msg');
  m.textContent = t;
  if (act) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = act;
    b.onclick = go;
    m.append(b);
  }
}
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
const find = (q) => {
  q = norm(q)
    .replace(/[\s_]+/g, '-')
    .replace(/\/$/, '');
  return PROJECTS.findIndex((p, i) =>
    [p.id, slug(i), ...[].concat(p.name).map((n) => norm(n).replace(/ /g, '-'))].includes(q),
  );
};
const words = () => [
  'ls',
  'next',
  'prev',
  'tour',
  'help',
  'whoami',
  ...(L ? ['about', 'contact', 'theme', 'lang'] : ['sobre', 'contato', 'tema', 'idioma']),
  ...PROJECTS.map((p, i) => 'open ' + slug(i)),
];
const goTo = (id) => $(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
function run(raw) {
  const line = raw.trim();
  if (!line) return;
  stop();
  const [c, ...rest] = norm(line).split(/\s+/),
    arg = rest.join(' '),
    op = ['open', 'cat', 'cd', 'abrir', 'vim', 'nvim'].includes(c);
  say('');
  if (op && !arg) return say(tr(TXT.which), 'open ' + slug(0), () => run('open ' + slug(0)));
  const i = find((op ? arg : line).replace(/\/readme(\.md)?$/i, ''));
  if (i >= 0) {
    pickP(i, true);
    const y = $('#term').getBoundingClientRect().top;
    if (y < -60) scrollTo({ top: scrollY + y - 80, behavior: calm ? 'auto' : 'smooth' });
    return;
  }
  if (['ls', 'dir', 'tree'].includes(c)) {
    say('');
    const m = $('#msg');
    PROJECTS.forEach((p, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = slug(k);
      b.onclick = () => run('open ' + slug(k));
      m.append(b, '   ');
    });
    return;
  }
  if (['next', 'proximo', 'n'].includes(c)) return walk(1);
  if (['prev', 'anterior', 'p'].includes(c)) return walk(-1);
  if (c === 'tour') return setTour(true);
  if (['clear', 'cls'].includes(c) || op) return;
  if (['help', 'ajuda', '?', 'man'].includes(c)) return say(tr(TXT.help));
  if (c === 'whoami') return say(tr(TXT.who));
  if (['sobre', 'about'].includes(c)) return goTo('#sobre');
  if (['contato', 'contact'].includes(c)) return goTo('#contato');
  if (['tema', 'theme'].includes(c)) return $('#mode').click();
  if (['idioma', 'lang', 'language'].includes(c)) return $('#lang').click();
  if (c === 'sudo') return say(tr(TXT.sudo), tr(TXT.sudoGo), () => goTo('#contato'));
  const best = words()
    .map((x) => [
      Math.min(dist(norm(line), x), x.startsWith('open ') ? dist(norm(arg || line), x.slice(5)) : 99),
      x,
    ])
    .sort((a, b) => a[0] - b[0])[0];
  best[0] <= Math.max(1, Math.min(3, line.length / 3))
    ? say(tr(TXT.miss) + line + '\n' + tr(TXT.mean), best[1] + '?', () => run(best[1]))
    : say(tr(TXT.miss) + line + '\n' + tr(TXT.tip));
}
// setas e barrinha da faixa de projetos no celular: só aparecem quando há mais para aquele lado
const faixa = $('#rows'),
  arv = $('#tree');
function indica() {
  const m = faixa.scrollWidth - faixa.clientWidth,
    x = faixa.scrollLeft,
    e = m > 4 && x > 6,
    d = m > 4 && x < m - 6;
  faixa.style.setProperty('--a', e ? '26px' : '0px');
  faixa.style.setProperty('--b', d ? '26px' : '0px');
  arv.querySelector('[data-d="-1"]').classList.toggle('ha', e);
  arv.querySelector('[data-d="1"]').classList.toggle('ha', d);
  arv.style.setProperty('--p', m > 0 ? Math.min(1, Math.max(0, x / m)) : 0);
  arv.style.setProperty('--t', (faixa.clientWidth / faixa.scrollWidth) * 100 + '%');
}
window.indicaFaixa = indica;
faixa.addEventListener('scroll', indica, { passive: true });
new ResizeObserver(indica).observe(faixa);
document.fonts.ready.then(indica);
$$('#tree .mais').forEach(
  (b) =>
    (b.onclick = () => {
      stop();
      faixa.scrollBy({ left: b.dataset.d * faixa.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' });
    }),
);
if (!calm) {
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      arv.classList.add('convida');
    },
    { threshold: 1 },
  );
  io.observe(arv);
}
$('#rows').onclick = (e) => {
  const b = e.target.closest('[data-p]');
  if (b) {
    stop();
    clearTimeout(hov);
    pickP(+b.dataset.p);
  }
};
$('#rows').onpointerover = (e) => {
  const b = e.target.closest('[data-p]');
  clearTimeout(hov);
  if (b && e.pointerType === 'mouse' && innerWidth > 700)
    hov = setTimeout(() => {
      stop();
      pickP(+b.dataset.p);
    }, 110);
};
$('#rows').onpointerleave = () => clearTimeout(hov);
$('#rows').onfocusin = (e) => {
  if (e.target.matches(':focus-visible')) {
    stop();
    pickP(+e.target.dataset.p);
  }
};
['#read', '#flow'].forEach((q) => {
  $(q).addEventListener('pointerenter', () => {
    if (touring) {
      clearTimeout(tourT);
      $('#tour').classList.add('wait');
    }
  });
  $(q).addEventListener('pointerleave', () => {
    if (touring) setTour(true);
  });
}); // quem está lendo segura o tour
document.fonts.ready.then(measure);
$('#prev').onclick = () => {
  stop();
  walk(-1);
};
$('#next').onclick = () => {
  stop();
  walk(1);
};
$('#tour').onclick = () => setTour(!touring);
$('#ask').onsubmit = (e) => {
  e.preventDefault();
  const i = $('#tin'),
    v = i.value;
  if (!v.trim()) return;
  hist.push(v);
  hp = hist.length;
  i.value = '';
  run(v);
};
$('#tin').onkeydown = (e) => {
  const i = e.target;
  if (e.key === 'Tab' && !e.shiftKey && i.value.trim()) {
    const q = norm(i.value),
      m = words().filter((w) => w.startsWith(q) || w.startsWith('open ' + q));
    if (m.length && m[0] !== q) {
      e.preventDefault();
      i.value = m[0];
    }
  } else if (!hist.length && !i.value && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    stop();
    walk(e.key === 'ArrowUp' ? -1 : 1);
  } else if (e.key === 'ArrowUp' && hp > 0) {
    e.preventDefault();
    i.value = hist[--hp];
  } else if (e.key === 'ArrowDown' && hp < hist.length) {
    e.preventDefault();
    i.value = hist[++hp] || '';
  }
};
$('#rows').onkeydown = (e) => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  const b = $$('#rows button'),
    n = b[b.indexOf(document.activeElement) + d];
  if (n) {
    e.preventDefault();
    n.focus({ preventScroll: innerWidth <= 700 });
    stop();
    pickP(+n.dataset.p);
  }
};
render();
