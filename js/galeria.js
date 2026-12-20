// ---------- fotos dos projetos: fila embaixo do desenho ASCII ----------
// Clicar numa foto coloca ela no lugar do desenho. Por cima das fotos, letras soltas (as mesmas da chuva
// do terminal) aparecem em pontos aleatórios, trocam de símbolo algumas vezes e somem.
{
  const S = '{}<>/[]();#*+=!?01&%$',
    box = $('#fotos'),
    fila = box.querySelector('.fila'),
    art = $('#art'),
    palco = $('#fotoG'),
    pq = palco.querySelector('.q'),
    pImg = palco.querySelector('img'),
    pCv = palco.querySelector('canvas'),
    pLeg = palco.querySelector('figcaption'),
    pVolta = palco.querySelector('.volta'),
    vivos = new Set();
  let cor = {},
    loopOn = false,
    ultimo = 0,
    atual = null,
    aberta = -1;
  const pegaCor = () => {
    const s = getComputedStyle(document.documentElement);
    cor = { bg: s.getPropertyValue('--bg').trim(), ink: s.getPropertyValue('--ink').trim() };
  };
  pegaCor();
  addEventListener('mode', () => requestAnimationFrame(pegaCor));

  // mede a tela por cima da foto e monta a grade de letras
  function prepara(it) {
    const b = it.cv.getBoundingClientRect();
    if (!b.width || !b.height) return (it.ok = false);
    const d = Math.min(devicePixelRatio || 1, 2),
      x = it.cv.getContext('2d');
    it.cv.width = b.width * d;
    it.cv.height = b.height * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.font = `500 ${it.fs}px "IBM Plex Mono",monospace`;
    x.textBaseline = 'middle';
    x.textAlign = 'center';
    it.cw = Math.ceil(x.measureText('M').width + 2);
    it.ch = Math.ceil(it.fs * 1.25);
    it.cols = Math.floor(b.width / it.cw);
    it.rws = Math.floor(b.height / it.ch);
    it.ox = (b.width - it.cols * it.cw) / 2;
    it.oy = (b.height - it.rws * it.ch) / 2;
    it.W = b.width;
    it.H = b.height;
    it.x = x;
    return (it.ok = it.cols > 0 && it.rws > 0);
  }
  const hash = (a, b, s) => {
    const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  // às vezes uma letra, às vezes um punhado, cada uma no seu tempo
  function solta(it, now) {
    const r = Math.random(),
      n = r < 0.55 ? 1 : r < 0.8 ? 2 + Math.floor(Math.random() * 2) : r < 0.95 ? 3 + Math.floor(Math.random() * 3) : 6 + Math.floor(Math.random() * (it.grande ? 7 : 3));
    for (let k = 0; k < n; k++)
      it.letras.push({
        i: Math.floor(Math.random() * it.cols),
        j: Math.floor(Math.random() * it.rws),
        t0: now + (k ? Math.random() * 450 : 0),
        vida: 450 + Math.random() * 1100,
        passo: 60 + Math.random() * 70,
        s: Math.random() * 99,
      });
    it.prox = now + (it.grande ? 120 + Math.random() * 1000 : 450 + Math.random() * 2600);
  }
  function quadro(it, now) {
    const { x, cw, ch, ox, oy } = it;
    x.clearRect(0, 0, it.W, it.H);
    if (now > it.prox) solta(it, now);
    it.letras = it.letras.filter((l) => now - l.t0 < l.vida);
    for (const l of it.letras) {
      const age = now - l.t0;
      if (age < 0) continue;
      const a = Math.min(1, age / 70) * Math.min(1, (l.vida - age) / 140),
        q = S[Math.floor(hash(l.i, l.j, l.s + Math.floor(age / l.passo)) * S.length)],
        X = ox + l.i * cw,
        Y = oy + l.j * ch;
      x.globalAlpha = a * 0.9;
      x.fillStyle = cor.bg;
      x.fillRect(X, Y, cw, ch);
      x.globalAlpha = a;
      x.fillStyle = cor.ink;
      x.fillText(q, X + cw / 2, Y + ch / 2 + 0.5);
    }
    x.globalAlpha = 1;
  }
  function loop(now) {
    if (!vivos.size || document.hidden) return (loopOn = false);
    if (now - ultimo > 33) {
      ultimo = now;
      vivos.forEach((it) => it.ok && quadro(it, now));
    }
    requestAnimationFrame(loop);
  }
  const liga = () => {
    if (calm || loopOn || !vivos.size) return;
    loopOn = true;
    requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', liga);
  const io = new IntersectionObserver((es) =>
      es.forEach((e) => {
        const it = e.target._it;
        if (!it) return;
        if (e.isIntersecting) {
          vivos.add(it);
          liga();
        } else {
          vivos.delete(it);
          it.ok && it.x.clearRect(0, 0, it.W, it.H);
        }
      }),
    ),
    ro = new ResizeObserver((es) => es.forEach((e) => e.target._it && prepara(e.target._it)));
  function registra(cv, fs, grande) {
    const it = { cv, fs, grande, letras: [], prox: performance.now() + 200 + Math.random() * 1500 };
    cv._it = it;
    prepara(it);
    ro.observe(cv);
    io.observe(cv);
    return it;
  }
  const larga = (cv) => {
    if (!cv._it) return;
    io.unobserve(cv);
    ro.unobserve(cv);
    vivos.delete(cv._it);
    cv._it = null;
    cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
  };

  // foto grande no lugar do desenho: o tamanho acompanha a proporção da foto
  function encaixa() {
    if (palco.hidden || !pImg.naturalWidth) return;
    const b = palco.getBoundingClientRect(),
      h = b.height - pLeg.offsetHeight - 8,
      k = Math.min(b.width / pImg.naturalWidth, h / pImg.naturalHeight);
    pq.style.width = Math.floor(pImg.naturalWidth * k) + 'px';
    pq.style.height = Math.floor(pImg.naturalHeight * k) + 'px';
  }
  new ResizeObserver(encaixa).observe(palco);
  pImg.addEventListener('load', encaixa);
  function mostra(k) {
    const fotos = atual.fotos;
    if (k < 0 || k === aberta) return volta();
    aberta = k;
    const [src, leg] = fotos[k];
    if (pImg.getAttribute('src') !== src) {
      pq.style.width = pq.style.height = '0px';
      pImg.src = src;
    }
    pImg.alt = tr(leg);
    pLeg.textContent = `${k + 1}/${fotos.length}  ${tr(leg)}`;
    const nova = palco.hidden;
    palco.hidden = false;
    art.classList.add('vendo');
    window.fotoNoLugar = true;
    marca();
    encaixa();
    if (!pCv._it) registra(pCv, 13, true);
    else pCv._it.letras = [];
    if (!calm)
      pq.animate(
        { clipPath: ['inset(0 100% 0 0)', 'inset(0)'], opacity: [nova ? 0 : 0.4, 1] },
        { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
  }
  function volta() {
    const foco = palco.contains(document.activeElement);
    aberta = -1;
    palco.hidden = true;
    art.classList.remove('vendo');
    window.fotoNoLugar = false;
    larga(pCv);
    marca();
    if (foco) fila.querySelector('button')?.focus();
  }
  function marca() {
    fila.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === aberta));
  }

  // fila de fotos do projeto atual
  window.galeria = (p) => {
    const fotos = p.fotos || [],
      novo = atual !== p;
    atual = p;
    art.classList.toggle('comfotos', fotos.length > 0);
    box.hidden = !fotos.length;
    box.querySelector('.fh').innerHTML = `${tr(UI.fotos)} <b>${fotos.length}</b>`;
    pVolta.setAttribute('aria-label', tr(UI.volta));
    pVolta.title = tr(UI.volta);
    if (!novo) {
      fila.querySelectorAll('button').forEach((b, k) => {
        b.setAttribute('aria-label', `${tr(UI.foto)}: ${tr(fotos[k][1])}`);
        b.querySelector('img').alt = tr(fotos[k][1]);
      });
      if (aberta >= 0) {
        pImg.alt = tr(fotos[aberta][1]);
        pLeg.textContent = `${aberta + 1}/${fotos.length}  ${tr(fotos[aberta][1])}`;
        encaixa();
      }
      return;
    }
    if (aberta >= 0) volta();
    fila.querySelectorAll('canvas').forEach(larga);
    fila.innerHTML = fotos
      .map(
        ([src, leg], k) =>
          `<button type="button" data-f="${k}" aria-pressed="false" aria-label="${tr(UI.foto)}: ${tr(leg)}"><img src="${src}" alt="${tr(leg)}" loading="lazy" decoding="async"><canvas aria-hidden="true"></canvas></button>`,
      )
      .join('');
    fila.scrollLeft = 0;
    fila.querySelectorAll('button').forEach((b, k) => {
      registra(b.querySelector('canvas'), 8, false);
      if (!calm)
        b.animate(
          { clipPath: ['inset(0 100% 0 0)', 'inset(0)'], opacity: [0, 1] },
          { duration: 420, delay: 120 + k * 80, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
        );
    });
  };
  fila.onclick = (e) => {
    const b = e.target.closest('[data-f]');
    if (b) mostra(+b.dataset.f);
  };
  pVolta.onclick = volta;
  art.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aberta >= 0) {
      e.preventDefault();
      volta();
    }
  });

  galeria(PROJECTS[cur]);
}
