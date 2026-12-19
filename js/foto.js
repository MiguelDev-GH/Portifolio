// ---------- retrato em ASCII: sério parado; com o mouse em cima, ou 3 s depois do toque, aparece falando ----------
// Ajustes rápidos: largura da letra (px), tempo falando no toque, tempo de cada foto e duração da troca (ms).
const FOTO = { letra: 3.2, toque: 3000, troca: 620, espalha: 130, embaralha: 110 };
{
  const bt = $('#eu'),
    cv = bt.querySelector('canvas'),
    x = cv.getContext('2d');
  const N = 100,
    luz = RETRATOS.map((s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
  const PESO = " .`-':,_;~=+<>!/?\\|)(*c7v1rLxzJs{}jtfTYFnuyoIC23e5aSVPXhkEZ4wUAKbdpqG69mD8O0HRN#Q&BWMg@$"; // das letras mais leves às mais cheias
  const FOLGA = 1.2, // a tela é maior que o círculo, para a borda poder vibrar
    NADA = 6; // 0 a 2: fotos no escuro; 3 a 5: no claro
  let foto = 0,
    falando = false,
    voz = 0,
    ate = 0,
    proxima = 0,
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
    tom,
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
  const amostra = (p, u, v) => {
    u = Math.max(0, Math.min(N - 1.001, u * N - 0.5));
    v = Math.max(0, Math.min(N - 1.001, v * N - 0.5));
    const i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      k = j * N + i;
    return ((p[k] * (1 - a) + p[k + 1] * a) * (1 - b) + (p[k + N] * (1 - a) + p[k + N + 1] * a) * b) / 255;
  };
  const naFoto = (q) => (q - 0.5) * FOLGA + 0.5;
  function grade() {
    const quem = vivo ? foto + (light() ? 3 : 0) : NADA;
    total = C * L;
    raio = new Float32Array(total);
    ang = new Float32Array(total);
    sorte = new Float32Array(total);
    tom = luz.map(() => new Float32Array(total));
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
        luz.forEach((p, n) => (tom[n][k] = amostra(p, u, v)));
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
      fundo = luz.map((p) => {
        const f = new Uint8Array(lado * lado);
        for (let j = 0, k = 0; j < lado; j++)
          for (let i = 0; i < lado; i++, k++)
            f[k] = amostra(p, naFoto((i + 0.5) / lado), naFoto((j + 0.5) / lado)) * 255;
        return f;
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
      // a borda se desfaz em letras soltas e, enquanto fala, vibra como uma onda de som
      const a = ang[k],
        onda =
          voz *
          (0.05 * Math.sin(a * 7 + s * 13) +
            0.04 * Math.sin(a * 12 - s * 17) +
            0.035 * Math.sin(a * 3 + s * 9)),
        r = raio[k] - onda;
      if (r > 1.0 - 0.17 * sorte[k] * sorte[k]) continue;
      const solta = r > 0.9 - 0.06 * sorte[k],
        claro = id > 2,
        n = id % 3,
        t = tom[n][k];
      let g = claro ? 0.95 - t * 0.8 : 0.08 + t * 0.92;
      if (mexe || (!calm && (sorte[k] * 997 + s * 0.9) % 23 < 0.12)) g = Math.random();
      const car = letras[Math.max(1, Math.min(fim, Math.round(g * fim)))],
        f = fundo[n],
        x0 = (k % C) * cw,
        y0 = ((k / C) | 0) * ch;
      const tinta = claro ? t * 120 : 60 + t * 195;
      for (let j = 0, c = 0; j < ch; j++) {
        let p = (y0 + j) * lado + x0;
        for (let i = 0; i < cw; i++, c++, p++) {
          const m = car[c] / 255;
          if (solta) {
            if (m > 0.02) px[p] = ((m * 255) << 24) | (tinta << 16) | (tinta << 8) | tinta;
          } else {
            const b = claro ? 70 + f[p] * 0.72 : f[p] * 0.74,
              v = b + (tinta - b) * m * (claro ? 0.6 : 0.62);
            px[p] = (255 << 24) | (v << 16) | (v << 8) | v;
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
    if (falando && ate && agora > ate) para();
    if (falando && agora >= proxima) {
      muda(agora, foto === 1 ? 2 : 1, -0.3, 0.05); // a troca nasce perto da boca
      proxima = agora + (calm ? 900 : FOTO.troca);
    }
    const alvo = falando && !calm ? 0.55 + 0.45 * Math.abs(Math.sin(agora / 170) * Math.sin(agora / 390)) : 0;
    voz += (alvo - voz) * (1 - Math.exp(-dt * 9));
    pinta(agora);
    if (falando || voz > 0.01 || hora.some((h) => h)) depois(0);
    else if (!calm) depois(130);
  }
  function depois(ms) {
    if (agenda) return;
    agenda = 1;
    ms ? setTimeout(() => requestAnimationFrame(quadro), ms) : requestAnimationFrame(quadro);
  }
  function fala(ms) {
    ate = ms ? performance.now() + ms : 0;
    if (!falando) proxima = 0;
    falando = true;
    depois(0);
  }
  function para() {
    falando = false;
    ate = 0;
    muda(performance.now(), 0);
    depois(0);
  }
  bt.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && fala());
  bt.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && falando && para());
  bt.addEventListener('click', (e) => e.pointerType !== 'mouse' && fala(FOTO.toque)); // toque ou teclado
  addEventListener('mode', () => {
    if (!vivo) return;
    muda(performance.now(), foto);
    depois(0);
  });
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
  depois(0);
}
