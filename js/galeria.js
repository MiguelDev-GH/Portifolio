// ---------- fotos dos projetos: fila embaixo do desenho ASCII, com pulsos de ASCII passando pelas fotos ----------
{
  const RAMPA = ' .,:;-~=+*ioxcXO%#&@',
    N = RAMPA.length - 1,
    box = $('#fotos'),
    fila = box.querySelector('.fila'),
    art = $('#art'),
    dlg = $('#vfoto'),
    vivos = new Set();
  let cor = {},
    loopOn = false,
    ultimo = 0,
    atual = null,
    aberta = 0;
  const pegaCor = () => {
    const s = getComputedStyle(document.documentElement);
    cor = { bg: s.getPropertyValue('--bg').trim(), ink: s.getPropertyValue('--ink').trim(), claro: document.documentElement.dataset.mode === 'light' };
  };
  pegaCor();
  addEventListener('mode', () => requestAnimationFrame(pegaCor));

  // prepara uma foto: mede a tela por cima dela e lê o brilho de cada célula de letra
  function prepara(it) {
    const { img, cv } = it,
      b = cv.getBoundingClientRect();
    if (!b.width || !img.naturalWidth) return (it.ok = false);
    const d = Math.min(devicePixelRatio || 1, 2),
      x = cv.getContext('2d');
    cv.width = b.width * d;
    cv.height = b.height * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.font = `500 ${it.fs}px "IBM Plex Mono",monospace`;
    x.textBaseline = 'top';
    it.cw = x.measureText('M').width;
    it.ch = it.fs * 1.12;
    it.cols = Math.ceil(b.width / it.cw);
    it.rws = Math.ceil(b.height / it.ch);
    it.W = b.width;
    it.H = b.height;
    const o = document.createElement('canvas'),
      c = o.getContext('2d', { willReadFrequently: true });
    o.width = it.cols;
    o.height = it.rws;
    c.drawImage(img, 0, 0, it.cols, it.rws);
    const px = c.getImageData(0, 0, it.cols, it.rws).data;
    it.lum = new Float32Array(it.cols * it.rws);
    for (let k = 0; k < it.lum.length; k++)
      it.lum[k] = (px[k * 4] * 0.299 + px[k * 4 + 1] * 0.587 + px[k * 4 + 2] * 0.114) / 255;
    it.x = x;
    return (it.ok = true);
  }
  const hash = (a, b, s) => {
    const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  // um pulso: um círculo da foto vira letras, cresce e some
  function pulsa(it, now) {
    const R = Math.min(it.W, it.H) * (it.grande ? 0.14 : 0.3) * (0.7 + Math.random() * 0.5),
      m = R * 0.6;
    it.pulsos.push({
      x: m + Math.random() * Math.max(1, it.W - 2 * m),
      y: m + Math.random() * Math.max(1, it.H - 2 * m),
      R,
      t0: now,
      dur: 900 + Math.random() * 500,
    });
    it.prox = now + (it.grande ? 500 : 1200) + Math.random() * (it.grande ? 900 : 2600);
  }
  function quadro(it, now) {
    const { x, cw, ch, cols, rws, lum } = it;
    x.clearRect(0, 0, it.W, it.H);
    if (now > it.prox) pulsa(it, now);
    it.pulsos = it.pulsos.filter((p) => now - p.t0 < p.dur);
    if (!it.pulsos.length) return;
    const tick = Math.floor(now / 80);
    for (const p of it.pulsos) {
      const k = (now - p.t0) / p.dur,
        r = p.R * (0.3 + 0.7 * (1 - (1 - k) ** 3)),
        f = Math.sin(Math.PI * k),
        i0 = Math.max(0, Math.floor((p.x - r) / cw)),
        i1 = Math.min(cols - 1, Math.ceil((p.x + r) / cw)),
        j0 = Math.max(0, Math.floor((p.y - r) / ch)),
        j1 = Math.min(rws - 1, Math.ceil((p.y + r) / ch));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const cx = i * cw + cw / 2,
            cy = j * ch + ch / 2,
            dd = Math.hypot(cx - p.x, cy - p.y) / r;
          if (dd >= 1) continue;
          const a = f * (1 - dd) ** 0.5;
          let v = lum[j * cols + i];
          if (cor.claro) v = 1 - v;
          // a borda do pulso pisca um pouco, como a abertura dos desenhos
          if (dd > 0.7 && hash(i, j, tick) > 0.6) v = hash(j, i, tick);
          const q = RAMPA[Math.max(1, Math.round(v * N))];
          x.globalAlpha = a * 0.88;
          x.fillStyle = cor.bg;
          x.fillRect(i * cw, j * ch, cw + 0.5, ch + 0.5);
          x.globalAlpha = a * (0.45 + 0.55 * v);
          x.fillStyle = cor.ink;
          x.fillText(q, i * cw, j * ch);
        }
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
  function registra(img, cv, fs, grande) {
    const it = { img, cv, fs, grande, pulsos: [], prox: performance.now() + 300 + Math.random() * 1500 };
    cv._it = it;
    const pronto = () => prepara(it);
    img.complete && img.naturalWidth ? pronto() : img.addEventListener('load', pronto, { once: true });
    ro.observe(cv);
    io.observe(cv);
    return it;
  }
  const solta = (cv) => {
    if (!cv._it) return;
    io.unobserve(cv);
    ro.unobserve(cv);
    vivos.delete(cv._it);
    cv._it = null;
  };

  // fila de fotos do projeto atual
  window.galeria = (p) => {
    const fotos = p.fotos || [],
      novo = atual !== p;
    atual = p;
    art.classList.toggle('comfotos', fotos.length > 0);
    box.hidden = !fotos.length;
    box.querySelector('.fh').innerHTML = `${tr(UI.fotos)} <b>${fotos.length}</b>`;
    if (!novo) {
      fila.querySelectorAll('button').forEach((b, k) => {
        b.setAttribute('aria-label', `${tr(UI.foto)}: ${tr(fotos[k][1])}`);
        b.querySelector('img').alt = tr(fotos[k][1]);
      });
      return;
    }
    fila.querySelectorAll('canvas').forEach(solta);
    fila.innerHTML = fotos
      .map(
        ([src, leg], k) =>
          `<button type="button" data-f="${k}" aria-label="${tr(UI.foto)}: ${tr(leg)}"><img src="${src}" alt="${tr(leg)}" loading="lazy" decoding="async"><canvas aria-hidden="true"></canvas></button>`,
      )
      .join('');
    fila.scrollLeft = 0;
    fila.querySelectorAll('button').forEach((b, k) => {
      registra(b.querySelector('img'), b.querySelector('canvas'), 5.2, false);
      if (!calm)
        b.animate(
          { clipPath: ['inset(0 100% 0 0)', 'inset(0)'], opacity: [0, 1] },
          { duration: 420, delay: 120 + k * 80, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
        );
    });
  };
  fila.onclick = (e) => {
    const b = e.target.closest('[data-f]');
    if (b) abre(+b.dataset.f);
  };

  // foto aberta em tamanho maior, também com pulsos
  const dImg = dlg.querySelector('img'),
    dCv = dlg.querySelector('canvas'),
    dLeg = dlg.querySelector('figcaption');
  function abre(k) {
    const fotos = atual.fotos;
    aberta = (k + fotos.length) % fotos.length;
    const [src, leg] = fotos[aberta];
    solta(dCv);
    dCv.getContext('2d').clearRect(0, 0, dCv.width, dCv.height);
    dImg.src = src;
    dImg.alt = tr(leg);
    dLeg.textContent = `${aberta + 1}/${fotos.length}  ${tr(leg)}`;
    dlg.classList.toggle('um', fotos.length < 2);
    dlg.querySelector('.fx').setAttribute('aria-label', tr(UI.close));
    dlg.querySelector('.ir[data-v="-1"]').setAttribute('aria-label', tr(UI.fotoAnt));
    dlg.querySelector('.ir[data-v="1"]').setAttribute('aria-label', tr(UI.fotoProx));
    if (!dlg.open) dlg.showModal();
    registra(dImg, dCv, 9, true);
  }
  dlg.onclick = (e) => {
    const b = e.target.closest('[data-v]');
    if (b) return +b.dataset.v ? abre(aberta + +b.dataset.v) : dlg.close();
    if (e.target === dlg) dlg.close();
  };
  dlg.onkeydown = (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && atual.fotos.length > 1) {
      e.preventDefault();
      abre(aberta + d);
    }
  };
  dlg.onclose = () => solta(dCv);

  galeria(PROJECTS[cur]);
}
