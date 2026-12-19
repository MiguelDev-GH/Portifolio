// ---------- retrato em ASCII colorido: sério; fala enquanto o mouse está em cima, ou por um instante após toque ou tecla ----------
// Cada ação mostra uma das duas fotos falando; a próxima ação mostra a outra.
// Ajustes rápidos: largura da letra (px) e tempos (ms): quanto a foto fica após toque ou tecla, espalhamento e embaralho da troca.
const FOTO = { letra: 3.2, fica: 2000, espalha: 260, embaralha: 140 };
{
  const bt = $('#eu'),
    cv = bt.querySelector('canvas'),
    x = cv.getContext('2d');
  const PESO = " .`-':,_;~=+<>!/?\\|)(*c7v1rLxzJs{}jtfTYFnuyoIC23e5aSVPXhkEZ4wUAKbdpqG69mD8O0HRN#Q&BWMg@$"; // das letras mais leves às mais cheias
  const FOLGA = 1.2, // a tela é maior que o círculo, para a borda poder vibrar
    NADA = 6; // 0 a 2: fotos no escuro; 3 a 5: no claro
  let foto = 0,
    falando = false,
    voz = 0,
    ate = 0,
    vez = 1, // próxima foto falando: 1 ou 2
    vivo = false,
    visto = true,
    antes = 0,
    agenda = 0;
  let C = 0, // letras por linha
    L = 0, // linhas: cada letra tem o dobro da altura
    total = 0,
    raio,
    ang,
    sorte,
    tom = [],
    atual,
    nova,
    hora;
  let cw = 0,
    ch = 0,
    lado = 0,
    fundo = [],
    letras,
    img,
    px;
  const naFoto = (q) => (q - 0.5) * FOLGA + 0.5;
  function grade() {
    const quem = vivo ? foto + (light() ? 3 : 0) : NADA;
    total = C * L;
    raio = new Float32Array(total);
    ang = new Float32Array(total);
    sorte = new Float32Array(total);
    atual = new Uint8Array(total).fill(quem);
    nova = new Uint8Array(total).fill(quem);
    hora = new Float64Array(total);
    for (let j = 0, k = 0; j < L; j++)
      for (let i = 0; i < C; i++, k++) {
        const u = naFoto((i + 0.5) / C),
          v = naFoto((j + 0.5) / L);
        raio[k] = Math.hypot(u - 0.5, v - 0.5) * 2;
        ang[k] = Math.atan2(v - 0.5, u - 0.5);
        sorte[k] = Math.random();
      }
  }
  function mede() {
    const d = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(3, Math.round(FOTO.letra * d)),
      n = Math.round((bt.clientWidth * FOLGA * d) / w / 2) * 2;
    if (w !== cw || n !== C) {
      cw = w;
      C = n;
      L = n / 2;
      grade();
      ch = w * 2;
      lado = cw * C;
      cv.width = cv.height = lado;
      img = x.createImageData(lado, lado);
      px = new Uint32Array(img.data.buffer);
      // cores de cada foto no tamanho da tela e o brilho médio de cada letra
      fundo = fotos.map((f) => {
        const c = document.createElement('canvas');
        c.width = c.height = lado;
        const y = c.getContext('2d', { willReadFrequently: true });
        y.imageSmoothingQuality = 'high';
        y.drawImage(f, 0, 0, lado, lado);
        return y.getImageData(0, 0, lado, lado).data;
      });
      tom = fundo.map((f) => {
        const t = new Float32Array(total);
        for (let j = 0, p = 0; j < lado; j++)
          for (let i = 0; i < lado; i++, p += 4)
            t[((j / ch) | 0) * C + ((i / cw) | 0)] += f[p] * 0.3 + f[p + 1] * 0.59 + f[p + 2] * 0.11;
        return t.map((v) => v / (cw * ch * 255));
      });
    }
    cv.style.width = cv.style.height = lado / d + 'px';
    tipos();
  }
  function tipos() {
    // cada letra vira um pequeno carimbo de opacidade
    const c = document.createElement('canvas');
    c.width = cw * PESO.length;
    c.height = ch;
    const y = c.getContext('2d', { willReadFrequently: true });
    y.textAlign = 'center';
    y.textBaseline = 'middle';
    y.font = `600 ${ch * 0.92}px "IBM Plex Mono",monospace`;
    [...PESO].forEach((t, i) => y.fillText(t, (i + 0.5) * cw, ch * 0.54));
    const a = y.getImageData(0, 0, c.width, ch).data;
    letras = [...PESO].map((_, n) => {
      const g = new Uint8Array(cw * ch);
      for (let j = 0; j < ch; j++)
        for (let i = 0; i < cw; i++) g[j * cw + i] = a[(j * c.width + n * cw + i) * 4 + 3];
      return g;
    });
  }
  function muda(agora, n, ox = 0, oy = 0) {
    foto = n;
    const alvo = n + (light() ? 3 : 0);
    for (let k = 0; k < total; k++) {
      if (hora[k] && agora > hora[k]) atual[k] = nova[k];
      nova[k] = alvo;
      const dx = Math.cos(ang[k]) * raio[k] - ox,
        dy = Math.sin(ang[k]) * raio[k] - oy;
      hora[k] = calm ? 1 : agora + Math.min(1, Math.hypot(dx, dy) / 1.5) * FOTO.espalha + sorte[k] * 60 + 1;
    }
  }
  function pinta(agora) {
    px.fill(0);
    const fim = PESO.length - 1,
      s = agora / 1000;
    for (let k = 0; k < total; k++) {
      let id = atual[k],
        mexe = false;
      if (hora[k]) {
        const q = agora - hora[k];
        if (q >= FOTO.embaralha || calm) {
          id = atual[k] = nova[k];
          hora[k] = 0;
        } else if (q >= 0) {
          mexe = true;
          id = nova[k];
        }
      }
      if (id === NADA) continue;
      // a borda se desfaz em letras soltas e, enquanto fala, ondula de leve
      const a = ang[k],
        onda =
          voz *
          (0.018 * Math.sin(a * 5 + s * 4.5) +
            0.01 * Math.sin(a * 8 - s * 5.5) +
            0.016 * Math.sin(a * 3 + s * 3)),
        r = raio[k] - onda;
      if (r > 1.0 - 0.17 * sorte[k] * sorte[k]) continue;
      const solta = r > 0.9 - 0.06 * sorte[k],
        claro = id > 2,
        n = id % 3,
        t = Math.min(1, tom[n][k]);
      let g = claro ? 0.95 - t * 0.8 : 0.08 + t * 0.92;
      if (mexe || (!calm && (sorte[k] * 997 + s * 0.9) % 23 < 0.12)) g = Math.random();
      const car = letras[Math.max(1, Math.min(fim, Math.round(g * fim)))],
        f = fundo[n],
        x0 = (k % C) * cw,
        y0 = ((k / C) | 0) * ch;
      const meio = ((y0 + cw) * lado + x0 + (cw >> 1)) * 4,
        // na borda solta não há fundo: a letra precisa contrastar sozinha com a página
        R = claro ? f[meio] * 0.62 : 50 + f[meio] * 0.8,
        G = claro ? f[meio + 1] * 0.62 : 50 + f[meio + 1] * 0.8,
        B = claro ? f[meio + 2] * 0.62 : 50 + f[meio + 2] * 0.8;
      for (let j = 0, c = 0; j < ch; j++) {
        let p = (y0 + j) * lado + x0;
        for (let i = 0; i < cw; i++, c++, p++) {
          const m = car[c] / 255;
          if (solta) {
            if (m > 0.02) px[p] = ((m * 255) << 24) | (B << 16) | (G << 8) | R;
          } else {
            // fundo um pouco mais escuro (ou mais claro) que a foto, e a letra na cor cheia
            const q = p * 4,
              e = claro ? 1 - 0.42 * m : 0.78 + 0.36 * m,
              h = claro ? 22 * (1 - m) : 16 * m;
            px[p] =
              (255 << 24) |
              (Math.min(255, f[q + 2] * e + h) << 16) |
              (Math.min(255, f[q + 1] * e + h) << 8) |
              Math.min(255, f[q] * e + h);
          }
        }
      }
    }
    x.putImageData(img, 0, 0);
  }
  function quadro(agora) {
    agenda = 0;
    if (!visto || window.__hold) return;
    if (window.modoTTY || window.dropsWait) return depois(120);
    if (!vivo) {
      vivo = true;
      muda(agora, 0);
    }
    const dt = Math.min(0.1, (agora - antes) / 1000);
    antes = agora;
    if (falando && agora > ate) para();
    const alvo = falando && !calm ? 0.8 + 0.2 * Math.sin(agora / 420) : 0;
    voz += (alvo - voz) * (1 - Math.exp(-dt * 4));
    pinta(agora);
    if (falando || voz > 0.01 || hora.some((h) => h)) depois(0);
    else if (!calm) depois(130);
  }
  function depois(ms) {
    if (agenda) return;
    agenda = 1;
    ms ? setTimeout(() => requestAnimationFrame(quadro), ms) : requestAnimationFrame(quadro);
  }
  function fala(fixo) {
    if (!vivo) return;
    if (falando) {
      if (fixo) ate = Infinity; // o mouse chegou durante uma fala com tempo: segue até ele sair
      return; // termina a foto atual antes de mostrar a outra
    }
    const agora = performance.now();
    falando = true;
    ate = fixo ? Infinity : agora + FOTO.fica;
    muda(agora, vez, -0.15, -0.45); // a troca nasce perto da boca
    vez = 3 - vez;
    depois(0);
  }
  function para() {
    falando = false;
    muda(performance.now(), 0);
    depois(0);
  }
  // mouse: fala enquanto está em cima; toque e teclado: fala por FOTO.fica
  bt.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && fala(true));
  bt.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && falando && ate === Infinity && para());
  bt.addEventListener('click', (e) => e.pointerType !== 'mouse' && fala(false));
  addEventListener('mode', () => {
    if (!vivo) return;
    muda(performance.now(), foto);
    depois(0);
  });
  let fotos;
  Promise.all(
    RETRATOS.map((src) => {
      const f = new Image();
      f.src = src;
      return f.decode().then(() => f);
    }),
  ).then((f) => {
    fotos = f;
    mede();
    document.fonts.load('600 16px "IBM Plex Mono"', '{}').then(() => {
      tipos();
      depois(0);
    });
    new ResizeObserver(() => {
      mede();
      depois(0);
    }).observe(bt);
    new IntersectionObserver(([e]) => {
      visto = e.isIntersecting;
      if (visto) depois(0);
    }).observe(bt);
  });
}
