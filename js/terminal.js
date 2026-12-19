// ---------- modo terminal ----------
// Arquivos: ~/ABOUTME.md, ~/TECHNOLOGIES.md, ~/CONTACT.md e ~/projetos/<projeto>/ com README.md, <projeto>.ascii e github_link.txt
{
  const R = document.documentElement,
    tm = $('#tm'),
    rolo = tm.querySelector('.rolo'),
    sai = tm.querySelector('.hist'),
    form = tm.querySelector('form'),
    inp = tm.querySelector('input'),
    ata = tm.querySelector('.atalhos'),
    btm = $('#btm');
  const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
    MAIL = 'miguelchagasmaciel@gmail.com',
    GH = 'https://github.com/MiguelDev-GH',
    LI = 'https://www.linkedin.com/in/miguel-chagas-maciel';
  const t = (a, b) => (L ? b : a),
    casa = () => t('projetos', 'projects');
  let pasta = [],
    hist = [],
    hp = 0,
    aberto = false,
    indo = false,
    vivo = null,
    t0 = Date.now();
  const MASC =
    '<svg class="masc" viewBox="0 0 84 100" aria-hidden="true"><g class="tudo"><g class="p1"><path d="M32 66v18h-8"/></g><g class="p2"><path d="M56 66v18h-8"/></g><path d="M42 18V9"/><rect class="ant" x="37" y="0" width="10" height="8"/><path class="b1" d="M10 46l-8 8"/><path class="b2" d="M74 46l8 8"/><rect class="corpo" x="10" y="18" width="64" height="48" rx="9"/><path class="o" d="M25 34l10 8-10 8"/><path class="boca" d="M46 50h14"/><rect class="fala-b" x="47" y="40" width="12" height="11" rx="4"/></g></svg>';
  // ---- pastas e arquivos
  const liga = (p) => (p.links.find((l) => /github/i.test(l[0])) || [])[1];
  function arvore() {
    const pr = {};
    PROJECTS.forEach((p, i) => {
      const s = slug(i),
        d = { [s + '.ascii']: () => ascii(p), 'README.md': () => leia(p, i) };
      if (liga(p)) d['github_link.txt'] = () => elo(p);
      pr[s] = d;
    });
    return { 'ABOUTME.md': sobre, 'TECHNOLOGIES.md': tecno, 'CONTACT.md': contato, [casa()]: pr };
  }
  const eh = (n) => typeof n === 'object';
  function acha(cam) {
    let c = cam.trim(),
      p = /^[~/]/.test(c) ? [] : [...pasta];
    c = c.replace(/^~?\/?/, '');
    for (const q of c.split('/')) {
      if (!q || q === '.') continue;
      if (q === '..') {
        p.pop();
        continue;
      }
      p.push(q);
    }
    let n = arvore();
    const real = [];
    for (const q of p) {
      if (!eh(n)) return null;
      let k = Object.keys(n).find((k) => k.toLowerCase() === q.toLowerCase());
      if (!k && !real.length && /^(projetos|projects)$/i.test(q)) k = casa();
      if (!k) return null;
      real.push(k);
      n = n[k];
    }
    return { p: real, n };
  }
  const onde = (p) => '~' + (p.length ? '/' + p.join('/') : ''),
    ps = () => `<span class="ps"><b>miguel@portfolio</b>:${esc(onde(pasta))}$</span>`;
  // ---- escrever na tela
  const no = (html, cl = 'sai') => {
      const d = document.createElement('div');
      d.className = cl;
      d.innerHTML = html;
      [...d.children].forEach((e, i) => e.style.setProperty('--i', Math.min(i, 14)));
      sai.append(d);
      return d;
    },
    fim = () =>
      requestAnimationFrame(() => {
        const l = [...sai.querySelectorAll('.lin')].at(-1),
          b = rolo.scrollHeight - rolo.clientHeight;
        rolo.scrollTop = l ? Math.min(b, l.offsetTop - (innerWidth > 700 ? 84 : 88)) : b;
      }); // saída longa começa pelo topo
  const diz = (s, c = '') => no(`<p class="${c}">${s}</p>`),
    bt = (cmd, txt = cmd, c = '') =>
      `<button type="button" class="${c}" data-c="${esc(cmd)}">${esc(txt)}</button>`;
  const md = (arq, html) => {
    const d = no(`<article class="md"><span class="arq">${arq}</span>${html}</article>`);
    return d;
  };
  function leia(p, i) {
    const s = slug(i),
      u = liga(p),
      b = '~/' + casa() + '/' + s + '/';
    md(
      'README.md',
      `<h1>${esc(tr(p.name))}</h1><p class="tx">${esc(tr(p.lead))}</p><dl><div><dt>${tr(UI.role)}</dt><dd>${esc(tr(p.role))}</dd></div>${p.draft ? `<div><dt>${tr(UI.state)}</dt><dd>${tr(UI.draftT)}</dd></div>` : ''}<div><dt>${tr(UI.stack)}</dt><dd class="etq">${p.stack
        .split(/,\s*/)
        .map((x) => `<span>${esc(x)}</span>`)
        .join(
          '',
        )}</dd></div></dl><div class="acoes">${bt('cat ' + b + s + '.ascii', t('ver desenho', 'see drawing'))}${u ? `<a href="${u}" target="_blank" rel="noopener">GitHub</a>` : ''}</div>`,
    );
  }
  const elo = (p) => diz(`<a href="${liga(p)}" target="_blank" rel="noopener">${liga(p)}</a>`);
  const frase = (k) => (L ? EN : PT)[k];
  function sobre() {
    md(
      'ABOUTME.md',
      `<h1>Miguel Chagas Maciel</h1>${['a1', 'a2', 'a3'].map((k) => `<p class="tx">${esc(frase(k))}</p>`).join('')}<h2>${t('Linha do tempo', 'Timeline')}</h2><ol class="tt">${TIME.map(([d, a, b]) => `<li><time>${L ? d.replace(/^[a-z]+/, (m) => MONTH[m]) : d}</time><div>${tr(a)}<small>${tr(b)}</small></div></li>`).join('')}</ol>`,
    );
  }
  function tecno() {
    md(
      'TECHNOLOGIES.md',
      `<h1>${t('Tecnologias', 'Technologies')}</h1><div class="tec">${KIT.map(([h, x, s]) => `<div><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${s}</svg><h3>${tr(h)}</h3><p>${tr(x)}</p></div>`).join('')}</div>`,
    );
  }
  function contato() {
    md(
      'CONTACT.md',
      `<h1>${t('Contato', 'Contact')}</h1><a class="mel" href="mailto:${MAIL}">${MAIL}</a><div class="acoes"><button type="button" data-copia>${t('Copiar e-mail', 'Copy email')}</button><a href="${GH}" target="_blank" rel="noopener">GitHub</a><a href="${LI}" target="_blank" rel="noopener">LinkedIn</a></div>`,
    );
  }
  // ---- animações: só a última roda; rodar outro cat, digitar Ctrl+C ou sair congela a anterior
  const para = () => {
    vivo = null;
    sai.querySelectorAll('[data-para]').forEach((b) => (b.closest('p').textContent = t('parado', 'stopped')));
  };
  function anima(cv, quadro, ms) {
    sai.querySelectorAll('[data-para]').forEach((b) => {
      if (!b.closest('.sai').contains(cv)) b.closest('p').textContent = t('parado', 'stopped');
    });
    const eu = (vivo = {});
    let ult = 0;
    const r = (n) => {
      if (vivo !== eu || !aberto) return;
      if (n - ult > ms) {
        const b = cv.getBoundingClientRect();
        if (b.bottom > 0 && b.top < innerHeight) quadro(n);
        ult = n;
      }
      requestAnimationFrame(r);
    };
    if (calm) quadro(performance.now() + 700);
    else requestAnimationFrame(r);
  }
  function ascii(p) {
    const d = no(
        `<canvas class="asc" role="img" aria-label="${esc(tr(p.name))}"></canvas>` +
          (calm
            ? ''
            : `<p class="fr">${t('em loop. ', 'looping. ')}<button type="button" data-para>${t('parar', 'stop')}</button>${t(' ou Ctrl+C', ' or Ctrl+C')}</p>`),
      ),
      cv = d.firstChild,
      A = fazAscii(cv, () => p.id);
    A.size();
    A.nasce(calm ? -1e4 : performance.now());
    anima(cv, A.draw, 38);
  }
  function chuva() {
    const d = no('<canvas class="chuva" aria-hidden="true"></canvas>'),
      cv = d.firstChild,
      x = cv.getContext('2d'),
      D = Math.min(devicePixelRatio || 1, 2),
      W = cv.clientWidth,
      H = cv.clientHeight,
      c = 14,
      S = '{}<>/[]();#*+=!?01&%$',
      N = Math.ceil(W / c),
      y = Array.from({ length: N }, () => -Math.random() * H),
      v = y.map(() => 3 + Math.random() * 7);
    cv.width = W * D;
    cv.height = H * D;
    x.scale(D, D);
    x.font = '500 14px "IBM Plex Mono",monospace';
    anima(
      cv,
      () => {
        x.clearRect(0, 0, W, H);
        x.fillStyle = getComputedStyle(cv).color;
        for (let i = 0; i < N; i++) {
          y[i] += v[i];
          if (y[i] > H + 170) y[i] = -20;
          for (let k = 0; k < 11; k++) {
            const Y = Math.floor(y[i] / c - k) * c;
            if (Y < 0 || Y > H) continue;
            x.globalAlpha = (1 - k / 11) * (k ? 0.55 : 1);
            x.fillText(
              S[Math.abs(Math.floor(Math.sin(i * 91 + Y * 7 + (k ? 0 : y[i])) * 997)) % S.length],
              i * c,
              Y,
            );
          }
        }
        x.globalAlpha = 1;
      },
      45,
    );
  }
  const FF = `<div class="ff"><pre data-t="ff"><span class="m1">MIGUELMIGUE</span>                <span class="m1">UELMIGUELMI</span>
<span class="m1">IGUELMIGUELM</span>              <span class="m1">UELMIGUELMIG</span>
<span class="m1">GUELMIGUELMIG</span>            <span class="m1">UELMIGUELMIGU</span>
<span class="m1">UELMIGUELMIGUE</span>          <span class="m1">UELMIGUELMIGUE</span>
<span class="m1">ELMIGUELMIGUELM</span>        <span class="m1">UELMIGUELMIGUEL</span>
<span class="m1">LMIGUELMI</span> <span class="m1">UELMIG</span>      <span class="m1">UELMIG</span>  <span class="m1">LMIGUELM</span>
<span class="m1">MIGUELMIG</span>  <span class="m1">LMIGUE</span>    <span class="m1">UELMIG</span>   <span class="m1">MIGUELMI</span>
<span class="m1">IGUELMIGU</span>   <span class="m1">IGUELMIGUELMIG</span>    <span class="m1">IGUELMIG</span>
<span class="m1">GUELMIGUE</span>    <span class="m1">UELMIGUELMIG</span>     <span class="m1">GUELMIGU</span>
<span class="m1">UELMIGUEL</span>     <span class="m1">LMIGUELMIG</span>      <span class="m1">UELMIGUE</span>
<span class="m1">ELMIGUELM</span>      <span class="m1">IGUELMIG</span>       <span class="m1">ELMIGUEL</span>




<span class="m2">10101010</span>   <span class="m3">=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{</span>
<span class="m2">01010101</span>   <span class="m3">;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;</span>
<span class="m2">10101010</span>   <span class="m3">{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/</span>
<span class="m2">01010101</span>   <span class="m3">&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+</span>
<span class="m2">10101010</span>   <span class="m3">/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;</span>
<span class="m2">01010101</span>   <span class="m3">+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}</span>
<span class="m2">10101010</span>   <span class="m3">&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=</span>
<span class="m2">01010101</span>   <span class="m3">}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;</span>
<span class="m2">10101010</span>   <span class="m3">=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{</span>
<span class="m2">01010101</span>   <span class="m3">;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;</span>
<span class="m2">10101010</span>   <span class="m3">{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/;&lt;&gt;=+{}/</span></pre><div><p data-t="ff" data-d="0.00"><b>miguel</b><span class="d">@</span><b>archlinux</b></p><p data-t="ff" data-d="0.00"><span class="d">----------------</span></p><p data-t="ff" data-d="0.00"><span class="d">OS:</span> Arch Linux (Omarchy)</p><p data-t="ff" data-d="0.00"><span class="d">Host:</span> Brasília, Brazil</p><p data-t="ff" data-d="0.00"><span class="d">Kernel:</span> Software Engineering</p><p data-t="ff" data-d="0.00"><span class="d">Uptime:</span> in tech since 2022</p><p data-t="ff" data-d="0.00"><span class="d">WM:</span> Hyprland</p><p data-t="ff" data-d="0.00"><span class="d">Theme:</span> Black and white</p><p data-t="ff" data-d="0.00"><span class="d">Font:</span> IBM Plex Mono</p><p data-t="ff" data-d="0.00"><span class="d">Locale:</span> pt_BR (native), en_US</p><p data-t="ff" data-d="0.00"><span class="tons"><i style="background:#fff"></i><i style="background:#b8b8b8"></i><i style="background:#8f8f8f"></i><i style="background:#5c5c5c"></i><i style="background:#333"></i></span></p></div></div>`;
  // ---- comandos
  const AJ = () => [
    [
      t('arquivos', 'files'),
      [
        ['ls', t('lista a pasta', 'lists the folder')],
        ['cd ' + casa(), t('entra em uma pasta; cd .. volta', 'enters a folder; cd .. goes back')],
        ['cat ABOUTME.md', t('abre um arquivo', 'opens a file')],
        ['tree', t('mostra tudo que existe aqui', 'shows everything in here')],
        ['pwd', t('diz onde você está', 'tells where you are')],
      ],
    ],
    [
      t('atalhos', 'shortcuts'),
      [
        ['open omni', t('abre o GitHub de um projeto', 'opens a project on GitHub')],
        ['whoami', t('quem é você', 'who you are')],
        ['fastfetch', t('ficha do sistema', 'system info')],
        ['theme', t('troca claro e escuro', 'switches light and dark')],
        ['lang', t('muda para inglês', 'switches to Portuguese')],
        ['history', t('o que você já digitou', 'what you have typed')],
        [t('assinar', 'sign'), t('assina o portfólio', 'signs the portfolio')],
        [t('assinaturas', 'signatures'), t('quantas pessoas assinaram', 'how many people signed')],
        ['clear', t('limpa a tela', 'clears the screen')],
      ],
    ],
    [
      t('diversão', 'fun'),
      [
        ['rain', t('chuva de símbolos', 'symbol rain')],
        ['say ' + t('oi', 'hi'), t('o mascote repete', 'the mascot repeats it')],
        ['sudo ' + t('contratar miguel', 'hire miguel'), t('experimente', 'give it a try')],
      ],
    ],
    [t('sair', 'leave'), [['exit', t('volta para o site', 'goes back to the site')]]],
  ];
  const CMD = {
    help() {
      no(
        '<div class="cmds">' +
          AJ()
            .map(([h, l]) => `<h4>${h}</h4>` + l.map(([c, d]) => bt(c) + `<span>${d}</span>`).join(''))
            .join('') +
          '</div>',
      );
    },
    ls(a) {
      const q = a.filter((x) => x[0] !== '-')[0] || '.',
        r = acha(q);
      if (!r) return nada('ls', q);
      if (!eh(r.n)) return diz(esc(r.p.at(-1)));
      const b = onde(r.p) + '/';
      no(
        '<div class="ls">' +
          (a.some((x) => /^-\w*a/.test(x)) ? bt('cat .segredo', '.segredo') : '') +
          Object.entries(r.n)
            .map(([k, v]) => bt((eh(v) ? 'cd ' : 'cat ') + b + k, eh(v) ? k + '/' : k, eh(v) ? 'dir' : ''))
            .join('') +
          '</div>',
      );
    },
    cd(a) {
      const q = a[0] || '~',
        r = acha(q);
      if (!r) return nada('cd', q);
      if (!eh(r.n)) return diz('cd: ' + esc(q) + t(': é um arquivo, use cat', ': is a file, use cat'));
      pasta = r.p;
      prompt();
      CMD.ls([]);
    },
    cat(a) {
      if (!a.length) return diz(t('Qual arquivo? Exemplo: ', 'Which file? Example: ') + bt('cat README.md'));
      for (const q of a) {
        if (/^\.?segredo$/i.test(q)) {
          diz(
            t(
              'Você achou o arquivo escondido. Curiosidade é metade do trabalho.',
              'You found the hidden file. Curiosity is half the job.',
            ),
          );
          continue;
        }
        const r = acha(q);
        if (!r) nada('cat', q);
        else if (eh(r.n)) diz('cat: ' + esc(q) + t(': é uma pasta, use cd', ': is a folder, use cd'));
        else r.n();
      }
    },
    pwd() {
      diz(esc(onde(pasta).replace('~', '/home/miguel')));
    },
    tree() {
      const l = [],
        v = (n, pre, b) => {
          const k = Object.keys(n);
          k.forEach((x, i) => {
            const u = i === k.length - 1,
              d = eh(n[x]);
            l.push(
              `<div><i>${pre}${u ? '└─ ' : '├─ '}</i>${bt((d ? 'cd ' : 'cat ') + b + x, d ? x + '/' : x)}</div>`,
            );
            if (d) v(n[x], pre + (u ? '   ' : '│  '), b + x + '/');
          });
        };
      v(arvore(), '', '~/');
      no('<div class="arv"><div>~</div>' + l.join('') + '</div>');
    },
    open(a) {
      const q = (a[0] || '').toLowerCase(),
        i = PROJECTS.findIndex((p, k) => slug(k) === q || p.id === q);
      if (/^(github|linkedin)$/.test(q)) {
        const u = q === 'github' ? GH : LI;
        window.open(u, '_blank', 'noopener');
        return diz(`<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
      }
      if (i < 0)
        return diz(
          t('Qual projeto? ', 'Which project? ') +
            PROJECTS.map((p, k) => liga(p) && bt('open ' + slug(k), slug(k)))
              .filter(Boolean)
              .join('  '),
        );
      const u = liga(PROJECTS[i]);
      if (!u) return diz(t('Esse projeto ainda não tem link.', 'This project has no link yet.'));
      window.open(u, '_blank', 'noopener');
      elo(PROJECTS[i]);
    },
    whoami() {
      diz(t('visitante curioso, seja bem-vindo', 'curious visitor, welcome'));
    },
    fastfetch() {
      no(FF);
    },
    theme() {
      $('#mode').click();
    },
    lang() {
      lang(L ? 0 : 1);
      textos();
      diz(t('Agora em português.', 'Now in English.'));
    },
    history() {
      no(
        hist
          .map((h, i) => `<p><span class="fr">${String(i + 1).padStart(3)}</span>  ${bt(h)}</p>`)
          .join('') || '<p></p>',
        'sai ls-h',
      );
    },
    clear() {
      vivo = null;
      sai.textContent = '';
    },
    rain: chuva,
    say(a) {
      recado(esc(a.join(' ') || '...'), true);
    },
    echo(a) {
      diz(esc(a.join(' ')));
    },
    date() {
      diz(new Date().toLocaleString(L ? 'en-US' : 'pt-BR', { dateStyle: 'full', timeStyle: 'short' }));
    },
    uptime() {
      const m = Math.floor((Date.now() - t0) / 60000);
      diz(
        t(
          `você está aqui há ${m < 1 ? 'menos de um minuto' : m + (m > 1 ? ' minutos' : ' minuto')}`,
          `you have been here for ${m < 1 ? 'less than a minute' : m + (m > 1 ? ' minutes' : ' minute')}`,
        ),
      );
    },
    npm(a) {
      diz(
        a.join(' ') === 'run dev'
          ? t('Já está rodando. Você está dentro dele.', 'Already running. You are inside it.')
          : 'npm: run dev',
      );
    },
    vim() {
      diz(
        t(
          'Melhor não. Muita gente entrou e nunca mais saiu.',
          'Better not. Many went in and never came out.',
        ),
      );
    },
    rm() {
      diz(
        t('Permissão negada. Deu trabalho fazer isto aqui.', 'Permission denied. This took a lot of work.'),
      );
    },
    sudo(a) {
      if (/^(contratar|hire) miguel$/i.test(a.join(' '))) {
        diz(t('Permissão concedida. Abrindo CONTACT.md', 'Permission granted. Opening CONTACT.md'));
        return contato();
      }
      diz(
        t('Você não está na lista de administradores. Tente ', 'You are not in the sudoers file. Try ') +
          bt('sudo ' + t('contratar miguel', 'hire miguel')),
      );
    },
    async assinar() {
      const r = window.assina && (await assina.assinar());
      if (!r || r.estado === 'erro') semServidor();
      else if (r.estado === 'ja') diz(t('Você já assinou esse portfólio', 'You already signed this portfolio'));
      else diz(t('Obrigado por assinar. ', 'Thanks for signing. ') + assina.texto(r.total));
      fim();
    },
    async assinaturas() {
      const n = window.assina ? await assina.total() : null;
      n === null ? semServidor() : diz(assina.texto(n));
      fim();
    },
    exit: fecha,
  };
  const semServidor = () =>
    diz(t('Não consegui falar com o servidor agora', "Couldn't reach the server right now"), 'erro');
  const APE = {
    ajuda: 'help',
    '?': 'help',
    man: 'help',
    dir: 'ls',
    limpar: 'clear',
    cls: 'clear',
    sair: 'exit',
    quit: 'exit',
    logout: 'exit',
    tema: 'theme',
    idioma: 'lang',
    neofetch: 'fastfetch',
    abrir: 'open',
    sign: 'assinar',
    signatures: 'assinaturas',
    less: 'cat',
    more: 'cat',
    bat: 'cat',
    chuva: 'rain',
    matrix: 'rain',
    cmatrix: 'rain',
    cowsay: 'say',
    diga: 'say',
    nvim: 'vim',
    nano: 'vim',
    historico: 'history',
  };
  const nada = (c, q) => diz(`${c}: ${esc(q)}${t(': não existe aqui. ', ': not found here. ')}${bt('ls')}`);
  function roda(raw) {
    const l = raw.trim();
    sai.insertAdjacentHTML('beforeend', `<div class="lin">${ps()}<span>${esc(l)}</span></div>`);
    tchau();
    if (!l) return fim();
    hist.push(l);
    hp = hist.length;
    const [c0, ...a] = l.split(/\s+/),
      c = norm(c0),
      k = Object.hasOwn(APE, c) ? APE[c] : c;
    if (Object.hasOwn(CMD, k)) CMD[k](a);
    else {
      const r = acha(l);
      if (r) (eh(r.n) ? CMD.cd : CMD.cat)([l]);
      else {
        const s = Object.keys(CMD)
          .map((x) => [dist(c, x), x])
          .sort((p, q) => p[0] - q[0])[0];
        diz(
          esc(c0) +
            t(': comando não encontrado. ', ': command not found. ') +
            (s[0] <= 2 ? t('Você quis dizer ', 'Did you mean ') + bt(s[1]) + '?' : bt('help')),
        );
      }
    }
    fim();
  }
  // ---- mascote: só aparece na entrada (e no say)
  let some;
  function recado(txt, solto) {
    const d = no(`<div class="recado">${MASC}<div class="balao"></div></div>`),
      r = d.firstChild,
      b = r.lastChild,
      m = r.firstChild;
    d.firstChild.style.animation = 'none';
    const fala = () => {
      let i = 0;
      m.classList.add('fala');
      const s = (b.dataset.s = txt.replace(/<[^>]+>/g, '')),
        q = setInterval(
          () => {
            i++;
            b.textContent = s.slice(0, i);
            if (i >= s.length) {
              clearInterval(q);
              m.classList.remove('fala');
              m.classList.add('oi');
              b.innerHTML = txt;
              setTimeout(() => m.classList.remove('oi'), 1300);
            }
          },
          calm ? 0 : 26,
        );
    };
    if (solto) {
      fala();
      fim();
    }
    return { r, m, fala };
  }
  function tchau() {
    sai.querySelectorAll('.recado:not(.foi)').forEach((r) => {
      r.classList.add('foi');
      setTimeout(() => {
        r.querySelector('.masc')?.remove();
        r.querySelector('.balao').style.cssText = 'border-color:transparent;padding-left:0;min-height:0';
        r.style.gap = 0;
        r.classList.add('so');
      }, 450);
    });
    clearTimeout(some);
  }
  // ---- textos e atalhos
  function prompt() {
    form.querySelector('label').innerHTML = ps();
  }
  function textos() {
    prompt();
    inp.setAttribute('aria-label', t('Digite um comando', 'Type a command'));
    btm.setAttribute('aria-label', t('Modo Terminal', 'Terminal Mode'));
    ata.innerHTML = [
      'help',
      'ls',
      'cd ~/' + casa(),
      'cat ~/ABOUTME.md',
      'cat ~/TECHNOLOGIES.md',
      'cat ~/CONTACT.md',
      'clear',
      'exit',
    ]
      .map((c) => bt(c, c.replace('~/', ''), c === 'exit' ? 'fixo' : ''))
      .join('');
    barra();
  }
  // barrinha dos atalhos: só aparece quando eles não cabem na largura
  function barra() {
    const m = ata.scrollWidth - ata.clientWidth,
      pe = ata.parentNode;
    pe.classList.toggle('rola', m > 4);
    pe.style.setProperty('--p', m > 0 ? Math.min(1, Math.max(0, ata.scrollLeft / m)) : 0);
    pe.style.setProperty('--t', (ata.clientWidth / ata.scrollWidth) * 100 + '%');
  }
  ata.addEventListener('scroll', barra, { passive: true });
  new ResizeObserver(barra).observe(ata);
  document.fonts.ready.then(barra);
  textos();
  $('#lang').addEventListener('click', () => setTimeout(textos, 700));
  tm.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]');
    if (b) {
      roda(b.dataset.c);
      if (matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true });
      return;
    }
    const pa = e.target.closest('[data-para]');
    if (pa) {
      vivo = null;
      pa.closest('p').textContent = t('parado', 'stopped');
      return;
    }
    if (e.target.closest('[data-copia]')) {
      const k = e.target.closest('[data-copia]');
      navigator.clipboard.writeText(MAIL).then(
        () => (k.textContent = t('Copiado', 'Copied')),
        () => (k.textContent = t('Selecione o e-mail para copiar', 'Select the email to copy it')),
      );
      return;
    }
    if (!e.target.closest('a,button,input') && !String(getSelection())) inp.focus({ preventScroll: true });
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = inp.value;
    inp.value = '';
    roda(v);
  };
  inp.onkeydown = (e) => {
    if (e.key === 'ArrowUp' && hp > 0) {
      e.preventDefault();
      inp.value = hist[--hp];
    } else if (e.key === 'ArrowDown' && hp < hist.length) {
      e.preventDefault();
      inp.value = hist[++hp] || '';
    } else if (e.key === 'Tab' && !e.shiftKey && inp.value.trim()) {
      e.preventDefault();
      completa();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      CMD.clear();
    } else if (
      e.ctrlKey &&
      e.key.toLowerCase() === 'c' &&
      !String(getSelection()) &&
      inp.selectionStart === inp.selectionEnd
    ) {
      e.preventDefault();
      para();
      sai.insertAdjacentHTML('beforeend', `<div class="lin">${ps()}<span>${esc(inp.value)}^C</span></div>`);
      inp.value = '';
      fim();
    }
  };
  function completa() {
    const v = inp.value,
      i = v.lastIndexOf(' ') + 1,
      q = v.slice(i),
      pr = i === 0;
    let op;
    if (pr)
      op = Object.keys(CMD)
        .filter((c) => c.startsWith(q.toLowerCase()))
        .map((c) => c + ' ');
    else {
      const k = q.lastIndexOf('/') + 1,
        r = acha(k ? q.slice(0, k) : '.');
      op =
        r && eh(r.n)
          ? Object.entries(r.n)
              .filter(([n]) => n.toLowerCase().startsWith(q.slice(k).toLowerCase()))
              .map(([n, x]) => q.slice(0, k) + n + (eh(x) ? '/' : ''))
          : [];
    }
    if (!op.length) return;
    let c = op[0];
    for (const o of op) while (!o.toLowerCase().startsWith(c.toLowerCase())) c = c.slice(0, -1);
    inp.value = v.slice(0, i) + (op.length === 1 ? op[0] : c);
    if (op.length > 1 && c === q) {
      sai.insertAdjacentHTML('beforeend', `<div class="lin">${ps()}<span>${esc(v)}</span></div>`);
      no('<p class="ap">' + op.map(esc).join('   ') + '</p>');
      fim();
    }
  }
  // ---- entrar e sair
  const alt = () => {
    if (aberto && window.visualViewport) tm.style.setProperty('--alt', visualViewport.height + 'px');
  };
  window.visualViewport?.addEventListener('resize', () => {
    alt();
    fim();
  });
  const DICA = () =>
    t('Digite help para acessar os comandos', 'Type help to see the commands').replace('help', bt('help'));
  function pronto() {
    R.classList.remove('indo');
    R.classList.add('tty');
    window.modoTTY = true;
    indo = false;
    if (matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true });
  }
  function abre() {
    if (aberto || indo || $('#veil') || turning || censoring) return;
    indo = aberto = true;
    abreMenu(false);
    vivo = null;
    pasta = [];
    sai.textContent = '';
    textos();
    document.documentElement.style.overflow = 'hidden';
    $$('main').forEach((e) => (e.inert = true));
    tm.inert = false;
    const de = btm.getBoundingClientRect();
    R.classList.add('indo');
    alt();
    rolo.scrollTop = 0;
    const rec = recado(DICA());
    if (calm) {
      pronto();
      rec.fala();
      return;
    }
    // o mascote nasce do botão, pula até a borda direita e volta flutuando, sem pernas, puxando o terminal por cima do site;
    // as pernas só saem quando ele pousa no terminal
    const alvo = rec.m.getBoundingClientRect(),
      lw = alvo.width,
      v = document.createElement('div');
    v.id = 'voo';
    v.innerHTML = MASC;
    const m = v.firstChild,
      bo = document.createElement('div');
    m.classList.add('voa');
    bo.id = 'borda';
    bo.setAttribute('aria-hidden', 'true');
    document.body.append(bo, v);
    rec.r.style.visibility = 'hidden';
    const W = innerWidth,
      H = innerHeight,
      x0 = de.left + de.width / 2 - lw / 2,
      y0 = de.top - alvo.height / 2,
      chao = Math.max(alvo.top, H * 0.55),
      xd = W - lw - 6,
      S = '{}<>/[]();#*+=!?01',
      T1 = 720,
      T2 = W < 700 ? 1250 : 1650,
      T3 = 420,
      ini = performance.now();
    tm.style.clipPath = `inset(0 0 0 ${W}px)`;
    let tk = 0;
    const es = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
      q = (n) => {
        const a = n - ini;
        let x,
          y,
          r = 0,
          e = 1,
          bx = W;
        if (a < T1) {
          const k = a / T1;
          x = x0 + (xd - x0) * es(k);
          y = y0 + (chao - y0) * k * k - Math.sin(k * Math.PI) * H * 0.16;
          r = Math.sin(k * Math.PI) * 14;
          e = 0.35 + 0.65 * Math.min(1, k * 2.2);
        } else if (a < T1 + T2) {
          const k = (a - T1) / T2,
            z = k * k * (3 - 2 * k);
          x = xd + (alvo.left - xd) * z;
          y = chao;
          bx = (x + lw * 0.97) * (1 - Math.max(0, z - 0.86) / 0.14);
        } else {
          const k = Math.min(1, (a - T1 - T2) / T3);
          m.classList.remove('voa'); // pousa: as pernas saem do corpo
          x = alvo.left;
          y = chao + (alvo.top - chao) * es(k) - Math.sin(k * Math.PI) * 50;
          bx = 0;
        }
        v.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${e})`;
        tm.style.clipPath = `inset(0 0 0 ${Math.max(0, bx)}px)`;
        bo.style.transform = `translateX(${bx > 0 ? bx - 26 : -60}px)`;
        bo.style.visibility = a < T1 ? 'hidden' : '';
        if (n - tk > 60) {
          tk = n;
          bo.textContent = Array.from(
            { length: Math.ceil(H / 16) },
            () => S[(Math.random() * S.length) | 0],
          ).join('\n');
        }
        if (a < T1 + T2 + T3) return requestAnimationFrame(q);
        v.remove();
        bo.remove();
        tm.style.clipPath = '';
        rec.r.style.visibility = '';
        pronto();
        rec.fala();
        some = setTimeout(tchau, 9000);
      };
    requestAnimationFrame(q);
  }
  function fecha() {
    if (!aberto || indo) return;
    vivo = null;
    tchau();
    const f = () => {
      aberto = indo = false;
      R.classList.remove('tty', 'indo');
      tm.inert = true;
      tm.style.clipPath = '';
      document.documentElement.style.overflow = '';
      $$('main').forEach((e) => (e.inert = false));
      render();
      dispatchEvent(new Event('resize'));
      btm.focus({ preventScroll: true });
    };
    inp.blur();
    if (calm) {
      window.modoTTY = false;
      return f();
    }
    indo = true;
    R.classList.remove('tty');
    R.classList.add('indo');
    window.modoTTY = false;
    tm.animate(
      { clipPath: ['inset(0)', 'inset(0 0 0 100%)'] },
      { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' },
    ).finished.then((a) => {
      f();
      a.cancel();
    });
  }
  btm.onclick = abre;
  $('.logo').addEventListener('click', (e) => {
    if (aberto) {
      e.preventDefault();
      fecha();
    }
  });
  window.__tty = { abre, fecha, roda };
}
