// ---------- desenho ASCII de cada projeto: formas simples convertidas em letras ----------
window.fazAscii = (cv, qual) => {
  const x = cv.getContext('2d'),
    o = document.createElement('canvas'),
    c = o.getContext('2d', { willReadFrequently: true }),
    TAU = Math.PI * 2;
  const RAMPA = ' .,:;-~=+*ioxcXO%#&@';
  const g = (v, f = 'fillStyle') => (c[f] = `rgb(${v * 255},${v * 255},${v * 255})`);
  const box = (X, Y, W, H, v) => {
      g(v);
      c.fillRect(X, Y, W, H);
    },
    disc = (X, Y, r, v) => {
      g(v);
      c.beginPath();
      c.arc(X, Y, r, 0, TAU);
      c.fill();
    },
    ring = (X, Y, r, w, v, a = 0, b = TAU) => {
      g(v, 'strokeStyle');
      c.lineWidth = w;
      c.beginPath();
      c.arc(X, Y, r, a, b);
      c.stroke();
    },
    path = (p, w, v) => {
      g(v, 'strokeStyle');
      c.lineWidth = w;
      c.lineJoin = c.lineCap = 'round';
      c.beginPath();
      p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b));
      c.stroke();
    };
  // cada desenho ocupa uma área de 200 x 200, com centro em 100,100; t é o tempo em segundos
  const ART = {
    omni(t) {
      for (const r of [88, 60, 32]) ring(100, 100, r, 5, 0.42);
      const a = t * 1.3;
      for (let i = 0; i < 26; i++) {
        g(0.95 * (1 - i / 26));
        c.beginPath();
        c.moveTo(100, 100);
        c.arc(100, 100, 88, a - i * 0.05 - 0.06, a - i * 0.05);
        c.fill();
      }
      [
        [58, 66, 0.9],
        [142, 78, 2.6],
        [120, 146, 4.1],
        [62, 132, 5.2],
      ].forEach(([X, Y, f]) => {
        const k = (((a - Math.atan2(Y - 100, X - 100)) % TAU) + TAU) % TAU;
        disc(X, Y, 8, Math.max(0.15, 1 - k / 4));
      });
      disc(100, 100, 7, 1);
    },
    bentester(t) {
      ring(100, 78, 36, 15, 0.75, Math.PI, TAU);
      box(57, 76, 15, 24, 0.75);
      box(128, 76, 15, 24, 0.75);
      box(40, 96, 120, 84, 0.62);
      const y = 100 + (Math.sin(t * 1.7) * 0.5 + 0.5) * 72;
      box(40, y, 120, 9, 1);
      disc(100, 130, 13, 0.05);
      box(94, 132, 12, 28, 0.05);
    },
    'pc-overview'(t) {
      box(18, 18, 164, 164, 0.3);
      disc(100, 100, 76, 0.05);
      ring(100, 100, 76, 6, 0.8);
      for (let i = 0; i < 7; i++) {
        c.save();
        c.translate(100, 100);
        c.rotate(t * 2.2 + (i / 7) * TAU);
        g(0.62 + 0.3 * (i % 2));
        c.beginPath();
        c.moveTo(10, -8);
        c.quadraticCurveTo(40, -34, 66, -18);
        c.quadraticCurveTo(58, 8, 14, 10);
        c.fill();
        c.restore();
      }
      disc(100, 100, 18, 1);
      for (const [a, b] of [
        [28, 28],
        [172, 28],
        [28, 172],
        [172, 172],
      ])
        disc(a, b, 6, 0.9);
    },
    'prompt-it'(t) {
      path(
        [
          [34, 48],
          [88, 100],
          [34, 152],
        ],
        22,
        0.95,
      );
      if (t % 1.1 < 0.65) box(104, 142, 66, 20, 1);
    },
    noxgui(t) {
      box(14, 26, 172, 148, 0.28);
      box(14, 26, 172, 22, 0.85);
      for (let i = 0; i < 3; i++) disc(28 + i * 16, 37, 5, 0.05);
      const k = Math.sin(t * 1.1) * 10;
      box(26, 60, 42 + k * 0.6, 102, 0.6);
      box(80 + k, 60, 94 - k, 46, 1);
      box(80 + k, 118, 42, 44, 0.5);
      box(134 + k * 0.4, 118, 40 - k * 0.4, 44, 0.75);
    },
    webfvm(t) {
      // janela do navegador com um desktop Linux dentro
      box(10, 22, 180, 156, 0.85);
      box(16, 44, 168, 128, 0.18);
      for (let i = 0; i < 3; i++) disc(24 + i * 13, 33, 4, 0.1);
      box(64, 29, 110, 8, 0.45);
      box(16, 160, 168, 12, 0.6);
      const k = Math.sin(t * 0.9) * 8;
      box(32 + k, 58, 70, 48, 0.75);
      box(32 + k, 58, 70, 9, 1);
      box(96 - k, 92, 74, 54, 0.5);
      box(96 - k, 92, 74, 9, 0.9);
      if (Math.floor(t * 2) % 2) box(108 - k, 112, 4, 14, 1);
    },
    weblang(t) {
      // </> e um cursor piscando
      path([[70, 58], [28, 100], [70, 142]], 16, 0.95);
      path([[130, 58], [172, 100], [130, 142]], 16, 0.95);
      path([[112, 44], [88, 156]], 14, 0.6);
      if (Math.floor(t * 1.8) % 2) box(94, 168, 12, 6, 1);
    },
    kreatorjs(t) {
      // paleta de componentes e um bloco sendo arrastado para a tela
      box(14, 20, 46, 160, 0.3);
      for (let i = 0; i < 4; i++) box(22, 30 + i * 36, 30, 26, 0.65);
      box(70, 20, 116, 160, 0.16);
      box(80, 32, 96, 26, 0.5);
      box(80, 140, 60, 28, 0.5);
      const k = (Math.sin(t * 1.1) * 0.5 + 0.5),
        X = 22 + (96 - 22) * k,
        Y = 66 + (84 - 66) * k;
      box(X, Y, 30 + k * 50, 26 + k * 18, 1);
      path([[X + 20 + k * 40, Y + 18 + k * 14], [X + 30 + k * 40, Y + 36 + k * 14]], 5, 0.05);
    },
    'react-generator'(t) {
      // átomo girando: três órbitas em volta de um núcleo
      for (let i = 0; i < 3; i++) {
        g(0.8, 'strokeStyle');
        c.lineWidth = 6;
        c.beginPath();
        c.ellipse(100, 100, 84, 30, t * 0.5 + (i * Math.PI) / 3, 0, TAU);
        c.stroke();
        const a = t * 1.6 + i * 2.1,
          r = t * 0.5 + (i * Math.PI) / 3;
        disc(100 + Math.cos(a) * 84 * Math.cos(r) - Math.sin(a) * 30 * Math.sin(r), 100 + Math.cos(a) * 84 * Math.sin(r) + Math.sin(a) * 30 * Math.cos(r), 8, 1);
      }
      disc(100, 100, 16, 1);
    },
    'code-analyser'(t) {
      // árvore do código, com um pulso descendo pelos galhos
      const N = [
          [100, 30],
          [52, 92],
          [148, 92],
          [28, 160],
          [76, 160],
          [124, 160],
          [172, 160],
        ],
        E = [
          [0, 1],
          [0, 2],
          [1, 3],
          [1, 4],
          [2, 5],
          [2, 6],
        ];
      E.forEach(([a, b]) => path([N[a], N[b]], 5, 0.45));
      const k = (t * 0.7) % 1,
        nivel = (i) => (i ? (i < 3 ? 1 : 2) : 0);
      N.forEach(([X, Y], i) => disc(X, Y, 14, Math.abs(nivel(i) / 2 - k) < 0.2 ? 1 : 0.55));
    },
    vivid(t) {
      // conversa: um balão de cada lado e três pontinhos digitando
      box(16, 30, 112, 50, 0.55);
      path([[34, 80], [28, 96], [52, 80]], 6, 0.55);
      box(72, 102, 112, 50, 0.9);
      path([[166, 152], [172, 168], [148, 152]], 6, 0.9);
      for (let i = 0; i < 3; i++) disc(108 + i * 20, 127, 6, Math.floor(t * 3) % 3 === i ? 0.05 : 0.45);
      g(0.95);
      c.beginPath();
      const hx = 52, hy = 58;
      c.moveTo(hx, hy + 10);
      c.bezierCurveTo(hx - 22, hy - 4, hx - 8, hy - 22, hx, hy - 8);
      c.bezierCurveTo(hx + 8, hy - 22, hx + 22, hy - 4, hx, hy + 10);
      c.fill();
    },
    'exemplo-fotos'(t) {
      // câmera com o flash disparando de tempos em tempos
      const f = t % 2.6,
        fl = f < 0.35 ? 1 - f / 0.35 : 0;
      box(20, 62, 160, 104, 0.55);
      box(62, 46, 56, 20, 0.55);
      box(140, 52, 26, 12, 0.35 + 0.65 * fl);
      disc(100, 114, 40, 0.05);
      ring(100, 114, 40, 8, 0.9);
      disc(100, 114, 22, 0.3 + 0.5 * fl);
      disc(90, 104, 6, 1);
      if (fl) for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        path([[153 + Math.cos(a) * 14, 58 + Math.sin(a) * 14], [153 + Math.cos(a) * (18 + 26 * fl), 58 + Math.sin(a) * (18 + 26 * fl)]], 4, fl);
      }
    },
    robo(t) {
      const d = (t * 46) % 40,
        b = Math.sin(t * 9) * 0.6;
      for (let i = -2; i < 8; i++) box(i * 40 - d, 171, 25, 5, 0.75); // linha no chão
      box(24, 100 + b, 136, 7, 1);
      box(34, 109 + b, 116, 9, 0.3); // chassi
      for (const X of [46, 112]) box(X, 88 + b, 4, 12, 0.8);
      box(40, 80 + b, 84, 8, 0.55);
      for (let i = 0; i < 10; i++) box(43 + i * 8, 76 + b, 3.5, 4, 1);
      box(90, 70 + b, 24, 10, 1);
      box(94, 73 + b, 16, 4, 0.25);
      box(48, 72 + b, 14, 8, 0.8); // placa com pinos e chip
      path(
        [
          [56, 70 + b],
          [52, 52 + b],
          [76, 45 + b],
          [98, 52 + b],
          [102, 68 + b],
        ],
        2.2,
        0.75,
      );
      path(
        [
          [110, 78 + b],
          [124, 72 + b],
          [136, 80 + b],
        ],
        2,
        0.5,
      ); // fios
      box(138, 84 + b, 6, 16, 0.6);
      box(130, 60 + b, 36, 24, 0.32);
      for (const X of [139.5, 156.5]) {
        disc(X, 72 + b, 8, 1);
        disc(X, 72 + b, 4.5, 0.02);
        disc(X - 1.5, 70.5 + b, 1.5, 1);
      } // olhos
      box(154, 109 + b, 8, 20, 0.6);
      for (let i = 0; i < 3; i++) disc(152 + i * 6, 133 + b, 2.2, (t * 3 + i) % 3 < 1 ? 1 : 0.3); // sensores de linha
      path(
        [
          [160, 102 + b],
          [188, 96 + b],
          [188, 116 + b],
        ],
        3.5,
        0.85,
      );
      box(180, 116 + b, 16, 6, 1);
      const y = 127 + Math.sin(t * 1.5) * 1.5;
      box(178, y, 20, 20, 0.9);
      box(181, y + 3, 14, 14, 0.15);
      box(185, y + 7, 6, 6, 0.8); // ímã e cubo
      for (const X of [54, 130]) {
        disc(X, 142, 29, 0.02);
        ring(X, 142, 23.5, 5.5, 0.62);
        for (let i = 0; i < 16; i++) {
          const a = t * 3.4 + (i / 16) * TAU;
          path(
            [
              [X + Math.cos(a) * 23, 142 + Math.sin(a) * 23],
              [X + Math.cos(a) * 27, 142 + Math.sin(a) * 27],
            ],
            2.2,
            0.02,
          );
        }
        ring(X, 142, 16.5, 2.5, 1);
        for (let i = 0; i < 5; i++) {
          const a = t * 3.4 + (i / 5) * TAU;
          path(
            [
              [X, 142],
              [X + Math.cos(a) * 14, 142 + Math.sin(a) * 14],
            ],
            3,
            0.9,
          );
        }
        disc(X, 142, 5, 1);
      }
    },
    assistente(t) {
      for (let i = 0; i < 11; i++) {
        const e = 1 - Math.abs(i - 5) / 6.5,
          H =
            18 +
            120 * e * (0.35 + 0.65 * Math.abs(Math.sin(t * 2.6 + i * 0.9) * Math.cos(t * 1.3 + i * 0.4)));
        box(12 + i * 16.4, 100 - H / 2, 10, H, 0.5 + 0.5 * e);
      }
    },
  };
  const FINO = { robo: 6.2 },
    AREA = { robo: [108, 112, 196, 140] }; // letra menor e enquadramento próprios: centro x, centro y, largura, altura
  let W = 0,
    H = 0,
    cols = 0,
    rws = 0,
    cw = 8,
    ch = 14,
    born = 0,
    t0 = performance.now();
  const D = () => Math.min(devicePixelRatio || 1, 2);
  function size() {
    const b = cv.getBoundingClientRect();
    W = b.width;
    H = b.height;
    if (!W) return;
    const d = D(),
      fs = (FINO[qual()] || 8.5) * (innerWidth <= 700 ? 0.88 : 1);
    cv.width = W * d;
    cv.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.font = `500 ${fs}px "IBM Plex Mono",monospace`;
    cw = x.measureText('M').width;
    ch = fs * 1.12;
    cols = Math.floor(W / cw);
    rws = Math.floor(H / ch);
    o.width = cols;
    o.height = rws;
  }
  const hash = (a, b, s) => {
    const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function draw(now) {
    if (!cols) return;
    const t = (now - t0) / 1000,
      k = Math.min(1, (now - born) / 650),
      [ax, ay, aw, ah] = AREA[qual()] || [100, 100, 212, 212],
      s = Math.min(W / aw, H / ah);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#000';
    c.fillRect(0, 0, cols, rws);
    c.setTransform(s / cw, 0, 0, s / ch, (W / 2 - ax * s) / cw, (H / 2 - ay * s) / ch);
    ART[qual()]?.(t);
    const px = c.getImageData(0, 0, cols, rws).data,
      n = RAMPA.length - 1,
      out = [[], [], []],
      tick = Math.floor(now / 70);
    for (let j = 0; j < rws; j++) {
      const l = ['', '', ''];
      for (let i = 0; i < cols; i++) {
        const sx = Math.min(cols - 1, Math.max(0, Math.round(i + Math.sin(t * 1.6 + j * 0.19) * 1.3)));
        let v = px[(j * cols + sx) * 4] / 255,
          q = ' ',
          b = 0;
        if (k < 1 && hash(i, j, 1) > k * 1.15) {
          if (hash(i, j, tick) > 0.72) {
            q = RAMPA[1 + Math.floor(hash(j, i, tick) * n)];
            b = 0;
          }
        } else if (v > 0.06) {
          q = RAMPA[Math.max(1, Math.round(v * n))];
          b = v > 0.8 ? 2 : v > 0.45 ? 1 : 0;
        }
        for (let m = 0; m < 3; m++) l[m] += m === b ? q : ' ';
      }
      for (let m = 0; m < 3; m++) out[m].push(l[m]);
    }
    x.clearRect(0, 0, W, H);
    x.textBaseline = 'top';
    x.fillStyle = getComputedStyle(cv).color;
    const ox = (W - cols * cw) / 2,
      oy = (H - rws * ch) / 2;
    [0.55, 0.8, 1].forEach((a, m) => {
      x.globalAlpha = a;
      out[m].forEach((r, j) => r.trim() && x.fillText(r, ox, oy + j * ch));
    });
    x.globalAlpha = 1;
  }
  return { size, draw, t0, nasce: (n) => (born = n) };
};
{
  const cv = $('#ascii'),
    A = fazAscii(cv, () => PROJECTS[cur].id),
    { size, draw, t0 } = A;
  let vis = false,
    last = 0;
  window.asciiPick = () => {
    size();
    A.nasce(calm ? -1e4 : performance.now());
    if (calm) draw(t0 + 700);
  };
  window.__ascii = (ms) => {
    A.nasce(-1e4);
    draw(t0 + ms);
  };
  function loop(now) {
    if (!vis) return;
    if (now - last > 38 && !window.modoTTY && !window.fotoNoLugar) {
      last = now;
      draw(now);
    }
    requestAnimationFrame(loop);
  }
  const ioA = new IntersectionObserver(([e]) => {
    const w = vis;
    vis = e.isIntersecting && !calm;
    if (vis && !w) requestAnimationFrame(loop);
  });
  ioA.observe(cv);
  const roA = new ResizeObserver(() => {
    size();
    draw(calm ? t0 + 700 : performance.now());
  });
  roA.observe(cv);
  document.fonts.load('500 12px "IBM Plex Mono"').then(() => {
    size();
    draw(calm ? t0 + 700 : performance.now());
  });
  addEventListener('mode', () => draw(performance.now()));
}
