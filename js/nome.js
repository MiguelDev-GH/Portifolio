// ---------- nome com símbolos de código em ASCII caindo por cima ----------
// Efeito inspirado no ASCII Text do React Bits: cada símbolo é uma grade de letrinhas que ondula.
// Ajustes rápidos: símbolos, quantidade, tamanho e velocidade (px), tamanho da letrinha (px) e tons de cinza.
const CODE = [
  '{',
  '}',
  '<',
  '>',
  '/',
  '[',
  ']',
  '(',
  ')',
  ';',
  '#',
  '*',
  '+',
  '=',
  '!',
  '?',
  '0',
  '1',
  '=>',
  '</',
  '/>',
  '!=',
  '{}',
  '[]',
  '()',
];
const RAMP = ' .:;i!+-~?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$<>=^';
const DROPS = {
  perPx: 72000,
  min: 6,
  max: 22,
  small: 28,
  big: 68,
  slow: 28,
  fast: 80,
  cell: [5, 8],
  onDark: 0.64,
  onLight: 0.46,
  wave: 1,
};
{
  const cv = $('#lens'),
    hero = $('.hero'),
    gl = cv.getContext('webgl', { antialias: false, alpha: true });
  if (gl) {
    const COMMON = `precision highp float;uniform vec2 R;uniform float lit,last,halo;uniform sampler2D tx;
float g(vec2 p){vec2 u=p/R;return pow(max(0.,1.-length(vec2((u.x-.5)/.62,(1.-u.y+.06)/.5))),1.6);}
float scene(vec2 p){vec2 u=p/R;vec4 t=texture2D(tx,u);float a=clamp(t.r+t.g*.58*last,0.,1.);return mix(g(p)*(.30+.04*halo)+clamp(a+t.b*halo,0.,1.),(1.-g(p)*.30)*(1.-a),lit);}`;
    const BACK =
      COMMON +
      `void main(){vec2 p=gl_FragCoord.xy;float n=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);n=(n-.5)/170.;vec4 t=texture2D(tx,p/R);float a=clamp(t.r+t.g*.58*last,0.,1.);gl_FragColor=mix(vec4(vec3(clamp(scene(p)+n,0.,1.)),a),vec4(0.,0.,0.,clamp(1.-scene(p)+n,0.,1.)),lit);}`;
    const DROP =
      COMMON +
      `uniform sampler2D at,asc;uniform vec2 C,cell,cs;uniform float rad,A,T,scr,ph,wave,tras;uniform vec2 tone;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float shape(vec2 q){if(abs(q.x)>.98||abs(q.y)>.98)return 0.;return texture2D(at,(cell+q*.5+.5)/8.).r;}
void main(){vec2 p=gl_FragCoord.xy-C,id=floor(p/cs),lc=fract(p/cs);vec2 q=(id+.5)*cs/rad;
 float w=T*2.1+ph;q.x-=sin(w+q.y*3.2)*.05*wave;q.y-=cos(w*.8+q.x*2.4)*.035*wave;q/=1.+sin(w+q.x*2.)*.06*wave; // onda
 vec2 e=cs/rad*.3;float m=(shape(q)*2.+shape(q+e)+shape(q-e)+shape(q+vec2(e.x,-e.y))+shape(q+vec2(-e.x,e.y)))/6.;
 if(m<.30)discard;
 float sh=(.45+.55*m)*(.72+.28*sin(q.x*2.6-q.y*3.1+w*1.3)),n=1.+floor(clamp(sh,0.,1.)*59.);
 float tick=floor(T*14.);if(hash(id+tick*7.13+ph)<scr)n=1.+floor(hash(id*1.7+tick*.37)*62.); // embaralha
 vec2 g8=vec2(mod(n,8.),7.-floor(n/8.));float ink=texture2D(asc,(g8+lc)/8.).r;
 float y=scene(gl_FragCoord.xy),t=mix(tone.x,tone.y,smoothstep(.35,.65,y))+(sh-.5)*.16;
 gl_FragColor=vec4(vec3(t),max(ink,.20)*A);if(tras>.5){vec4 n=texture2D(tx,gl_FragCoord.xy/R);gl_FragColor.a*=1.-clamp(n.r+n.g*last,0.,1.);}}`;
    const build = (vs, fs) => {
      const pr = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ]) {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
        gl.attachShader(pr, o);
      }
      gl.bindAttribLocation(pr, 0, 'a');
      gl.linkProgram(pr);
      const c = {};
      return {
        ok: gl.getProgramParameter(pr, gl.LINK_STATUS),
        pr,
        u: (n) => (n in c ? c[n] : (c[n] = gl.getUniformLocation(pr, n))),
      };
    };
    const B = build('attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', BACK),
      P = build(
        'attribute vec2 a;uniform vec2 R,C;uniform float rad;void main(){gl_Position=vec4((C+a*rad*1.2)/R*2.-1.,0.,1.);}',
        DROP,
      );
    if (B.ok && P.ok) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const texture = (u) => {
        gl.activeTexture(gl.TEXTURE0 + u);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const [a, b] of [
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        ])
          gl.texParameteri(gl.TEXTURE_2D, a, b);
      };
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      texture(2);
      texture(1);
      texture(0);
      let cw = 5,
        ch = 8;
      function atlas() {
        // unidade 1: formas dos símbolos; unidade 2: as letrinhas, no tamanho exato em que aparecem
        const N = 128,
          c = document.createElement('canvas');
        c.width = c.height = N * 8;
        const x = c.getContext('2d');
        x.fillStyle = '#000';
        x.fillRect(0, 0, N * 8, N * 8);
        x.fillStyle = x.strokeStyle = '#fff';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.lineJoin = 'round';
        x.lineWidth = 9;
        CODE.forEach((t, i) => {
          const X = ((i % 8) + 0.5) * N,
            Y = ((i >> 3) + 0.5) * N;
          x.save();
          x.beginPath();
          x.rect(X - N / 2, Y - N / 2, N, N);
          x.clip();
          x.font = `500 ${t.length > 1 ? 82 : 112}px "IBM Plex Mono",monospace`;
          x.fillText(t, X, Y + 4);
          x.strokeText(t, X, Y + 4);
          x.restore();
        });
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        const d = Math.min(devicePixelRatio || 1, 1.5);
        cw = Math.round(DROPS.cell[0] * d);
        ch = Math.round(DROPS.cell[1] * d);
        const l = document.createElement('canvas');
        l.width = cw * 8;
        l.height = ch * 8;
        const y = l.getContext('2d');
        y.fillStyle = '#000';
        y.fillRect(0, 0, l.width, l.height);
        y.fillStyle = '#fff';
        y.textAlign = 'center';
        y.textBaseline = 'middle';
        y.font = `600 ${ch * 1.06}px "IBM Plex Mono",monospace`;
        [...RAMP].slice(0, 64).forEach((t, i) => y.fillText(t, ((i % 8) + 0.5) * cw, ((i >> 3) + 0.54) * ch));
        gl.activeTexture(gl.TEXTURE2);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l);
        gl.activeTexture(gl.TEXTURE0);
      }
      const ink = document.createElement('canvas');
      let w = 0,
        h = 0,
        D = 1,
        box;
      function paint() {
        // nome no canal vermelho, sobrenome no verde, na mesma posição do <h1>
        D = Math.min(devicePixelRatio || 1, 1.5);
        w = hero.clientWidth;
        h = hero.clientHeight;
        cv.width = ink.width = Math.round(w * D);
        cv.height = ink.height = Math.round(h * D);
        gl.viewport(0, 0, cv.width, cv.height);
        const x = ink.getContext('2d');
        x.fillStyle = '#000';
        x.fillRect(0, 0, ink.width, ink.height);
        x.scale(D, D);
        x.globalCompositeOperation = 'lighter';
        x.textAlign = 'center';
        x.textBaseline = 'alphabetic';
        const o = hero.getBoundingClientRect();
        const put = (el, out) => {
          const r = el.getBoundingClientRect(),
            f = parseFloat(getComputedStyle(el).fontSize);
          x.font = `400 ${f}px "Special Gothic Expanded One","Arial Black",sans-serif`;
          const m = x.measureText(el.textContent),
            cx = r.left - o.left + r.width / 2,
            cy = r.top - o.top + r.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
          if (out) {
            x.strokeStyle = '#0f0';
            x.lineWidth = 1.2;
            x.strokeText(el.textContent, cx, cy);
          } else {
            x.fillStyle = '#f00';
            x.shadowColor = 'rgba(0,0,255,.34)';
            x.shadowBlur = f * 0.13 * D;
            x.fillText(el.textContent, cx, cy);
            x.shadowBlur = 0;
            box = [cx, r.top - o.top + r.height / 2, r.width, r.height];
          }
        };
        put($('.first'));
        $$('.last span').forEach((e) => put(e, 1));
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
        floor = $('.intro .wrap').getBoundingClientRect().top - o.top - 10;
        {
          const u = $('.last').getBoundingClientRect();
          window.horizonte = u.top - o.top + u.height * (w > 700 ? 0.55 : 0.86);
        }
        hero.classList.add('gl');
      }
      // cada símbolo cai como chuva leve ou aparece sobre o nome, fica um pouco e some
      const rnd = (a, b) => a + Math.random() * (b - a),
        S = (v) => {
          v = Math.max(0, Math.min(1, v));
          return v * v * (3 - 2 * v);
        };
      let clock = 0,
        floor = 0,
        list = [],
        mx = -1e4,
        my = -1e4,
        on = true,
        prev = 0,
        last = 0,
        wait = 0,
        halo = 1;
      const pick = () => (Math.random() * CODE.length) | 0;
      const many = () => Math.round(Math.max(DROPS.min, Math.min(DROPS.max, (w * h) / DROPS.perPx)));
      const ATRAS = 0.5; // parte dos símbolos que passa por trás do nome
      function drop(mid) {
        const o = solta(mid);
        if (Math.random() < ATRAS) {
          o.tras = 1;
          o.r *= 0.8;
          o.vy *= 0.65;
        }
        return o;
      }
      function solta(mid) {
        const z = Math.random() ** 1.25,
          r = (DROPS.small + (DROPS.big - DROPS.small) * z) * (w < 600 ? 0.62 : 1),
          fall = Math.random() < 0.68;
        return fall
          ? {
              fall,
              ph: rnd(0, 6.28),
              g: pick(),
              r,
              x: rnd(0, w),
              y: mid ? rnd(0.2, 0.6) * floor : 70 + r * 0.8 + rnd(0, 0.1) * h,
              vy: DROPS.slow + (DROPS.fast - DROPS.slow) * (0.25 + 0.75 * z) * rnd(0.7, 1),
              end: rnd(0.66, 1) * floor,
              age: mid ? 1 : 0,
              px: 0,
              py: 0,
              c: 0,
            }
          : {
              ph: rnd(0, 6.28),
              g: pick(),
              r,
              x: box[0] + rnd(-0.54, 0.54) * box[2],
              y: box[1] + rnd(-0.75, 1.05) * box[3],
              vy: rnd(2, 9),
              life: rnd(2.6, 6),
              age: mid ? rnd(0.6, 2) : 0,
              px: 0,
              py: 0,
              c: 0,
            };
      }
      const free = (o) => list.every((p) => Math.hypot(p.x - o.x, (p.y - o.y) * 0.8) > (p.r + o.r) * 0.72);
      function step(dt) {
        clock += dt;
        halo = light() ? 0 : Math.min(1, halo + dt * 2.8);
        if (window.dropsWait) return;
        last = Math.min(1, last + dt * 1.1);
        wait -= dt;
        if (list.length < many() && wait <= 0) {
          for (let i = 0; i < 8; i++) {
            const o = drop(0);
            if (free(o)) {
              list.push(o);
              break;
            }
          }
          wait = 0.16;
        }
        list = list.filter((o) => {
          o.age += dt;
          o.y += o.vy * dt;
          if (o.age < 0.42 || Math.random() < dt * 0.05) {
            o.q = (o.q || 0) - dt;
            if (o.q <= 0) {
              o.g = pick();
              o.q = 0.07;
            }
          } // embaralha ao nascer, como os títulos
          const dx = o.x - mx,
            dy = o.y - my,
            d = Math.hypot(dx, dy) || 1,
            f = Math.max(0, 1 - d / 130);
          const k = 1 - Math.exp(-dt * 7);
          o.px += ((dx / d) * f * 46 - o.px) * k;
          o.py += ((dy / d) * f * 46 - o.py) * k;
          o.c += (S(1.25 - d / 260) - o.c) * (1 - Math.exp(-dt * 4));
          if (o.fall) {
            o.a = S(o.age / 0.8) * S((o.end - o.y) / 70);
            o.s = 0.6 + 0.4 * S(o.age / 0.5);
            return o.y < o.end;
          }
          o.a = S(o.age / 0.45) * S((o.life - o.age) / 0.5);
          o.s = 0.35 + 0.65 * S(o.age / 0.45) + 0.22 * S(1 - (o.life - o.age) / 0.5);
          return o.age < o.life;
        });
      }
      function draw() {
        gl.disable(gl.BLEND);
        gl.useProgram(B.pr);
        const l = +light();
        gl.uniform2f(B.u('R'), cv.width, cv.height);
        gl.uniform1f(B.u('lit'), l);
        gl.uniform1f(B.u('last'), last);
        gl.uniform1f(B.u('halo'), halo);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.enable(gl.BLEND);
        gl.useProgram(P.pr);
        gl.uniform2f(P.u('R'), cv.width, cv.height);
        gl.uniform1f(P.u('lit'), l);
        gl.uniform1f(P.u('last'), last);
        gl.uniform1f(P.u('halo'), halo);
        gl.uniform1i(P.u('at'), 1);
        gl.uniform1i(P.u('asc'), 2);
        gl.uniform2f(P.u('cs'), cw, ch);
        const dt = l ? 0 : (DROPS.onDark + DROPS.onLight - 1) * (1 - halo);
        gl.uniform2f(P.u('tone'), DROPS.onDark - dt, DROPS.onLight - dt);
        gl.uniform1f(P.u('wave'), DROPS.wave);
        gl.uniform1f(P.u('T'), clock % 600);
        for (const tras of [1, 0])
          for (const o of list) {
            if (!!o.tras !== !!tras) continue;
            gl.uniform1f(P.u('tras'), tras);
            gl.uniform2f(P.u('C'), Math.round((o.x + o.px) * D), Math.round((h - o.y - o.py) * D));
            gl.uniform1f(P.u('rad'), o.r * o.s * D);
            gl.uniform2f(P.u('cell'), o.g % 8, 7 - (o.g >> 3));
            gl.uniform1f(P.u('A'), o.a * (tras ? 0.72 : 1));
            gl.uniform1f(P.u('ph'), o.ph);
            gl.uniform1f(P.u('scr'), Math.max(0.6 * o.c, 1 - o.age / 0.8, 0.03));
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }
      }
      hero.addEventListener('pointermove', (e) => {
        const o = hero.getBoundingClientRect();
        mx = e.clientX - o.left;
        my = e.clientY - o.top;
      });
      hero.addEventListener('pointerleave', () => (mx = my = -1e4));
      function loop(t) {
        if (!on || window.__hold) return;
        if (window.modoTTY) {
          prev = t;
          return void requestAnimationFrame(loop);
        }
        step(Math.min(0.05, (t - prev) / 1000));
        prev = t;
        draw();
        requestAnimationFrame(loop);
      }
      window.__lens = (x, y, n = 240) => {
        window.dropsWait = 0;
        mx = x;
        my = y;
        for (let i = 0; i < n; i++) step(1 / 30);
        draw();
      };
      const still = () => {
        list = Array.from({ length: many() }, () => drop(1));
        last = 1;
        for (const o of list) {
          o.fall ? (o.end = h * 1.2) : (o.life = 9);
        }
        step(0.001);
        draw();
      };
      const go = () => {
        atlas();
        paint();
        calm ? still() : requestAnimationFrame(loop);
      };
      window.dropsWait = !!$('#veil');
      Promise.race([
        document.fonts.load('400 80px "Special Gothic Expanded One"', 'MIGUEL'),
        new Promise((r) => setTimeout(r, 2500)),
      ]).then(go, go);
      document.fonts.load('500 80px "IBM Plex Mono"', '{}').then(() => {
        if (box) {
          atlas();
          draw();
        }
      });
      document.fonts.ready.then(() => {
        if (box) {
          atlas();
          paint();
          draw();
        }
      });
      const roH = new ResizeObserver(() => {
        if (!box || (hero.clientWidth === w && hero.clientHeight === h)) return;
        paint();
        list = [];
        calm ? still() : draw();
      });
      roH.observe(hero);
      addEventListener('mode', () => {
        if (!box) return;
        halo = light() ? 0 : calm || !on ? 1 : 0;
        draw();
      });
      const ioH = new IntersectionObserver(([e]) => {
        const was = on;
        on = e.isIntersecting;
        if (on && !was && box && !calm) requestAnimationFrame(loop);
      });
      ioH.observe(hero);
    }
  }
}
