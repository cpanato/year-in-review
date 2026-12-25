(() => {
  'use strict';

  const C = window.YIR || {};
  const ANO = Number(C.ano) || new Date().getFullYear();
  const PROXIMO = Number(C.proximoAno) || ANO + 1;
  const DURACAO = Number(C.duracaoPadrao) || 6500;
  let nome = (new URLSearchParams(location.search).get('nome') ?? C.nome ?? '').trim().slice(0, 40);
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (s) => document.querySelector(s);
  const story = $('#story');
  const botaoSom = $('#som');

  /* ---------- Idioma ---------- */

  const INTERFACE = {
    pt: { local: 'pt-BR', nome: 'Português', titulo: 'Retrospectiva {ano}', idioma: 'Idioma', pergunta: 'Como você se chama? (opcional)', som: 'Som', video: 'Vídeo', continuar: 'Continuar', compartilhar: 'Compartilhar', denovo: 'Ver de novo', comecar: 'Começar', dica: 'Toque para avançar, segure para pausar', semVideo: 'Não foi possível carregar o vídeo.', tocar: 'Tocar vídeo', tempo: ['dias', 'horas', 'min', 'seg'], ligarSom: 'Toque no alto-falante para ligar o som', copiado: 'Link copiado!', copie: 'Copie o link na barra de endereço' },
    en: { local: 'en-US', nome: 'English', titulo: '{ano} in Review', idioma: 'Language', pergunta: 'What\'s your name? (optional)', som: 'Sound', video: 'Video', continuar: 'Continue', compartilhar: 'Share', denovo: 'Watch again', comecar: 'Start', dica: 'Tap to continue, hold to pause', semVideo: 'The video could not be loaded.', tocar: 'Play video', tempo: ['days', 'hours', 'min', 'sec'], ligarSom: 'Tap the speaker to turn on sound', copiado: 'Link copied!', copie: 'Copy the link from the address bar' },
    es: { local: 'es', nome: 'Español', titulo: 'Resumen de {ano}', idioma: 'Idioma', pergunta: '¿Cómo te llamas? (opcional)', som: 'Sonido', video: 'Video', continuar: 'Continuar', compartilhar: 'Compartir', denovo: 'Ver de nuevo', comecar: 'Empezar', dica: 'Toca para avanzar, mantén presionado para pausar', semVideo: 'No se pudo cargar el video.', tocar: 'Reproducir video', tempo: ['días', 'horas', 'min', 's'], ligarSom: 'Toca el altavoz para activar el sonido', copiado: '¡Enlace copiado!', copie: 'Copia el enlace de la barra de direcciones' },
  };
  const pedidos = [new URLSearchParams(location.search).get('lang'), ...(navigator.languages || [navigator.language])];
  const idioma = pedidos.map((l) => String(l || '').slice(0, 2).toLowerCase()).find((l) => Object.hasOwn(INTERFACE, l)) || 'pt';
  const ui = INTERFACE[idioma];
  document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : idioma;

  // Aceita um valor só ou um por idioma: { pt, en, es }
  const traduzir = (v) => (v && typeof v === 'object' ? v[idioma] ?? v.pt : v);

  // Sem nome, "Que ano,\n{nome}!" vira "Que ano!"
  function preencher(txt) {
    const s = String(traduzir(txt) ?? '').replaceAll('{ano}', String(ANO)).replaceAll('{proximoAno}', String(PROXIMO));
    return nome ? s.replaceAll('{nome}', () => nome) : s.replace(/[,\s]*\{nome\}/g, '');
  }

  function el(tag, classe, texto) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  }

  function botao(texto, classe, acao) {
    const b = el('button', `btn ${classe}`.trim(), texto);
    b.type = 'button';
    b.addEventListener('click', acao);
    return b;
  }

  /* ---------- Montagem dos slides ---------- */

  const montar = () => (C.slides || []).map((bruto) => {
    const s = { ...bruto, src: traduzir(bruto.src), youtube: traduzir(bruto.youtube), poster: traduzir(bruto.poster), legendas: traduzir(bruto.legendas) };
    const tema = s.tema || 'violeta';
    const sec = el('section', `slide tipo-${s.tipo} tema-${tema}`);
    const blobs = el('div', 'blobs');
    blobs.append(el('span'), el('span'), el('span'));
    const corpo = el('div', 'conteudo');
    sec.append(blobs);
    if (s.marca) {
      const marca = el('div', 'marca', preencher(s.marca));
      marca.setAttribute('aria-hidden', 'true');
      sec.append(marca);
    }
    sec.append(corpo);

    const tela = { s, tema, sec, contadores: [] };
    let atraso = 0.15;
    const entra = (n, passo = 0.18) => {
      n.classList.add('reveal');
      n.style.setProperty('--d', `${atraso.toFixed(2)}s`);
      atraso += passo;
      return n;
    };

    if (s.kicker) corpo.append(entra(el('p', 'kicker', preencher(s.kicker))));
    if (s.titulo && s.tipo !== 'final') {
      const h = el('h2', 'titulo');
      preencher(s.titulo).split('\n').forEach((l) => h.append(entra(el('span', 'linha', l))));
      corpo.append(h);
    }

    let acoes = null;

    if (s.tipo === 'numeros') {
      const lista = el('ul', 'numeros');
      (s.itens || []).forEach((it) => {
        const li = el('li');
        const v = el('span', 'valor', preencher(it.valor));
        if (typeof it.valor === 'number') {
          tela.contadores.push({ no: v, alvo: it.valor, sufixo: preencher(it.sufixo), atraso: atraso * 1000 });
        }
        li.append(v, el('span', 'rotulo', preencher(it.rotulo)));
        lista.append(entra(li, 0.45));
      });
      corpo.append(lista);
    }

    if (s.tipo === 'video') {
      const quadro = el('div', 'quadro');
      if (s.youtube) {
        const f = el('iframe');
        f.title = preencher(s.titulo) || ui.video;
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        tela.iframe = f;
        quadro.append(f);
      } else {
        const v = el('video');
        v.playsInline = true;
        v.preload = 'auto';
        if (s.poster) v.poster = s.poster;
        v.addEventListener('ended', () => { if (atual === tela) avancar(); });
        v.addEventListener('error', () => {
          tela.falhou = true;
          quadro.classList.add('sem-video');
          console.error('Vídeo não carregou:', s.src, v.error?.message);
        });
        // Se o navegador não deixar tocar sozinho, aparece um botão.
        tela.tocar = botao(ui.tocar, 'tocar', () => { iniciarVideo(tela); });
        tela.tocar.hidden = true;
        v.addEventListener('playing', () => { tela.tocar.hidden = true; });
        v.src = s.src;
        if (s.legendas) {
          const faixa = el('track');
          faixa.kind = 'subtitles';
          faixa.srclang = idioma;
          faixa.label = ui.nome;
          faixa.src = s.legendas;
          faixa.default = true;
          v.append(faixa);
          faixa.track.mode = 'showing';
        }
        tela.video = v;
        quadro.append(v, el('div', 'espera', ui.semVideo), tela.tocar);
      }
      corpo.append(entra(quadro));
      acoes = el('div', 'acoes');
      acoes.append(botao(ui.continuar, 'vazado', () => avancar()));
    }

    if (s.tipo === 'desafio') {
      const chave = `desafio-${ANO}`;
      let feitos = [];
      try { feitos = JSON.parse(localStorage.getItem(chave)) || []; } catch { /* armazenamento bloqueado */ }
      const lista = el('ul', 'desafio');
      (s.itens || []).forEach((it, i) => {
        const b = el('button', 'tarefa');
        b.type = 'button';
        b.append(el('span', 'caixa'), el('span', '', preencher(it)));
        b.setAttribute('aria-pressed', String(!!feitos[i]));
        b.addEventListener('click', () => {
          feitos[i] = !feitos[i];
          b.setAttribute('aria-pressed', String(feitos[i]));
          try { localStorage.setItem(chave, JSON.stringify(feitos)); } catch { /* armazenamento bloqueado */ }
          if (feitos[i] && s.itens.every((_, k) => feitos[k])) avisar(preencher(s.completo));
        });
        const li = el('li');
        li.append(b);
        lista.append(entra(li));
      });
      corpo.append(lista);
      acoes = el('div', 'acoes');
      acoes.append(botao(ui.continuar, '', () => avancar()));
    }

    if (s.tipo === 'final') {
      const fogosCanvas = el('canvas', 'fogos');
      sec.insertBefore(fogosCanvas, corpo);
      tela.canvas = fogosCanvas;
      tela.feliz = el('p', 'feliz', preencher(s.antes || 'Feliz'));
      corpo.append(entra(tela.feliz, 0.3));
      const ano = el('h2', 'ano');
      ano.append(el('span', 'gradiente', preencher(s.titulo || '{proximoAno}')));
      corpo.append(entra(ano, 0.5));
      tela.relogio = el('div', 'relogio');
      tela.relogio.setAttribute('role', 'timer');
      tela.numeros = ui.tempo.map((rotulo) => {
        const n = el('b');
        const d = el('div');
        d.append(n, el('span', '', rotulo));
        tela.relogio.append(d);
        return n;
      });
      corpo.append(entra(tela.relogio));
      acoes = el('div', 'acoes');
      acoes.append(botao(ui.compartilhar, '', compartilhar), botao(ui.denovo, 'vazado', () => ir(0)));
    }

    if (s.texto) corpo.append(entra(el('p', 'texto', preencher(s.texto))));
    if (acoes) corpo.append(entra(acoes));

    $('#slides').append(sec);
    const barra = el('div', 'barra');
    tela.barra = el('i');
    barra.append(tela.barra);
    $('#progresso').append(barra);
    return tela;
  });
  let telas = montar();

  /* ---------- Som ---------- */

  let mudo = false;
  const musica = C.musica ? new Audio(C.musica) : null;
  if (musica) { musica.loop = true; }
  if (!musica && !telas.some((t) => t.video)) botaoSom.hidden = true;

  function setMudo(m) {
    mudo = m;
    if (musica) musica.muted = m;
    telas.forEach((t) => { if (t.video) t.video.muted = m; });
    botaoSom.classList.toggle('mudo', m);
    botaoSom.setAttribute('aria-pressed', String(!m));
  }
  botaoSom.addEventListener('click', () => setMudo(!mudo));

  let vigia = 0;
  function iniciarVideo(t) {
    if (t.falhou) {
      t.falhou = false;
      t.tocar.parentElement.classList.remove('sem-video');
      t.video.load();
    }
    tocarVideo(t.video);
  }

  function tocarVideo(v) {
    clearInterval(vigia);
    vigia = setInterval(() => {
      if (!atual || atual.video !== v) { clearInterval(vigia); return; }
      if (!pausado && !v.ended) atual.tocar.hidden = !(v.paused || atual.falhou);
    }, 1000);
    v.play().catch((e) => {
      // Navegador bloqueou o som automático: toca mudo e avisa.
      if (e.name !== 'NotAllowedError') return;
      setMudo(true);
      v.play().catch(() => {});
      avisar(ui.ligarSom);
    });
  }

  /* ---------- Navegação ---------- */

  let atual = null;
  let indice = -1;
  let iniciado = false;
  let pausado = false;
  let decorrido = 0;
  let ultimo = 0;

  function ir(n) {
    if (n >= telas.length) return;
    n = Math.max(0, n);
    if (atual) sair(atual);
    pausado = false;
    story.classList.remove('pausado');
    document.body.classList.replace(`tema-${atual ? atual.tema : 'noite'}`, `tema-${telas[n].tema}`);
    indice = n;
    atual = telas[n];
    decorrido = 0;
    telas.forEach((t, k) => {
      t.sec.classList.toggle('ativo', k === n);
      t.barra.style.transform = `scaleX(${k < n ? 1 : 0})`;
    });
    entrar(atual);
  }
  const avancar = () => ir(indice + 1);
  const voltar = () => ir(indice - 1);

  function entrar(t) {
    t.contadores.forEach(contar);
    if (musica) {
      if (t.s.tipo === 'video') musica.pause();
      else musica.play().catch(() => {});
    }
    if (t.video) {
      t.tocar.hidden = true;
      if (!t.falhou) t.video.currentTime = 0;
      iniciarVideo(t);
    }
    if (t.iframe) {
      t.iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(t.s.youtube)}?autoplay=1&rel=0&playsinline=1`;
    }
    if (t.canvas) iniciarFinal(t);
  }

  function sair(t) {
    t.contadores.forEach((c) => { c.vez = null; });
    if (t.video) t.video.pause();
    if (t.iframe) t.iframe.removeAttribute('src');
    if (t.canvas) { clearInterval(relogio); fogos.parar(); }
  }

  let relogio = 0;
  const virada = new Date(PROXIMO, 0, 1).getTime();
  const forcarVirada = new URLSearchParams(location.search).has('virada');

  function iniciarFinal(t) {
    clearInterval(relogio);
    const contando = () => t.s.contagem && !forcarVirada && Date.now() < virada;
    const festa = () => {
      t.relogio.hidden = true;
      t.feliz.textContent = preencher(t.s.antes || 'Feliz');
      fogos.iniciar(t.canvas);
    };
    if (!contando()) { festa(); return; }
    t.relogio.hidden = false;
    t.feliz.textContent = preencher(t.s.antesDaVirada);
    const atualizar = () => {
      if (!contando()) { clearInterval(relogio); festa(); return; }
      const seg = Math.ceil((virada - Date.now()) / 1000);
      [Math.floor(seg / 86400), Math.floor(seg / 3600) % 24, Math.floor(seg / 60) % 60, seg % 60]
        .forEach((v, i) => { t.numeros[i].textContent = String(v).padStart(2, '0'); });
    };
    atualizar();
    relogio = setInterval(atualizar, 250);
  }

  function pausar(p) {
    if (!atual) return;
    pausado = p;
    story.classList.toggle('pausado', p);
    if (atual.video && !atual.falhou) {
      if (p) atual.video.pause();
      else tocarVideo(atual.video);
    }
    if (musica && atual.s.tipo !== 'video') {
      if (p) musica.pause();
      else musica.play().catch(() => {});
    }
  }

  function contar(c) {
    const casas = Number.isInteger(c.alvo) ? 0 : 1;
    const mostrar = (n) => {
      c.no.textContent = n.toLocaleString(ui.local, { minimumFractionDigits: casas, maximumFractionDigits: casas }) + c.sufixo;
    };
    if (reduzir) { mostrar(c.alvo); return; }
    const vez = {};
    c.vez = vez;
    const inicio = performance.now() + c.atraso;
    mostrar(0);
    const passo = (agora) => {
      if (c.vez !== vez) return;
      const p = Math.min(1, Math.max(0, (agora - inicio) / 1600));
      mostrar(c.alvo * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  function quadroAQuadro(agora) {
    const dt = Math.min(agora - ultimo, 100);
    ultimo = agora;
    if (atual) {
      let p = 1; // final, desafio e YouTube ficam parados na tela
      let acabou = false;
      if (atual.video && !atual.falhou) {
        p = atual.video.duration ? atual.video.currentTime / atual.video.duration : 0;
      } else if (!['final', 'desafio'].includes(atual.s.tipo) && !atual.iframe) {
        if (!pausado) decorrido += dt;
        p = decorrido / (atual.s.duracao || DURACAO);
        acabou = p >= 1;
      }
      atual.barra.style.transform = `scaleX(${Math.min(1, p)})`;
      if (acabou) avancar();
    }
    requestAnimationFrame(quadroAQuadro);
  }

  /* ---------- Toque, mouse e teclado ---------- */

  let toque = null;
  let espera = 0;

  story.addEventListener('pointerdown', (e) => {
    if (!iniciado || e.button !== 0 || !e.isPrimary || e.target.closest('button, iframe')) return;
    toque = { x: e.clientX, y: e.clientY, segurou: false };
    espera = setTimeout(() => {
      if (!toque) return;
      toque.segurou = true;
      pausar(true);
    }, 250);
  });

  addEventListener('pointerup', (e) => {
    if (!toque || !e.isPrimary) return;
    clearTimeout(espera);
    const t = toque;
    toque = null;
    if (t.segurou) { pausar(false); return; }
    const dx = e.clientX - t.x;
    const dy = e.clientY - t.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) avancar(); else voltar();
      return;
    }
    if (Math.abs(dy) > 40) return;
    const r = story.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.3) voltar(); else avancar();
  });

  addEventListener('pointercancel', () => {
    clearTimeout(espera);
    if (toque && toque.segurou) pausar(false);
    toque = null;
  });

  story.addEventListener('contextmenu', (e) => { if (!e.target.closest('input')) e.preventDefault(); });

  addEventListener('keydown', (e) => {
    if (!iniciado || e.repeat) return;
    if (e.key === 'ArrowRight') avancar();
    else if (e.key === 'ArrowLeft') voltar();
    else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); pausar(!pausado); }
  });

  document.addEventListener('visibilitychange', () => pausar(document.hidden));

  /* ---------- Compartilhar e aviso ---------- */

  let avisoTimer = 0;
  function avisar(texto) {
    const a = $('#aviso');
    a.textContent = texto;
    a.classList.add('on');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => a.classList.remove('on'), 3500);
  }

  async function compartilhar() {
    // Sem o idioma no link, quem recebe vê no idioma do próprio navegador.
    const link = new URL(location.href);
    link.searchParams.delete('lang');
    link.searchParams.delete('virada');
    const url = link.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        avisar(ui.copiado);
      }
    } catch (e) {
      if (e.name !== 'AbortError') avisar(ui.copie);
    }
  }

  /* ---------- Fogos de artifício ---------- */

  const fogos = (() => {
    const cores = ['#ffd166', '#ff4d6d', '#b06bff', '#4dd8ff', '#7dffb0', '#ffffff'];
    let canvas, ctx, raf = 0, w = 0, h = 0, foguetes = [], faiscas = [], proximo = 0, antes = 0;

    function medir() {
      if (!canvas) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function lancar() {
      foguetes.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h,
        alvo: h * (0.1 + Math.random() * 0.3),
        cor: cores[Math.floor(Math.random() * cores.length)],
      });
    }

    function explodir(f) {
      const forca = w * 0.009;
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = forca * (0.3 + Math.random() * 0.7);
        faiscas.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, cor: f.cor });
      }
    }

    function desenhar(agora) {
      const k = Math.min(agora - antes, 50) / 16.7;
      antes = agora;
      ctx.clearRect(0, 0, w, h);
      if (!pausado && agora > proximo) {
        lancar();
        proximo = agora + 500 + Math.random() * 700;
      }
      ctx.lineCap = 'round';
      ctx.lineWidth = 2;
      const passo = pausado ? 0 : k;
      foguetes = foguetes.filter((f) => {
        f.y -= h * 0.014 * passo;
        ctx.strokeStyle = f.cor;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x, f.y + h * 0.025);
        ctx.stroke();
        if (f.y > f.alvo) return true;
        explodir(f);
        return false;
      });
      faiscas = faiscas.filter((p) => {
        p.x += p.vx * passo;
        p.y += p.vy * passo;
        p.vx *= 0.98 ** passo;
        p.vy = p.vy * 0.98 ** passo + 0.03 * passo;
        p.vida -= 0.013 * passo;
        if (p.vida <= 0) return false;
        ctx.globalAlpha = p.vida;
        ctx.strokeStyle = p.cor;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 4, p.y - p.vy * 4);
        ctx.stroke();
        return true;
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(desenhar);
    }

    addEventListener('resize', medir);

    return {
      iniciar(c) {
        if (reduzir) return;
        cancelAnimationFrame(raf);
        canvas = c;
        ctx = c.getContext('2d');
        foguetes = [];
        faiscas = [];
        medir();
        antes = performance.now();
        proximo = antes + 700;
        raf = requestAnimationFrame(desenhar);
      },
      parar() { cancelAnimationFrame(raf); },
    };
  })();

  /* ---------- Tela inicial ---------- */

  const ini = C.inicio || {};
  const anoTxt = String(ANO);
  document.title = preencher(ui.titulo);
  $('#topo-titulo').textContent = document.title;
  $('#inicio-kicker').textContent = preencher(ini.kicker || ui.titulo);
  $('#inicio-a').textContent = anoTxt.slice(0, 2);
  $('#inicio-b').textContent = anoTxt.slice(2);
  $('#inicio-texto').textContent = preencher(ini.texto);
  $('#comecar').textContent = preencher(ini.botao || ui.comecar);
  $('#inicio-dica').textContent = ui.dica;
  botaoSom.setAttribute('aria-label', ui.som);
  $('#idiomas').setAttribute('aria-label', ui.idioma);
  Object.entries(INTERFACE).forEach(([cod, { nome: rotulo }]) => {
    const link = new URL(location.href);
    link.searchParams.set('lang', cod);
    const a = el('a', '', rotulo);
    a.href = link.href;
    a.lang = cod;
    if (cod === idioma) a.setAttribute('aria-current', 'true');
    $('#idiomas').append(a);
  });

  // Só pergunta o nome se ele não veio no link nem no config.js.
  // Fica guardado apenas nesta aba, para não sumir ao trocar de idioma.
  const campo = $('#nome');
  const perguntar = !nome && C.perguntarNome !== false;
  if (perguntar) {
    $('#nome-rotulo').textContent = ui.pergunta;
    $('#pergunta').hidden = false;
    $('#inicio').classList.add('com-nome');
    try { campo.value = sessionStorage.getItem('nome') || ''; } catch { /* armazenamento bloqueado */ }
    campo.addEventListener('input', () => {
      try { sessionStorage.setItem('nome', campo.value); } catch { /* armazenamento bloqueado */ }
    });
  }

  $('#entrada').addEventListener('submit', (e) => {
    e.preventDefault();
    if (iniciado) return;
    iniciado = true;
    document.activeElement?.blur();
    if (perguntar && campo.value.trim()) {
      nome = campo.value.trim();
      $('#slides').replaceChildren();
      $('#progresso').replaceChildren();
      telas = montar();
    }
    // No iOS o vídeo só toca com som depois se for "liberado" dentro de um toque.
    telas.forEach((t) => {
      if (!t.video) return;
      t.video.play().catch(() => {});
      t.video.pause();
    });
    story.classList.add('iniciado');
    $('#inicio').classList.remove('ativo');
    ir(0);
  });

  requestAnimationFrame((t) => { ultimo = t; quadroAQuadro(t); });
})();
