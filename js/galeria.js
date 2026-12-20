// ---------- fotos dos projetos: fila embaixo do desenho ASCII ----------
// Clicar numa foto coloca ela no lugar do desenho; clicar de novo amplia no meio da tela.
// Por cima das fotos, letras soltas (as mesmas da chuva do terminal) aparecem em pontos aleatórios,
// trocam de símbolo algumas vezes e somem, pintadas com a cor da foto embaixo delas.
{
  const S = '{}<>/[]();#*+=!?01&%$',
    REALCE = 0.5, // quanto a letra clareia (ou escurece) em relação à cor da foto, para aparecer
    EASE = 'cubic-bezier(.2,.8,.2,1)',
    box = $('#fotos'),
    fila = box.querySelector('.fila'),
    art = $('#art'),
    palco = $('#fotoG'),
    pq = palco.querySelector('.q'),
    pImg = pq.querySelector('img'),
    pCv = pq.querySelector('canvas'),
    pLeg = palco.querySelector('figcaption'),
    zoom = $('#fotoZ'),
    zFig = zoom.querySelector('figure'),
    zVoo = zoom.querySelector('.voo'),
    zq = zoom.querySelector('.q'),
    zImg = zq.querySelector('img'),
    zCv = zq.querySelector('canvas'),
    zLeg = zoom.querySelector('figcaption'),
    vivos = new Set();
  let loopOn = false,
    ultimo = 0,
    atual = null,
    aberta = -1,
    ampla = false,
    ocupado = false;

  // ---- letras por cima das fotos
  function prepara(it) {
    const W = it.cv.offsetWidth,
      H = it.cv.offsetHeight,
      img = it.img;
    if (!W || !H) return (it.ok = false);
    const d = Math.min(devicePixelRatio || 1, 2),
      x = it.cv.getContext('2d');
    it.cv.width = W * d;
    it.cv.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.font = `500 ${it.fs}px "IBM Plex Mono",monospace`;
    x.textBaseline = 'middle';
    x.textAlign = 'center';
    it.cw = Math.ceil(x.measureText('M').width + 2);
    it.ch = Math.ceil(it.fs * 1.25);
    it.cols = Math.floor(W / it.cw);
    it.rws = Math.floor(H / it.ch);
    it.ox = (W - it.cols * it.cw) / 2;
    it.oy = (H - it.rws * it.ch) / 2;
    it.W = W;
    it.H = H;
    it.x = x;
    it.letras = [];
    it.rgb = null;
    if (it.cols > 0 && it.rws > 0 && img.complete && img.naturalWidth) {
      // a cor média da foto em cada célula da grade
      const o = document.createElement('canvas'),
        c = o.getContext('2d', { willReadFrequently: true }),
        nw = img.naturalWidth,
        nh = img.naturalHeight;
      o.width = it.cols;
      o.height = it.rws;
      c.drawImage(img, (it.ox / W) * nw, (it.oy / H) * nh, ((it.cols * it.cw) / W) * nw, ((it.rws * it.ch) / H) * nh, 0, 0, it.cols, it.rws);
      it.rgb = c.getImageData(0, 0, it.cols, it.rws).data;
    }
    return (it.ok = !!it.rgb);
  }
  const hash = (a, b, s) => {
    const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function tinta(it, i, j) {
    const k = (j * it.cols + i) * 4,
      [r, g, b] = [it.rgb[k], it.rgb[k + 1], it.rgb[k + 2]],
      f = (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.55 ? (c) => c + (255 - c) * REALCE : (c) => c * (1 - REALCE);
    return `rgb(${f(r) | 0},${f(g) | 0},${f(b) | 0})`;
  }
  // às vezes uma letra, às vezes um punhado, cada uma no seu tempo
  function solta(it, now) {
    const r = Math.random(),
      n = r < 0.55 ? 1 : r < 0.8 ? 2 + Math.floor(Math.random() * 2) : r < 0.95 ? 3 + Math.floor(Math.random() * 3) : 6 + Math.floor(Math.random() * (it.grande ? 7 : 3));
    for (let k = 0; k < n; k++) {
      const i = Math.floor(Math.random() * it.cols),
        j = Math.floor(Math.random() * it.rws);
      it.letras.push({
        i,
        j,
        cor: tinta(it, i, j),
        t0: now + (k ? Math.random() * 450 : 0),
        vida: 450 + Math.random() * 1100,
        passo: 60 + Math.random() * 70,
        s: Math.random() * 99,
      });
    }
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
      x.globalAlpha = Math.min(1, age / 70) * Math.min(1, (l.vida - age) / 140);
      x.fillStyle = l.cor;
      x.fillText(S[Math.floor(hash(l.i, l.j, l.s + Math.floor(age / l.passo)) * S.length)], ox + l.i * cw + cw / 2, oy + l.j * ch + ch / 2 + 0.5);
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
    const it = { img, cv, fs, grande, letras: [], prox: performance.now() + 200 + Math.random() * 1500 };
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
  for (const [img, cv] of [
    [pImg, pCv],
    [zImg, zCv],
  ])
    img.addEventListener('load', () => cv._it && prepara(cv._it));

  // ---- foto em 3D seguindo o mouse, com atraso suave
  const giros = new Set(),
    giro = (el, max) => ({ el, max, x: 0, y: 0, tx: 0, ty: 0 });
  const gP = giro(pq, 10),
    gZ = giro(zq, 7);
  let giroOn = false;
  function aplica(g) {
    g.el.style.transform = g.x || g.y ? `perspective(1100px) rotateX(${(-g.y * g.max).toFixed(3)}deg) rotateY(${(g.x * g.max).toFixed(3)}deg)` : '';
    g.el.style.setProperty('--gx', g.x.toFixed(3));
    g.el.style.setProperty('--gy', g.y.toFixed(3));
  }
  function gira() {
    giros.forEach((g) => {
      g.x += (g.tx - g.x) * 0.075;
      g.y += (g.ty - g.y) * 0.075;
      if (Math.abs(g.tx - g.x) + Math.abs(g.ty - g.y) < 0.002) {
        g.x = g.tx;
        g.y = g.ty;
        giros.delete(g);
      }
      aplica(g);
    });
    giroOn = giros.size > 0;
    if (giroOn) requestAnimationFrame(gira);
  }
  function mira(g, X, Y, alcance = 1) {
    if (calm) return;
    const r = g.el.getBoundingClientRect(),
      lim = (v) => Math.max(-1, Math.min(1, v));
    g.tx = lim((X - r.left - r.width / 2) / ((r.width / 2) * alcance));
    g.ty = lim((Y - r.top - r.height / 2) / ((r.height / 2) * alcance));
    giros.add(g);
    if (!giroOn) {
      giroOn = true;
      requestAnimationFrame(gira);
    }
  }
  const zera = (g) => {
    giros.delete(g);
    g.x = g.y = g.tx = g.ty = 0;
    aplica(g);
  };
  palco.addEventListener('pointermove', (e) => e.pointerType !== 'touch' && mira(gP, e.clientX, e.clientY, 1.3));
  palco.addEventListener('pointerleave', () => {
    if (calm) return;
    gP.tx = gP.ty = 0;
    giros.add(gP);
    if (!giroOn) {
      giroOn = true;
      requestAnimationFrame(gira);
    }
  });
  zoom.addEventListener('pointermove', (e) => e.pointerType !== 'touch' && !ocupado && mira(gZ, e.clientX, e.clientY, 1.8));

  // ---- foto no lugar do desenho
  function encaixa() {
    if (palco.hidden || !pImg.naturalWidth) return;
    const W = palco.clientWidth,
      h = palco.clientHeight - pLeg.offsetHeight - 8,
      k = Math.min((W - 84) / pImg.naturalWidth, h / pImg.naturalHeight);
    pq.style.width = Math.floor(pImg.naturalWidth * k) + 'px';
    pq.style.height = Math.floor(pImg.naturalHeight * k) + 'px';
  }
  new ResizeObserver(encaixa).observe(palco);
  pImg.addEventListener('load', encaixa);
  function pinta(img, leg, k) {
    const [src, t] = atual.fotos[k];
    if (img.getAttribute('src') !== src) img.src = src;
    img.alt = tr(t);
    leg.textContent = `${k + 1}/${atual.fotos.length}  ${tr(t)}`;
  }
  function mostra(k, dir = 0) {
    const n = atual.fotos.length;
    aberta = (k + n) % n;
    const nova = palco.hidden;
    palco.hidden = false;
    palco.classList.toggle('um', n < 2);
    art.classList.add('vendo');
    window.fotoNoLugar = true;
    pinta(pImg, pLeg, aberta);
    marca();
    encaixa();
    if (!pCv._it && !ampla) registra(pImg, pCv, 13, true);
    if (!calm && !ampla)
      pq.animate(
        nova
          ? { clipPath: ['inset(0 100% 0 0)', 'inset(0)'], opacity: [0, 1] }
          : { translate: [`${dir * 28}px 0`, '0 0'], opacity: [dir ? 0 : 0.4, 1] },
        { duration: 420, easing: EASE },
      );
  }
  function volta() {
    if (ampla) return;
    const foco = palco.contains(document.activeElement);
    aberta = -1;
    palco.hidden = true;
    art.classList.remove('vendo');
    window.fotoNoLugar = false;
    larga(pCv);
    zera(gP);
    marca();
    if (foco) fila.querySelector('button')?.focus();
  }
  function marca() {
    fila.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === aberta));
    const sel = fila.children[aberta];
    if (sel) {
      const l = sel.offsetLeft - fila.offsetLeft,
        fora = l < fila.scrollLeft || l + sel.offsetWidth > fila.scrollLeft + fila.clientWidth;
      if (fora) fila.scrollTo({ left: l - fila.clientWidth / 2 + sel.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    }
  }

  // ---- foto ampliada no meio da tela
  function posiciona() {
    const nw = zImg.naturalWidth || 4,
      nh = zImg.naturalHeight || 3,
      leg = 40,
      lado = innerWidth > 700 ? 150 : 24,
      k = Math.min(Math.min(innerWidth - lado * 2, 1400) / nw, (innerHeight * 0.84 - leg) / nh),
      w = Math.round(nw * k),
      h = Math.round(nh * k);
    Object.assign(zFig.style, {
      width: w + 'px',
      height: h + 'px',
      left: Math.round((innerWidth - w) / 2) + 'px',
      top: Math.round((innerHeight - h - leg) / 2) + 'px',
    });
  }
  addEventListener('resize', () => ampla && posiciona());
  function voa(r, entra) {
    if (calm) return Promise.resolve();
    const f = zFig.getBoundingClientRect(),
      t = `translate(${r.left - f.left}px,${r.top - f.top}px) scale(${r.width / f.width},${r.height / f.height})`;
    return zVoo.animate({ transform: entra ? [t, 'none'] : ['none', t] }, { duration: 560, easing: EASE, fill: 'forwards' }).finished;
  }
  async function amplia() {
    if (ampla || ocupado || aberta < 0) return;
    ocupado = ampla = true;
    pinta(zImg, zLeg, aberta);
    zoom.classList.toggle('um', atual.fotos.length < 2);
    zoom.querySelector('.fx').setAttribute('aria-label', tr(UI.close));
    zoom.querySelectorAll('.ir').forEach((b) => b.setAttribute('aria-label', tr(b.dataset.v < 0 ? UI.fotoAnt : UI.fotoProx)));
    await zImg.decode().catch(() => {});
    zera(gP);
    const de = pq.getBoundingClientRect();
    zoom.showModal();
    posiciona();
    pq.style.visibility = 'hidden';
    larga(pCv);
    if (!zCv._it) registra(zImg, zCv, 15, true);
    requestAnimationFrame(() => zoom.classList.add('on'));
    await voa(de, 1);
    zVoo.getAnimations().forEach((a) => a.cancel());
    ocupado = false;
  }
  async function fecha() {
    if (!ampla || ocupado) return;
    ocupado = true;
    zera(gZ);
    zoom.classList.remove('on');
    larga(zCv);
    await voa(pq.getBoundingClientRect(), 0);
    zoom.close();
    zVoo.getAnimations().forEach((a) => a.cancel());
    pq.style.visibility = '';
    ampla = ocupado = false;
    registra(pImg, pCv, 13, true);
    pq.focus({ preventScroll: true });
  }
  async function anda(d) {
    if (aberta < 0 || atual.fotos.length < 2 || ocupado) return;
    mostra(aberta + d, d);
    if (!ampla) return;
    pinta(zImg, zLeg, aberta);
    await zImg.decode().catch(() => {});
    posiciona();
    if (!calm) zq.animate({ translate: [`${d * 44}px 0`, '0 0'], opacity: [0, 1] }, { duration: 420, easing: EASE });
  }

  // ---- fila de fotos do projeto atual
  window.galeria = (p) => {
    const fotos = p.fotos || [],
      novo = atual !== p;
    atual = p;
    art.classList.toggle('comfotos', fotos.length > 0);
    box.hidden = !fotos.length;
    box.querySelector('.fh').innerHTML = `${tr(UI.fotos)} <b>${fotos.length}</b>`;
    palco.querySelector('.volta').setAttribute('aria-label', tr(UI.volta));
    palco.querySelector('.volta').title = tr(UI.volta);
    palco.querySelectorAll('.ir').forEach((b) => b.setAttribute('aria-label', tr(b.dataset.v < 0 ? UI.fotoAnt : UI.fotoProx)));
    pq.setAttribute('aria-label', tr(UI.amplia));
    if (!novo) {
      fila.querySelectorAll('button').forEach((b, k) => {
        b.setAttribute('aria-label', `${tr(UI.foto)}: ${tr(fotos[k][1])}`);
        b.querySelector('img').alt = tr(fotos[k][1]);
      });
      if (aberta >= 0) {
        pinta(pImg, pLeg, aberta);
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
      const img = b.querySelector('img'),
        it = registra(img, b.querySelector('canvas'), 8, false);
      img.addEventListener('load', () => prepara(it), { once: true });
      if (!calm)
        b.animate(
          { clipPath: ['inset(0 100% 0 0)', 'inset(0)'], opacity: [0, 1] },
          { duration: 420, delay: 120 + k * 80, easing: EASE, fill: 'backwards' },
        );
    });
  };
  fila.onclick = (e) => {
    const b = e.target.closest('[data-f]');
    if (b) +b.dataset.f === aberta ? volta() : mostra(+b.dataset.f);
  };
  palco.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b === pq) amplia();
    else if (b.classList.contains('volta')) volta();
    else anda(+b.dataset.v);
  };
  art.addEventListener('keydown', (e) => {
    if (aberta < 0 || ampla) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      volta();
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (palco.contains(e.target) || fila.contains(e.target))) {
      e.preventDefault();
      anda(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  zoom.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) return b.dataset.v ? anda(+b.dataset.v) : fecha();
    if (!zq.contains(e.target)) fecha();
  };
  zoom.addEventListener('cancel', (e) => {
    e.preventDefault();
    fecha();
  });
  zoom.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) {
      e.preventDefault();
      anda(d);
    }
  });

  galeria(PROJECTS[cur]);
}
