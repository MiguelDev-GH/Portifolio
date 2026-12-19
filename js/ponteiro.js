// ---------- ponteiro: uma fita só de linhas segue o mouse e some em 3 s; cada clique a acende de novo e solta um pulso fino ----------
// Ajustes rápidos: tamanho e largura da fita, força das linhas (0 a 1), duração e alcance do pulso.
const FITA = {
  pontos: 24,
  largura: 17,
  forca: 1,
  some: 3000,
  opacidadePulso: 0.36,
  pulso: 3000,
  alcance: 0.4,
};
if (!calm) {
  const cv = $('#tracos'),
    x = cv.getContext('2d'),
    N = FITA.pontos,
    c = Array.from({ length: N }, () => ({ x: 0, y: 0 })),
    aneis = [];
  let W,
    H,
    D,
    mx = 0,
    my = 0,
    viu = false,
    anda = false,
    ult = 0,
    giro = 0,
    resto = 0,
    desce,
    aceso = 0;
  const brilho = (n) => (aceso ? Math.max(0, 1 - (n - aceso) / FITA.some) : 0),
    junta = () =>
      c.forEach((p) => {
        p.x = mx;
        p.y = my;
      });
  const mede = () => {
    D = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * D;
    cv.height = H * D;
  };
  mede();
  addEventListener('resize', mede);
  const tinta = (a) => `rgba(255,255,255,${a})`,
    liga = () => {
      if (!anda) {
        anda = true;
        cv.style.display = 'block';
        ult = performance.now();
        requestAnimationFrame(roda);
      }
    };
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || $('#veil')) return;
      mx = e.clientX;
      my = e.clientY;
      if (!viu) {
        viu = true;
        junta();
      }
      if (!aceso) aceso = performance.now();
      if (brilho(performance.now()) > 0) liga();
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => (viu = false));
  addEventListener(
    'pointerdown',
    (e) => {
      desce =
        e.button === 0 && !$('#veil') && !$('#eyes') ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    },
    { passive: true },
  );
  addEventListener(
    'pointerup',
    (e) => {
      if (!desce || Math.hypot(e.clientX - desce.x, e.clientY - desce.y) > 10 || e.timeStamp - desce.t > 600)
        return;
      aneis.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (aneis.length > 5) aneis.shift();
      if (e.pointerType === 'mouse') {
        mx = e.clientX;
        my = e.clientY;
        if (brilho(performance.now()) <= 0) junta();
        aceso = performance.now();
      }
      liga();
    },
    { passive: true },
  ); // arrastar ou rolar com o dedo não conta como clique
  function passo() {
    giro += 0.05;
    let px = mx,
      py = my;
    c.forEach((p, i) => {
      const k = i ? 0.56 : 0.65;
      p.x += (px - p.x) * k;
      p.y += (py - p.y) * k;
      px = p.x;
      py = p.y;
    });
  }
  function roda(n) {
    resto = Math.min(0.1, resto + (n - ult) / 1000);
    ult = n;
    while (resto >= 1 / 60) {
      passo();
      resto -= 1 / 60;
    }
    x.setTransform(D, 0, 0, D, 0, 0);
    x.clearRect(0, 0, W, H);
    x.lineWidth = 1;
    x.lineCap = 'round';
    const luz = brilho(n);
    let comp = 0;
    for (let i = 1; i < N; i++) comp += Math.hypot(c[i].x - c[i - 1].x, c[i].y - c[i - 1].y);
    if (viu && luz > 0 && comp > 1.5) {
      const f = Math.min(1, comp / 150),
        L = [[], [], [], []];
      for (let i = 0; i < N; i++) {
        const a = c[Math.max(0, i - 1)],
          b = c[Math.min(N - 1, i + 1)],
          d = Math.hypot(a.x - b.x, a.y - b.y) || 1,
          k = i / (N - 1),
          w = FITA.largura * f * Math.sin(Math.PI * Math.pow(k, 0.6)),
          nx = -(a.y - b.y) / d,
          ny = (a.x - b.x) / d;
        for (let s = 0; s < 4; s++) {
          const o = Math.cos(giro + k * 4.2 + (s * Math.PI) / 2) * w;
          L[s].push([c[i].x + nx * o, c[i].y + ny * o]);
        }
      } // quatro fios girando em volta do caminho dão a volta da fita
      for (let i = 1; i < N; i++) {
        const al = luz * FITA.forca * Math.min(1, comp / 60) * Math.pow(1 - i / N, 1.1);
        x.strokeStyle = tinta(al);
        x.beginPath();
        for (const s of L) {
          x.moveTo(...s[i - 1]);
          x.lineTo(...s[i]);
        }
        x.stroke();
        if (i % 2 === 0) {
          x.strokeStyle = tinta(al * 0.6);
          x.beginPath();
          x.moveTo(...L[0][i]);
          for (const s of [1, 2, 3, 0]) x.lineTo(...L[s][i]);
          x.stroke();
        }
      }
    }
    for (let i = aneis.length - 1; i >= 0; i--) {
      const a = aneis[i],
        k = (n - a.t) / FITA.pulso;
      if (k >= 1) {
        aneis.splice(i, 1);
        continue;
      }
      if (k < 0) continue;
      const e = 1 - Math.pow(1 - k, 2.4);
      x.strokeStyle = tinta(FITA.opacidadePulso * (1 - k));
      x.beginPath();
      x.arc(a.x, a.y, e * Math.max(W, H) * FITA.alcance, 0, 7);
      x.stroke();
    }
    if (aneis.length || (viu && luz > 0 && comp > 0.4)) requestAnimationFrame(roda);
    else {
      anda = false;
      cv.style.display = '';
    }
  }
}
