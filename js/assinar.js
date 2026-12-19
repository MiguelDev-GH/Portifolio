// ---------- assinaturas: o botão vira a palavra "Assinado", e o total vem do Redis pela API em api/ ----------
{
  // endereço do Worker (vazio deixaria a seção escondida). Para testar com a API local: localStorage.assinaApi = 'http://localhost:8787'
  const API_PADRAO = 'https://assinaturas.portifolio-390.workers.dev';
  const TX = {
    btn: ['Assinar', 'Sign'],
    sig: ['Assinado', 'Signed'],
    rotulo: ['Assinar o portfólio', 'Sign the portfolio'],
    rotuloJa: ['Você já assinou', 'You already signed'],
    ja: ['Você já assinou esse portfólio', 'You already signed this portfolio'],
    erro: ['Tente de novo', 'Try again'],
    zero: ['Ainda sem assinaturas', 'No signatures yet'],
    nota: ['Todo “assinado” daqui é um INCR ao Redis :)', 'Every “signed” here is an INCR to Redis :)'],
  };
  const guarda = {
    ler: (k) => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    por: (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
  };
  const API = guarda.ler('assinaApi') || API_PADRAO;
  const sec = $('#assinar'),
    area = sec.querySelector('.area'),
    msg = sec.querySelector('.msg'),
    cnt = sec.querySelector('.cnt'),
    nota = sec.querySelector('.nota');
  let total = null,
    ocupado = false,
    aviso = null,
    tMsg;

  const texto = (n) =>
    n === 0
      ? tr(TX.zero)
      : L
        ? `${n} ${n === 1 ? 'person' : 'people'} signed this portfolio`
        : `${n} ${n === 1 ? 'pessoa assinou' : 'pessoas assinaram'} este portfólio`;

  async function pede(metodo, rota) {
    if (!API) throw new Error('sem API');
    const r = await fetch(API + rota, { method: metodo, signal: AbortSignal.timeout(5000) });
    const dados = await r.json().catch(() => ({}));
    return { status: r.status, dados };
  }

  function mostra(chave, erro = false) {
    clearTimeout(tMsg);
    aviso = chave;
    msg.textContent = tr(TX[chave]);
    msg.classList.toggle('erro', erro);
    msg.classList.add('ve');
    tMsg = setTimeout(() => {
      msg.classList.remove('ve');
      aviso = null;
    }, 4000);
  }

  function pinta() {
    const feito = area.classList.contains('feito');
    area.querySelector('.lbl').textContent = tr(TX.btn);
    area.querySelector('.sig').textContent = tr(TX.sig);
    area.setAttribute('aria-label', tr(feito ? TX.rotuloJa : TX.rotulo));
    area.setAttribute('aria-disabled', feito);
    cnt.textContent = total === null ? '' : texto(total);
    nota.textContent = tr(TX.nota);
    if (aviso) msg.textContent = tr(TX[aviso]);
  }

  function assinado(animar) {
    area.classList.toggle('ja', !animar || calm);
    area.classList.add('feito');
    guarda.por('assinou', '1');
    pinta();
  }

  // o mesmo fluxo serve para o botão e para o comando do terminal
  async function assinar() {
    if (area.classList.contains('feito')) {
      mostra('ja');
      return { estado: 'ja', total };
    }
    if (ocupado) return { estado: 'erro', total };
    ocupado = true;
    area.classList.add('ocupado');
    try {
      const { status, dados } = await pede('POST', '/assinar');
      if (status !== 200) throw new Error(status);
      total = Number(dados.total) || 0;
      assinado(true);
      if (!dados.novo) mostra('ja');
      return { estado: dados.novo ? 'novo' : 'ja', total };
    } catch (e) {
      mostra('erro', true);
      return { estado: 'erro', total };
    } finally {
      ocupado = false;
      area.classList.remove('ocupado');
    }
  }

  async function lerTotal() {
    try {
      const { status, dados } = await pede('GET', '/total');
      if (status !== 200) return null;
      total = Number(dados.total) || 0;
      pinta();
      return total;
    } catch (e) {
      return null;
    }
  }

  // ao chegar perto do fim, a assinatura surge: sai do desfoque, ganha opacidade e sobe até o lugar, junto com a rolagem
  const palco = sec.querySelector('.palco');
  let pedido = 0;
  function surge() {
    pedido = 0;
    if (sec.hidden) return;
    const topo = sec.getBoundingClientRect().top;
    // onde Contato termina, a assinatura vai do transparente à cor normal, em vez de ser cortada reto
    palco.style.setProperty('--corte', Math.max(topo, -200) + 'px');
    if (calm) return;
    const v = Math.max(0, Math.min(1, (innerHeight - topo) / (innerHeight * 0.85))),
      p = v * v * (3 - 2 * v);
    palco.style.opacity = p;
    palco.style.transform = p < 1 ? `translateY(${(1 - p) * 56}px) scale(${0.94 + 0.06 * p})` : '';
    palco.style.filter = p < 1 ? `blur(${(1 - p) * 10}px)` : '';
  }
  const agenda = () => pedido || (pedido = requestAnimationFrame(surge));
  addEventListener('scroll', agenda, { passive: true });
  addEventListener('resize', agenda);

  area.addEventListener('click', assinar);
  window.assina = { assinar, total: lerTotal, texto };
  window.assinaTexto = pinta;

  if (guarda.ler('assinou')) assinado(false);
  pinta();
  lerTotal().then((n) => {
    if (n === null) return;
    sec.hidden = false;
    surge();
  });
}
