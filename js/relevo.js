// ---------- fundo: relevo de linhas que anda devagar, com símbolos brotando no alto dos morros ----------
// Fica parado na tela enquanto a página rola; só a opacidade muda, do início para o resto.
// Ajustes rápidos: opacidade no início e no resto (0 a 1), altura dos morros, velocidade e quanto as ondas são pontudas (0 a 1).
const RELEVO = { inicio: 0.4, resto: 0.22, altura: 1.35, ritmo: 0.3, ponta: 0.85 };
window.fazRelevo = (gl) => {
  const N = 26,
    Q = 120,
    SIM = '{}<>/[]();#*+=!?01&%$@',
    BASE = `precision highp float;attribute vec4 a;uniform vec2 R;uniform float D,hz,amp,s,base,t,esc,ponta;varying float v,al;varying vec2 cel;const float N=26.;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float onda(float x){float q=sin((x-1.5708)*.5);return mix(sin(x),2.3*pow(max(0.,1.-sqrt(q*q+.0006)),1.5)-.95,ponta);} // seno com o topo afiado
float alt(float u,float z){float k=onda(u*1.7+z*.9+t*.25)*.5+onda(u*3.4-z*1.3-t*.18)*.42+sin(u*.8+z*2.1)*.22;return log(1.+exp(5.*k))/5.*(.45+min(1.,abs(u)*.5));}`;
  const LIN =
    BASE +
    `void main(){vec2 c=R/D;float z=N-a.z-s+.4,w=(N-a.z+.4+base)*.33,p=1./(z*.16+.35),x=(a.x*1.04-.02)*c.x,f=esc/(c.x*.5)/p,u=(x-c.x*.5)*f,g=c.y-hz,e=alt(u,w),y=hz+g*.55*p-e*g*.33*p*amp;
 float m=-(alt(u+2.*f,w)-e)*g*.33*p*amp*.5;al=min(1.,(N-z)/9.)*min(.42,.06+p*.17);v=a.y;vec2 P=vec2(x,y);float prof=.9-a.z/N*1.8;
 if(a.w>.5){P+=normalize(vec2(-m,1.))*a.y*1.15;prof-=.02;}else if(a.y>.5)P.y=min(c.y+60.,y+g*(.06+.62*p*amp));
 gl_Position=vec4(P.x/c.x*2.-1.,1.-P.y/c.y*2.,prof,1.);}`;
  const PON =
    BASE +
    `void main(){vec2 c=R/D;float z=N-a.z-s+.4,id=mod(N-a.z+base,512.),w=(N-a.z+.4+base)*.33,p=1./(z*.16+.35),h=hash(vec2(a.x*7.3+3.1,id*.37+1.7)),u=a.x+(h-.5)*.5,f=esc/(c.x*.5)/p,x=u/f+c.x*.5,g=c.y-hz,e=alt(u,w),y=hz+g*.55*p-e*g*.33*p*amp,tam=6.5+p*5.;
 al=min(1.,(N-z)/9.)*min(.8,(.06+p*.17)*2.1)*smoothstep(.42,.62,e)*step(.52,h)*amp;v=0.;float n=floor(hash(vec2(id,a.x))*22.);cel=vec2(mod(n,8.),floor(n/8.));
 gl_PointSize=tam*1.5*D;gl_Position=al<.01?vec4(9.):vec4(x/c.x*2.-1.,1.-(y-tam*.55)/c.y*2.,.9-a.z/N*1.8-.04,1.);}`;
  const FRA = `precision highp float;uniform vec2 R;uniform float forca,lit,ponto,borda,pe;uniform sampler2D let_;varying float v,al;varying vec2 cel;
void main(){vec2 q=gl_FragCoord.xy/R;float k=al*forca*smoothstep(0.,pe,q.y)*mix(1.,.28+.72*smoothstep(.22,.5,abs(q.x-.5)),borda);
 if(ponto>.5)k*=texture2D(let_,(cel+gl_PointCoord)/8.).r;else k*=1.-smoothstep(.25,1.,abs(v));
 gl_FragColor=vec4(vec3((1.-lit)*k),k);}`;
  const faz = (vs, fs = FRA) => {
    const p = gl.createProgram();
    for (const [k, s] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const o = gl.createShader(k);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    const c = {};
    return { p, u: (n) => (n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n))) };
  };
  const ant = gl.getParameter(gl.ARRAY_BUFFER_BINDING),
    A = faz(LIN),
    Z = faz(LIN, 'precision lowp float;void main(){gl_FragColor=vec4(0.);}'),
    B = faz(PON),
    buf = (d) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      return { b, n: d.length / 4 };
    };
  const malha = (tipo) => {
    const d = [],
      b = tipo ? -1 : 0;
    for (let i = 0; i <= N; i++)
      for (let k = 0; k < Q; k++) {
        const x = k / Q,
          y = (k + 1) / Q;
        d.push(x, b, i, tipo, y, b, i, tipo, x, 1, i, tipo, x, 1, i, tipo, y, b, i, tipo, y, 1, i, tipo);
      }
    return buf(d);
  };
  const chao = malha(0),
    linha = malha(1),
    pts = [];
  for (let i = 0; i <= N; i++) for (let k = -16; k <= 16; k++) pts.push(k * 0.42, 0, i, 0);
  const pon = buf(pts);
  const letras = gl.createTexture();
  (function pinta() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#fff';
    x.font = '500 24px "IBM Plex Mono",monospace';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    [...SIM].forEach((s, i) => x.fillText(s, ((i % 8) + 0.5) * 32, ((i >> 3) + 0.5) * 32 + 1));
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, letras);
    const fl = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, fl);
    for (const [a, b] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.activeTexture(gl.TEXTURE0);
    if (!pinta.ok) {
      pinta.ok = 1;
      document.fonts
        .load('500 24px "IBM Plex Mono"', SIM)
        .then(pinta)
        .catch(() => {});
    }
  })();
  gl.bindBuffer(gl.ARRAY_BUFFER, ant);
  return (o) => {
    const R = [gl.drawingBufferWidth, gl.drawingBufferHeight],
      c = R[0] / o.D,
      anda = o.t * RELEVO.ritmo,
      base = Math.floor(anda),
      esc = 1.5 * Math.max(0.8, Math.min(1.35, c / (R[1] / o.D) / 1.8)),
      antes = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
    const usa = (P, m, ponto) => {
      gl.useProgram(P.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.uniform2f(P.u('R'), R[0], R[1]);
      for (const [k, v] of Object.entries({
        D: o.D,
        hz: o.hz,
        amp: o.amp * RELEVO.altura,
        s: anda - base,
        base: base % 4096,
        t: o.t,
        esc,
        ponta: RELEVO.ponta,
        forca: o.forca,
        lit: +light(),
        ponto,
        borda: o.borda,
        pe: o.pe,
      }))
        gl.uniform1f(P.u(k), v);
      gl.uniform1i(P.u('let_'), 3);
    };
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.colorMask(false, false, false, false);
    usa(Z, chao, 0);
    gl.drawArrays(gl.TRIANGLES, 0, chao.n); // os morros da frente escondem os de trás
    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    usa(A, linha, 0);
    gl.drawArrays(gl.TRIANGLES, 0, linha.n);
    usa(B, pon, 1);
    gl.drawArrays(gl.POINTS, 0, pon.n);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.bindBuffer(gl.ARRAY_BUFFER, antes);
  };
};
{
  const cv = $('#fundo'),
    gl = cv.getContext('webgl', { alpha: true, antialias: false });
  if (gl) {
    gl.enableVertexAttribArray(0);
    const R = fazRelevo(gl),
      macio = (v) => {
        v = Math.max(0, Math.min(1, v));
        return v * v * (3 - 2 * v);
      };
    let D = 1,
      ult = 0,
      t0,
      sobe = 0;
    const mede = () => {
      D = Math.min(devicePixelRatio || 1, 1.5);
      const a = Math.round(cv.clientWidth * D),
        b = Math.round(cv.clientHeight * D);
      if (cv.width !== a || cv.height !== b) {
        cv.width = a;
        cv.height = b;
        gl.viewport(0, 0, a, b);
      }
    };
    const pinta = (t, s) => {
      mede();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const k = window.modoTTY ? 1 : macio(scrollY / (innerHeight * 0.85));
      R({
        D,
        hz: window.horizonte || cv.clientHeight * 0.62,
        amp: macio(s),
        forca: (RELEVO.inicio + (RELEVO.resto - RELEVO.inicio) * k) * Math.min(1, s * 2.5),
        t,
        borda: k,
        pe: 0.16,
      });
    };
    window.__fundo = (t) => pinta(t / 1000, 1);
    const roda = (n) => {
      requestAnimationFrame(roda);
      if (window.__hold || n - ult < 30) return;
      const dt = Math.min(0.06, (n - ult) / 1000);
      ult = n;
      if (window.dropsWait) return;
      sobe = Math.min(1, sobe + dt * 0.6);
      pinta(n / 1000, sobe);
    }; // depois do BOOM, os morros sobem do chão
    if (calm) {
      const p = () => pinta(12, 1);
      addEventListener('scroll', p, { passive: true });
      addEventListener('resize', p);
      addEventListener('mode', p);
      document.fonts.ready.then(p);
      setTimeout(p, 600);
    } else requestAnimationFrame(roda);
  }
}
