// ---------- círculo que se abre, usado na troca para o tema claro ----------
function iris(el, cx, cy, ms, end) {
  const max = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)),
    soft = max * 0.22;
  let t0;
  (function grow(t) {
    if (t == null) return requestAnimationFrame(grow);
    t0 ??= t;
    const k = Math.min(1, (t - t0) / ms),
      e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
      q = Math.max(0, e * (max + soft) - soft * (1 - e)),
      z = soft * Math.min(1, k * 5),
      c = 0.85 * Math.min(1, k * 6) * (1 - k * 0.45),
      at = `circle at ${cx}px ${cy}px`;
    el.style.maskImage =
      el.style.webkitMaskImage = `radial-gradient(${at},transparent ${q}px,#000 ${q + z}px)`;
    if (!light())
      el.style.background = `radial-gradient(${at},rgba(255,255,255,0) ${q}px,rgba(255,255,255,${c}) ${q + z * 0.42}px,rgba(255,255,255,${c * 0.35}) ${q + z * 0.62}px,rgba(255,255,255,0) ${q + z}px),#000`;
    k < 1 ? requestAnimationFrame(grow) : end();
  })();
}
// ---------- abertura: um terminal comum roda npm run dev; depois ele se desfaz em bolinhas, o MIGUEL fica pequeno, carregando, e no BOOM vira o título e abre o site ----------
// Tudo é função do tempo: quadro(t) desenha o instante t, em segundos. Mude os tempos em T.
{
  const veil = $('#veil');
  if (veil) {
    const T = {
        ff: 0.25,
        pronto: 0.4,
        digita: 1.05,
        enter: 1.9,
        npm: 2.08,
        vite: 3.3,
        puxa: 4.2,
        pulso: 4.4,
        nome: 4.6,
        boom: 5.6,
        abre: 5.67,
        fim: 6.65,
      },
      CMD = 'npm run dev';
    const cv = veil.querySelector('canvas'),
      term = veil.querySelector('.xterm'),
      first = $('.first'),
      palco = $('#inicio'),
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    const lim = (v) => Math.max(0, Math.min(1, v)),
      fase = (t, [a, b]) => lim((t - a) / (b - a)),
      freia = (x) => 1 - Math.pow(1 - x, 4);
    let W,
      H,
      D,
      t0,
      over = false,
      M;
    veil.style.animation = 'none';
    document.documentElement.classList.add('trava'); // sem barra de rolagem até a abertura acabar
    try {
      history.scrollRestoration = 'manual';
    } catch (e) {}
    scrollTo(0, 0);
    function fim() {
      if (over) return;
      over = true;
      window.dropsWait = 0;
      document.documentElement.classList.remove('pre', 'trava');
      veil.remove();
      palco.style.translate = '';
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }
    if (!gl) fim();
    else {
      const sh = (v, f) => {
        const p = gl.createProgram();
        [
          [gl.VERTEX_SHADER, v],
          [gl.FRAGMENT_SHADER, f],
        ].forEach(([k, s]) => {
          const o = gl.createShader(k);
          gl.shaderSource(o, s);
          gl.compileShader(o);
          if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
          gl.attachShader(p, o);
        });
        gl.bindAttribLocation(p, 0, 'a');
        gl.linkProgram(p);
        const c = {};
        return { p, u: (n) => (c[n] ??= gl.getUniformLocation(p, n)) };
      };
      // chão de bolinhas: só existe onde o primeiro pulso já passou, e cada pulso o levanta
      const PTS = sh(
        `attribute vec4 a;uniform vec2 R,tr;uniform float t,dpr,zoom;uniform float pul,boom,carga,lente,chao;varying float b,blur;
float onda(float d,float r,float w){return r<0.?0.:exp(-pow((d-r)/w,2.))*exp(-r*.40);}
void main(){float asp=R.x/R.y;vec3 p;float nasce=pul<0.?0.:1.;
 if(a.w<.5){float d=length(a.xy);float o=onda(d,pul,.26)+onda(d,boom,.34)*1.9*smoothstep(0.,.6,boom);float g=carga*exp(-d*d*.9);
  p=vec3(a.x*(1.-.30*carga),-.62+o*.44+g*.16+sin(a.x*2.3+t*.9)*sin(a.y*2.-t*.7)*.03,a.y*(1.-.30*carga));b=(.20+o*1.2+g*.75+lente*.42)*smoothstep(4.6,1.2,d)*smoothstep(d-.05,d+.25,pul);blur=0.;gl_PointSize=2.6+lente*1.1+min(o,1.)*9.;}
 else{p=vec3(a.x*2.4,a.y*1.5+mod(t*.05*(a.z+.4)+a.z*9.,.6)-.3,a.z*3.4-2.2);blur=clamp(abs(p.z+.6)*.55-.2,0.,1.);b=(.5+.5*fract(a.z*17.))*smoothstep(0.,1.4,pul)/(1.+blur*5.);gl_PointSize=1.6+blur*15.;}
 float c=cos(.30),s=sin(.30);p.yz=mat2(c,s,-s,c)*p.yz;float w=2.35-p.z;
 vec2 q=vec2(p.x*1.75/(w*max(asp,.62)),p.y*1.75/w)*zoom+tr*2./R;if(a.w<.5)q.y+=chao;gl_Position=vec4(q,0.,1.);if(w<.15||nasce<.5)gl_Position=vec4(9.);gl_PointSize*=dpr*2./w;}`,
        `precision mediump float;varying float b,blur;void main(){float d=length(gl_PointCoord-.5)*2.,m=mix(smoothstep(1.,.75,d),smoothstep(1.,.2,d),step(.01,blur))*b;gl_FragColor=vec4(vec3(m),m);}`,
      );
      // o pulso desfaz o terminal em bolinhas; o nome chega de perto, já no formato final, e não leva pulso
      const TXT = sh(
        `attribute vec4 a;void main(){gl_Position=vec4(a.xy,0.,1.);}`,
        `precision highp float;uniform vec2 R,tr,faixa,centro;uniform float zoom,giro,dpr,pul,nasce,solto,luz;uniform float perto,estoura;uniform sampler2D tt,tn;
vec3 spec(float k){vec3 v=vec3(k-.17,k-.5,k-.83);return .06+exp(-v*v*15.);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 terminal(vec2 p){vec2 q=p/R+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec3(0.);return texture2D(tt,vec2(q.x,1.-q.y)).rgb;}
float nome(vec2 p){p=centro+(p-centro)/perto;vec2 q=vec2(p.x/R.x+.5,(faixa.x-p.y)/faixa.y+.5);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return texture2D(tn,q).r;}
void main(){vec2 s0=gl_FragCoord.xy-R*.5,p=s0-tr;float cg=cos(giro),sg=sin(giro);p=mat2(cg,sg,-sg,cg)*p/zoom;
 float L=length(p)/R.y,Ln=length(p-centro)/R.y;vec2 n=p/max(length(p),1.);float o=0.;
 if(pul>0.){float r=pul*.62;o=exp(-pow((L-r)/.11,2.))*exp(-r*.5);}
 vec2 d=(p-n*o*R.y*.10)/estoura;vec3 c=vec3(0.);
 // terminal: some de dentro para fora, virando bolinhas
 if(pul<1.9){float cel=7.*dpr;vec2 id=floor(d/cel);float r=pul*.62,k=r-length((id+.5)*cel)/R.y+hash(id)*.10-.05;
  if(k<.02){vec3 x=vec3(0.),w=vec3(0.);float a=o*R.x*.008;for(int i=0;i<5;i++){float z=(float(i)+.5)/5.;vec3 q=spec(z);x+=terminal(d+n*(z-.5)*2.*a)*q;w+=q;}c=o<.004?terminal(d):x/w;}
  else if(k<.42){vec2 m=(id+.5)*cel;vec3 x=max(terminal(m),max(terminal(m+cel*.25),terminal(m-cel*.25)));float bola=smoothstep(.5,.36,length(d/cel-id-.5)/max(1.-k/.42,.05)*.8);c=vec3(dot(x,vec3(.34)))*bola*1.6;}}
 if(nasce>0.){float cel=max(2.,floor((R.x/dpr<700.?2.6:4.)*dpr));vec2 id=floor(p/cel),m=(id+.5)*cel;float k=nasce-length(m-centro)/R.y+hash(id)*.14-.14;
  if(k>0.){float q=clamp(k/.34,0.,1.)*mix(.66,1.,solto),b=nome(m)*smoothstep(q*.80,q*.80-.14,length(p/cel-id-.5));c=max(c,vec3(mix(b,nome(p),smoothstep(.60,1.,q)))*luz);}}
 gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`,
      );
      // o último pulso abre um buraco no preto: dentro dele está o site
      const FURO = sh(
        `attribute vec4 a;void main(){gl_Position=vec4(a.xy,0.,1.);}`,
        `precision highp float;uniform vec2 R,C;uniform float r,soft,anel;void main(){float d=length(gl_FragCoord.xy-C),m=smoothstep(r-soft,r+soft,d);if(anel<0.)gl_FragColor=vec4(m);else{float k=(d-r)/soft;vec3 v=vec3(k-.22,k-.02,k+.18);vec3 c=exp(-v*v*7.);c=mix(vec3(dot(c,vec3(.34))),c,.38)*anel;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}}`,
      );
      // olho de peixe: a cena é desenhada em uma textura e depois curvada como numa lente; perto das bordas, as cores se espalham e desfocam
      const LENTE = sh(
        `attribute vec4 a;void main(){gl_Position=vec4(a.xy,0.,1.);}`,
        `precision highp float;uniform vec2 R,foco;uniform float k,borra;uniform sampler2D cena;
vec3 spec(float x){vec3 v=vec3(x-.14,x-.5,x-.86);return .03+exp(-v*v*13.);}
float ruido(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=gl_FragCoord.xy-foco;float far=length(max(foco,R-foco)),d=length(p)/far;vec2 q=p*(1.+k*d*d)/(1.+k);
 vec2 m=gl_FragCoord.xy-R*.5;float b=length(m/(R*.5))/1.4142,e=smoothstep(.16,.95,b)*borra,j=ruido(gl_FragCoord.xy)-.5;
 vec3 c=vec3(0.),w=vec3(0.);for(int i=0;i<18;i++){float z=(float(i)+.5+j)/18.;vec3 s=spec(z);vec2 u=(foco+q+m*(z-.5)*e*.34)/R;c+=texture2D(cena,clamp(u,.001,.999)).rgb*s;w+=s;}
 gl_FragColor=vec4(c/w*(1.+1.5*e),1.);}`,
      );
      const quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 0, 0, 1, -1, 0, 0, -1, 1, 0, 0, 1, 1, 0, 0]),
        gl.STATIC_DRAW,
      );
      const pts = [];
      for (let i = 0; i < 124; i++)
        for (let j = 0; j < 74; j++) pts.push((i / 123 - 0.5) * 8.4, (j / 73 - 0.62) * 5.6, 0, 0);
      for (let i = 0; i < 170; i++) pts.push(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random(), 1);
      const pb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.enable(gl.BLEND);
      const tex = (c, u, fmt = gl.LUMINANCE, lw, lh) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + u);
        gl.bindTexture(gl.TEXTURE_2D, t);
        c
          ? gl.texImage2D(gl.TEXTURE_2D, 0, fmt, fmt, gl.UNSIGNED_BYTE, c)
          : gl.texImage2D(gl.TEXTURE_2D, 0, fmt, lw, lh, 0, fmt, gl.UNSIGNED_BYTE, null);
        for (const [a, b] of [
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        ])
          gl.texParameteri(gl.TEXTURE_2D, a, b);
        return t;
      };
      const tela = (w, h) => {
        const c = document.createElement('canvas');
        c.width = w * D;
        c.height = h * D;
        const x = c.getContext('2d');
        x.scale(D, D);
        x.fillStyle = '#000';
        x.fillRect(0, 0, w, h);
        return [c, x];
      };
      const cmd = term.querySelector('.cmd'),
        cur = term.querySelector('.cur'),
        gira = term.querySelector('.gira'),
        linhas = [...term.querySelectorAll('[data-t]')];
      function escreve(t) {
        const n = Math.max(0, Math.min(CMD.length, Math.floor((t - T.digita) / 0.062)));
        cmd.textContent = CMD.slice(0, n);
        gira.textContent = t >= T.npm + 0.12 && t < T.vite ? '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'[Math.floor(t * 12.5) % 10] : '';
        cur.style.visibility =
          t >= T.pronto && t < T.enter && ((n > 0 && n < CMD.length) || t % 1 < 0.55) ? 'visible' : 'hidden';
        linhas.forEach(
          (l) => (l.style.visibility = t >= T[l.dataset.t] + (+l.dataset.d || 0) ? 'visible' : 'hidden'),
        );
      }
      function monta() {
        palco.style.translate = '';
        W = veil.clientWidth;
        H = veil.clientHeight;
        D = Math.min(devicePixelRatio || 1, 1.5);
        cv.width = W * D;
        cv.height = H * D;
        if (M) {
          gl.deleteFramebuffer(M.fb);
          [M.tt, M.tn, M.cena].forEach((x) => gl.deleteTexture(x));
        }
        M = {};
        escreve(99); // fotografa o terminal pronto, exatamente como ele está na página
        {
          const [c, x] = tela(W, H),
            r = term.getBoundingClientRect(),
            bar = term.querySelector('.tit').getBoundingClientRect();
          x.strokeStyle = getComputedStyle(term).borderTopColor;
          x.lineWidth = 1;
          x.strokeRect(r.left + 0.5, r.top + 0.5, r.width - 1, r.height - 1);
          x.fillRect(bar.left, bar.top, bar.width, bar.height);
          term.querySelectorAll('.tons i').forEach((e) => {
            const b = e.getBoundingClientRect();
            x.fillStyle = e.style.background;
            x.fillRect(b.left, b.top, b.width, b.height);
          });
          x.textBaseline = 'alphabetic';
          const w = document.createTreeWalker(term, NodeFilter.SHOW_TEXT),
            g = document.createRange();
          while (w.nextNode()) {
            const n = w.currentNode,
              s = getComputedStyle(n.parentElement);
            if (s.visibility === 'hidden' || !n.data.trim()) continue;
            x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
            x.fillStyle = s.color;
            x.globalAlpha = +s.opacity;
            let i = 0;
            for (const p of n.data.split(/(\s+)/)) {
              if (p.trim()) {
                g.setStart(n, i);
                g.setEnd(n, i + p.length);
                const b = g.getBoundingClientRect(),
                  m = x.measureText(p);
                x.fillText(
                  p,
                  b.left,
                  b.top + b.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2,
                );
              }
              i += p.length;
            }
          }
          M.tt = tex(c, 0, gl.RGB);
        }
        const r = first.getBoundingClientRect(),
          fs = parseFloat(getComputedStyle(first).fontSize),
          h2 = fs * 1.9,
          cx = r.left + r.width / 2,
          cy = r.top + r.height / 2;
        M.faixa = [H / 2 - cy, h2];
        M.centro = [cx, cy];
        {
          const [c, x] = tela(W, h2);
          x.fillStyle = '#fff';
          x.font = `400 ${fs}px "Special Gothic Expanded One","Arial Black",sans-serif`;
          x.textBaseline = 'alphabetic';
          const s = 'MIGUEL',
            w = x.measureText(s).width,
            x0 = cx - w / 2,
            m = x.measureText(s);
          x.fillText(s, x0, h2 / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
          M.tn = tex(c, 1);
        }
        M.S = D < 1.3 ? 1.4 : 1.15;
        M.lx = Math.round(cv.width * M.S);
        M.ly = Math.round(cv.height * M.S);
        M.cena = tex(null, 2, gl.RGB, M.lx, M.ly);
        M.fb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, M.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, M.cena, 0);
        M.lente = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      const carga = (t) =>
        Math.pow(fase(t, [T.nome + 0.1, T.boom]), 2) * (t < T.boom ? 1 : Math.max(0, 1 - (t - T.boom) / 0.1));
      function tremor(t) {
        let x = 0,
          y = 0,
          g = 0,
          z = 1 - 0.07 * Math.pow(fase(t, [T.puxa, T.pulso]), 2) * (t < T.pulso);
        const u = t - T.pulso,
          b = t - T.boom;
        if (u > 0 && b < 0) {
          const e = Math.exp(-7 * u);
          x = Math.sin(u * 58) * 12 * e;
          y = Math.cos(u * 51) * 9 * e;
          g = Math.sin(u * 45) * 0.008 * e;
          z = 1 + 0.02 * e;
        }
        if (b >= 0) {
          const e = Math.exp(-5.5 * b) * (1 - fase(t, [T.fim - 0.2, T.fim]));
          x = Math.sin(b * 64 + 1) * 24 * e;
          y = Math.cos(b * 55) * 20 * e;
        }
        return { x: Math.round(x * D) / D, y: Math.round(y * D) / D, g, z };
      }
      // tamanho do nome: chega, encolhe juntando força e, no BOOM, salta para o tamanho do título
      const porte = (t) =>
        t < T.boom
          ? (W < 700 ? 0.74 : 0.54) +
            0.16 * (1 - freia(fase(t, [T.nome, T.nome + 0.45]))) -
            0.07 * Math.pow(fase(t, [T.boom - 0.28, T.boom]), 2)
          : (W < 700 ? 0.67 : 0.47) + (W < 700 ? 0.33 : 0.53) * freia(fase(t, [T.boom, T.boom + 0.15]));
      const ef_ = (t) => t >= T.puxa && t < T.boom + 0.75;
      // força da lente (curva) e do desfoque colorido: crescem do terminal até o BOOM, onde a lente solta de uma vez
      const macio = (x) => x * x * (3 - 2 * x),
        curva = (t) =>
          t < T.boom
            ? 0.55 * macio(fase(t, [T.puxa, T.pulso + 0.4])) + 0.45 * carga(t)
            : 1 - freia(fase(t, [T.boom, T.boom + 0.17]));
      const borrao = (t) =>
        t < T.boom
          ? macio(fase(t, [T.puxa, T.pulso + 0.25])) *
            (1 - 0.5 * macio(fase(t, [T.nome, T.nome + 0.3])) + 0.45 * carga(t))
          : 1.35 * Math.pow(1 - fase(t, [T.boom, T.boom + 0.75]), 2);
      function quadro(t) {
        const ef = t >= T.puxa;
        term.style.visibility = ef ? 'hidden' : '';
        if (!ef) {
          escreve(t);
        } else {
          escreve(99);
          term.style.display = 'none';
        }
        const D0 = D,
          tl = ef_(t) && M.lente,
          D1 = tl ? D0 * M.S : D0,
          lk = tl ? curva(t) : 0;
        {
          const D = D1,
            RX = tl ? M.lx : cv.width,
            RY = tl ? M.ly : cv.height,
            pul = t < T.pulso ? -1 : (t - T.pulso) * 3.6;
          gl.bindFramebuffer(gl.FRAMEBUFFER, tl ? M.fb : null);
          gl.viewport(0, 0, RX, RY);
          gl.clearColor(0, 0, 0, 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
          if (!ef) return;
          const q = tremor(t);
          if (t >= T.abre) palco.style.translate = q.x + 'px ' + -q.y + 'px';
          const liga = (b) => {
            gl.bindBuffer(gl.ARRAY_BUFFER, b);
            gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
          };
          gl.useProgram(PTS.p);
          liga(pb);
          gl.blendFunc(gl.ONE, gl.ONE);
          gl.uniform2f(PTS.u('R'), RX, RY);
          gl.uniform2f(PTS.u('tr'), q.x * D, q.y * D);
          gl.uniform1f(PTS.u('zoom'), q.z);
          gl.uniform1f(PTS.u('t'), t);
          gl.uniform1f(PTS.u('dpr'), D);
          gl.uniform1f(PTS.u('pul'), pul);
          gl.uniform1f(PTS.u('boom'), t < T.boom ? -1 : (t - T.boom) * 4.2);
          gl.uniform1f(PTS.u('carga'), carga(t));
          gl.uniform1f(PTS.u('chao'), Math.min(0, (M.faixa[0] * 2) / H - 0.27));
          gl.uniform1f(PTS.u('lente'), lk * fase(t, [T.nome, T.nome + 0.35]));
          gl.drawArrays(gl.POINTS, 0, pts.length / 4);
          gl.useProgram(TXT.p);
          liga(quad);
          const U = TXT.u;
          gl.uniform2f(U('R'), RX, RY);
          gl.uniform2f(U('tr'), q.x * D, q.y * D);
          gl.uniform1f(U('zoom'), q.z);
          gl.uniform1f(U('giro'), q.g);
          gl.uniform1f(U('dpr'), D);
          gl.uniform1f(U('pul'), pul);
          gl.uniform1f(U('nasce'), t < T.nome ? 0 : (t - T.nome) * 6);
          gl.uniform2f(U('faixa'), M.faixa[0] * D, M.faixa[1] * D);
          gl.uniform2f(U('centro'), 0, M.faixa[0] * D);
          const cg = carga(t),
            cx = t < T.boom ? Math.sin(t * 97) * 2.2 * cg * D : 0,
            cy = t < T.boom ? Math.cos(t * 83) * 1.6 * cg * D : 0;
          gl.uniform1f(U('perto'), porte(t) / (1 + lk));
          gl.uniform1f(U('solto'), t < T.boom ? 0 : 1);
          gl.uniform1f(U('luz'), t < T.boom ? 0.5 + 0.45 * cg : 1);
          gl.uniform2f(U('centro'), cx, M.faixa[0] * D + cy);
          gl.uniform1f(U('estoura'), 1 + 3.2 * Math.pow(Math.max(0, t - T.pulso), 1.6));
          [
            ['tt', M.tt],
            ['tn', M.tn],
          ].forEach(([k, x], i) => {
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, x);
            gl.uniform1i(U(k), i);
          });
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        const RX = cv.width,
          RY = cv.height,
          q = tremor(t);
        if (tl) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, RX, RY);
          gl.useProgram(LENTE.p);
          gl.blendFunc(gl.ONE, gl.ZERO);
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, M.cena);
          gl.uniform1i(LENTE.u('cena'), 2);
          gl.uniform2f(LENTE.u('R'), RX, RY);
          gl.uniform2f(LENTE.u('foco'), M.centro[0] * D, (H - M.centro[1]) * D);
          gl.uniform1f(LENTE.u('k'), lk);
          gl.uniform1f(LENTE.u('borra'), borrao(t));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        if (t > T.abre) {
          const k = fase(t, [T.abre, T.fim]),
            max =
              Math.hypot(Math.max(M.centro[0], W - M.centro[0]), Math.max(M.centro[1], H - M.centro[1])) * D,
            e = freia(k),
            soft = max * (0.02 + 0.1 * e),
            r = e * (max + soft * 2.2) - soft;
          gl.useProgram(FURO.p);
          gl.uniform2f(FURO.u('R'), RX, RY);
          gl.uniform2f(FURO.u('C'), (M.centro[0] + q.x) * D, (H - M.centro[1] + q.y) * D);
          gl.uniform1f(FURO.u('r'), r);
          gl.uniform1f(FURO.u('soft'), soft);
          gl.uniform1f(FURO.u('anel'), -1);
          gl.blendFunc(gl.ZERO, gl.SRC_ALPHA);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          gl.uniform1f(FURO.u('anel'), (light() ? 0.35 : 0.8) * lim(k * 8) * (1 - e * 0.55));
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          if (k > 0.12) {
            window.dropsWait = 0;
            document.documentElement.classList.remove('pre');
          }
        }
      }
      function loop(now) {
        if (over || window.__hold) return;
        t0 ??= now;
        const t = (now - t0) / 1000;
        if (t >= T.fim) return fim();
        quadro(t);
        requestAnimationFrame(loop);
      }
      const pular = () => {
        if (over || t0 == null) return fim();
        const t = (performance.now() - t0) / 1000;
        if (t < T.pulso) t0 = performance.now() - T.pulso * 1000;
        else if (t < T.boom) t0 = performance.now() - T.boom * 1000;
      }; // 1º clique: vai ao pulso; 2º: ao BOOM
      window.__abre = (t) => {
        term.style.display = '';
        term.style.visibility = '';
        monta();
        veil.classList.remove('seco');
        quadro(t);
      };
      addEventListener('resize', () => {
        if (!over && M) {
          term.style.display = '';
          term.style.visibility = '';
          monta();
        }
      });
      veil.onclick = pular;
      addEventListener('keydown', (e) => {
        if (!over && !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) pular();
      });
      veil.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
      const faces = [
        '400 40px "Special Gothic Expanded One"',
        '400 15px "IBM Plex Mono"',
        '500 15px "IBM Plex Mono"',
      ].map((f) => document.fonts.load(f, 'MIGUEL'));
      Promise.race([Promise.allSettled(faces), new Promise((r) => setTimeout(r, 1400))]).then(() => {
        if (over) return;
        monta();
        quadro(0);
        term.style.opacity = 1;
        veil.classList.remove('seco');
        requestAnimationFrame(loop);
      });
    }
  }
}
