/* Mestre Engenharia v2.1 : interações compartilhadas */
(function () {
  'use strict';

  /* Menu mobile */
  const hamb = document.getElementById('hamb');
  const menu = document.getElementById('menu');
  if (hamb && menu) {
    hamb.addEventListener('click', () => {
      menu.classList.toggle('open');
      hamb.classList.toggle('open');
    });
    menu.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        menu.classList.remove('open');
        hamb.classList.remove('open');
      })
    );
  }

  /* Nav compacta ao rolar */
  const nav = document.querySelector('header.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Reveal on scroll : com dupla rede de segurança:
     1) tudo que já está no viewport é revelado imediatamente no load;
     2) se o IntersectionObserver não disparar (navegador antigo,
        aba em segundo plano, leitor de conteúdo), um timer revela tudo. */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const revealAll = () => revealEls.forEach(el => el.classList.add('in'));

  revealEls.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 20) el.classList.add('in');
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
    setTimeout(revealAll, 4000); // segurança: nada fica invisível
  } else {
    revealAll();
  }

  /* Contadores animados (barra de números) : com fallback para o valor final */
  const counters = Array.from(document.querySelectorAll('[data-count]'));
  const fmt = new Intl.NumberFormat('pt-BR');
  const finalText = el =>
    (el.dataset.prefix || '') + fmt.format(parseInt(el.dataset.count, 10)) + (el.dataset.suffix || '');
  const started = new WeakSet();

  const animate = el => {
    if (started.has(el)) return;
    started.add(el);
    const target = parseInt(el.dataset.count, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const dur = 1600;
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt.format(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // segurança: garante o valor final mesmo se o rAF for suspenso
    setTimeout(() => { el.textContent = finalText(el); }, dur + 500);
  };

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const ioc = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            ioc.unobserve(e.target);
            animate(e.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(el => ioc.observe(el));
      // segurança: se o observer nunca disparar, mostra os números finais
      setTimeout(() => counters.forEach(el => { if (!started.has(el)) el.textContent = finalText(el); }), 4000);
    } else {
      counters.forEach(el => { el.textContent = finalText(el); });
    }
  }

  /* Parallax sutil no hero */
  const heroBg = document.querySelector('.hero .hero-bg');
  if (heroBg && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) heroBg.style.translate = '0 ' + y * 0.18 + 'px';
    }, { passive: true });
  }

  /* Fallback: se uma foto externa falhar, esconde e deixa o gradiente de fundo */
  document.querySelectorAll('img[data-fallback]').forEach(img => {
    img.addEventListener('error', () => { img.style.display = 'none'; });
  });
})();

/* ---- Conversao do clique em WhatsApp ----
   Quem dispara agora e o Gerenciador de Tags (container GTM-NV4L64Q), com
   gatilho de clique em link cuja URL contem wa.me. O disparo direto por
   gtag foi retirado em 16/10/2026 porque contava a mesma conversao duas
   vezes. Nao recolocar aqui: a medicao mora no container.              */

/* ---- Origem do clique em WhatsApp (15/11/2026) ----
   Envia ao Gerenciador de Tags um evento proprio, "clique_whatsapp", com a
   pagina, a posicao do botao e o servico da mensagem. Ele NAO dispara
   conversao sozinho (o container continua contando pelo clique no link);
   serve para o container e o Analytics saberem de qual pagina e de qual
   botao veio cada conversa. Variaveis: wa_pagina, wa_posicao, wa_servico. */
(function () {
  var posicao = function (a) {
    if (a.closest('.wa-float')) return 'flutuante';
    if (a.closest('.m-cta')) return 'barra_celular';
    if (a.closest('header')) return 'cabecalho';
    if (a.closest('footer')) return 'rodape';
    if (a.closest('.hero, .svc-hero')) return 'topo';
    if (a.closest('.resp')) return 'resposta_direta';
    if (a.closest('.cta-fim')) return 'fim_do_guia';
    if (a.closest('.svc-cta, .cta')) return 'cta_final';
    if (a.closest('#como-funciona')) return 'como_funciona';
    if (a.closest('.dir-answer')) return 'em_resumo';
    if (a.classList.contains('inc') || a.closest('.cat-group, .amb-item')) return 'card_servico';
    return 'conteudo';
  };
  var servico = function (href) {
    try {
      var t = decodeURIComponent((href.split('text=')[1] || '').replace(/\+/g, ' '));
      var m = t.match(/preciso de (.+?)\.( |$)/) || t.match(/gostaria de (.+?)\.( |$)/);
      return m ? m[1].replace(/"/g, '').slice(0, 80) : '';
    } catch (e) { return ''; }
  };
  /* Desde 10/12/2026 o link original fica em data-wa-href (ver o bloco
     "Confirmacao antes do WhatsApp"). O botao de confirmar da janela fica de
     fora para nao contar o mesmo clique duas vezes. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-wa-href], a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    if (!a || a.closest('.wa-modal')) return;
    window.dataLayer = window.dataLayer || [];
    var ev = {
      event: 'clique_whatsapp',
      wa_pagina: location.pathname,
      wa_posicao: posicao(a),
      wa_servico: servico(a.getAttribute('data-wa-href') || a.getAttribute('href') || '')
    };
    /* Com a janela de confirmacao o visitante continua na pagina: a janela
       aparece primeiro e o evento vai em seguida (resposta ao toque mais
       rapida no celular). Link direto, sem janela: envia na hora. */
    if (a.hasAttribute('data-wa-href')) setTimeout(function () { window.dataLayer.push(ev); }, 60);
    else window.dataLayer.push(ev);
  }, true);
  window.__waPosicao = posicao;
})();

/* ---- Confirmacao antes do WhatsApp (10/12/2026) ----
   Problema: o Google Ads contava como conversao qualquer toque num link de
   WhatsApp (gatilho do GTM-NV4L64Q: clique em link cuja URL contem wa.me), e
   toques acidentais viravam leads falsos.
   Como funciona agora:
   1) Ao carregar, cada link de wa.me ou api.whatsapp.com guarda o endereco
      em data-wa-href e passa a apontar para "#whatsapp". Sem JavaScript o
      link original continua funcionando como antes.
   2) O toque abre uma janela com duas perguntas (servico e estado). O
      evento clique_whatsapp continua sendo enviado no primeiro toque, mas
      sem wa.me na URL clicada, entao a conversao NAO dispara aqui.
   3) Respondidas as duas, o botao "Abrir conversa no WhatsApp" ganha o href
      de wa.me (mesmo numero, mesma mensagem + " Servico: X. Local: Y.").
      Esse e o unico link wa.me clicavel: a conversao do Google Ads passa a
      disparar so nele, sem mudar nada no GTM. Evento: whatsapp_confirmado.
   4) "Outro estado" mostra um aviso e abre o WhatsApp por JavaScript, num
      <button> sem href: o contato chega, mas nao conta como conversao.
      Evento: whatsapp_fora_area.
   5) Fechar pela seta "Voltar", pela tecla Esc ou tocando fora envia
      whatsapp_desistiu (parametro como_fechou).
   A janela so abre com o toque do visitante e nao coleta dado pessoal. */
(function () {
  var SEL = 'a[href*="wa.me"], a[href*="api.whatsapp.com"]';
  var SERVICOS = [
    { id: 'avaliacao', rotulo: 'Avaliação de imóveis', re: /avalia|\bvtn\b|terra nua|14653|valor de mercado/i },
    { id: 'pericia', rotulo: 'Perícia judicial ou assistência técnica', re: /per[ií]cia|perito|assistente t[eé]cnico|quesito|impugna/i },
    { id: 'topografia', rotulo: 'Topografia e drone', re: /topogra|georrefer|drone|levantamento|aerofoto/i },
    { id: 'regularizacao', rotulo: 'Regularização de imóveis', re: /regulariza|habite|usucapi|averba|alvar[aá]|adjudica|reurb|retifica/i },
    { id: 'vistorias', rotulo: 'Vistoria ou inspeção predial', re: /vistoria|inspe[cç]|patolog|infiltra|entrega de chaves/i },
    { id: 'incorporacao', rotulo: 'Incorporação e viabilidade', re: /incorpora|viabilidade|\bevte\b|12721|12\.721/i },
    { id: 'ambiental', rotulo: 'Laudos e estudos ambientais', re: /ambient|licen[cç]a|licenciamento|hidrol|res[ií]duo|pgrs|solo|passivo|\bapp\b|\bcar\b|outorga|drenagem|efluente|vegeta/i },
    { id: 'trabalhista', rotulo: 'Perícia trabalhista e segurança do trabalho', re: /insalubridade|periculosidade|trabalhist|seguran[cç]a do trabalho/i },
    { id: 'inss', rotulo: 'INSS de obra e CND', re: /\binss\b|\bcnd\b|aferi[cç][aã]o|\bsero\b|dctfweb/i },
    { id: 'matricula', rotulo: 'Análise de matrícula', re: /matr[ií]cula/i },
    { id: 'outro', rotulo: 'Outro serviço de engenharia', re: null }
  ];
  /* Ordem de teste no texto da mensagem: o mais especifico primeiro. */
  var ORDEM = ['inss', 'trabalhista', 'ambiental', 'incorporacao', 'topografia', 'vistorias', 'regularizacao', 'pericia', 'avaliacao'];
  var PAGINAS = [
    [/analise-de-matricula/, 'matricula'],
    [/servicos\/avaliacao/, 'avaliacao'], [/servicos\/pericia/, 'pericia'], [/servicos\/topografia/, 'topografia'],
    [/servicos\/regularizacao/, 'regularizacao'], [/servicos\/vistorias/, 'vistorias'], [/servicos\/incorporacao/, 'incorporacao'],
    [/servicos\/ambiental/, 'ambiental'], [/servicos\/trabalhista/, 'trabalhista'], [/inss-de-obra-cnd/, 'inss'],
    [/guias\/(inss|afericao|valor-da-cnd)/, 'inss'], [/guias\/(habite-se|usucapiao|adjudicacao)/, 'regularizacao'],
    [/guias\/vistoria/, 'vistorias'], [/guias\/(nbr-14653|laudo-de-vtn)/, 'avaliacao'], [/guias\/(evte|quadros-da-nbr-12721)/, 'incorporacao'],
    [/guias\/(licenciamento|nova-lei-geral|pgrs|analise-de-solo)/, 'ambiental'], [/guias\/(adicional|valor-do-adicional)/, 'trabalhista']
  ];
  var ESTADOS = [
    { id: 'SC', rotulo: 'Santa Catarina' }, { id: 'PR', rotulo: 'Paraná' },
    { id: 'RS', rotulo: 'Rio Grande do Sul' }, { id: 'outro', rotulo: 'Outro estado' }
  ];

  var porId = function (id) { for (var i = 0; i < SERVICOS.length; i++) if (SERVICOS[i].id === id) return SERVICOS[i]; return null; };
  var push = function (o) { window.dataLayer = window.dataLayer || []; window.dataLayer.push(o); };
  var textoDe = function (href) {
    try { return new URL(href, location.href).searchParams.get('text') || ''; } catch (e) { return ''; }
  };
  var servicoSugerido = function (href) {
    var p = location.pathname;
    for (var i = 0; i < PAGINAS.length; i++) if (PAGINAS[i][0].test(p)) return PAGINAS[i][1];
    var t = textoDe(href);
    for (var j = 0; j < ORDEM.length; j++) if (porId(ORDEM[j]).re.test(t)) return ORDEM[j];
    return '';
  };
  var montarLink = function (href, sufixo) {
    try {
      var u = new URL(href, location.href);
      var base = u.searchParams.get('text') || 'Olá, vim pelo site da Mestre Engenharia.';
      var num = (u.pathname.match(/\d{10,}/) || [])[0] || u.searchParams.get('phone') || '';
      return 'https://wa.me/' + num + '?text=' + encodeURIComponent(base + sufixo);
    } catch (e) { return href; }
  };

  /* 1) Interceptar os links: guarda o original e troca o href. */
  var links = Array.prototype.slice.call(document.querySelectorAll(SEL));
  if (!links.length) return;
  links.forEach(function (a) {
    a.setAttribute('data-wa-href', a.getAttribute('href'));
    if (a.hasAttribute('target')) { a.setAttribute('data-wa-target', a.getAttribute('target')); a.removeAttribute('target'); }
    a.setAttribute('href', '#whatsapp');
    a.setAttribute('aria-haspopup', 'dialog');
  });

  /* 2) Janela de confirmacao (criada uma vez). */
  var chip = function (grupo, item) {
    return '<button type="button" class="wa-opt" data-grupo="' + grupo + '" data-valor="' + item.id + '" aria-pressed="false">' + item.rotulo + '</button>';
  };
  var m = document.createElement('div');
  m.className = 'wa-modal';
  m.hidden = true;
  m.innerHTML =
    '<div class="wa-box" role="dialog" aria-modal="true" aria-labelledby="wa-tit" aria-describedby="wa-sub">' +
      '<h2 id="wa-tit" tabindex="-1">Antes de abrir o WhatsApp</h2>' +
      '<p id="wa-sub" class="wa-sub">Duas respostas rápidas para o engenheiro certo já te atender.</p>' +
      '<p class="wa-aviso">Somos engenharia: fazemos laudos, perícias e estudos técnicos. Não intermediamos compra, venda ou aluguel de imóveis.</p>' +
      '<p class="wa-resumo" hidden><span>Serviço: <b class="wa-resumo-nome"></b></span> <button type="button" class="wa-trocar" aria-label="Trocar o serviço">trocar</button></p>' +
      '<p class="wa-q" id="wa-q1">Qual serviço você precisa?</p>' +
      '<div class="wa-opts wa-opts-sv" role="group" aria-labelledby="wa-q1">' + SERVICOS.map(function (s) { return chip('servico', s); }).join('') + '</div>' +
      '<p class="wa-q" id="wa-q2">Onde fica o imóvel, a obra ou a empresa?</p>' +
      '<div class="wa-opts wa-opts-uf" role="group" aria-labelledby="wa-q2">' + ESTADOS.map(function (s) { return chip('estado', s); }).join('') + '</div>' +
      '<p class="wa-fora" hidden>Atendemos imóveis e obras em Santa Catarina, Paraná e Rio Grande do Sul. Se o seu caso for em outro estado, fale com a gente para vermos se é possível.</p>' +
      '<p class="wa-falta" role="alert" hidden>Responda as duas perguntas para continuar.</p>' +
      '<div class="wa-acoes">' +
        '<a class="btn btn-gold wa-ok" role="button" aria-disabled="true" tabindex="0">Abrir conversa no WhatsApp</a>' +
        '<button type="button" class="btn btn-gold wa-ok-fora" hidden>Abrir conversa no WhatsApp</button>' +
        '<button type="button" class="btn btn-line wa-voltar">Voltar</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(m);

  var box = m.querySelector('.wa-box');
  var ok = m.querySelector('.wa-ok');
  var okFora = m.querySelector('.wa-ok-fora');
  var fora = m.querySelector('.wa-fora');
  var falta = m.querySelector('.wa-falta');
  var tit = m.querySelector('#wa-tit');
  var resumo = m.querySelector('.wa-resumo');
  var resumoNome = m.querySelector('.wa-resumo-nome');
  var q1 = m.querySelector('#wa-q1');
  var q2 = m.querySelector('#wa-q2');
  var listaSv = m.querySelector('.wa-opts-sv');
  var estado = { origem: null, href: '', alvo: '_blank', servico: '', uf: '' };

  /* Servico ja definido pela pagina: uma linha so ("Servico: X" + trocar).
     Sem servico marcado, a lista fica aberta. */
  var compacto = function (sim) {
    resumo.hidden = !sim;
    q1.hidden = sim;
    listaSv.hidden = sim;
    if (sim) resumoNome.textContent = porId(estado.servico).rotulo;
  };
  /* Depois de escolher o servico, rola a janela ate a pergunta do estado. */
  var irParaEstado = function () {
    var topo = q2.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 10;
    topo = Math.max(0, Math.min(topo, box.scrollHeight - box.clientHeight));
    var suave = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    try { box.scrollTo({ top: topo, behavior: suave ? 'smooth' : 'auto' }); } catch (e) { box.scrollTop = topo; }
    /* Se a rolagem suave nao acontecer (economia de energia, navegador antigo), vai direto. */
    setTimeout(function () { if (!m.hidden && Math.abs(box.scrollTop - topo) > 20) box.scrollTop = topo; }, 700);
  };

  var marcar = function (grupo, valor) {
    m.querySelectorAll('.wa-opt[data-grupo="' + grupo + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-valor') === valor ? 'true' : 'false');
    });
    if (grupo === 'servico') estado.servico = valor; else estado.uf = valor;
    atualizar();
  };
  var sufixo = function () {
    var sv = porId(estado.servico), ufs = ESTADOS.filter(function (x) { return x.id === estado.uf; });
    if (!sv || !ufs.length) return '';
    var s = sv.rotulo;
    var uf = estado.uf === 'outro' ? 'outro estado' : ufs[0].rotulo;
    return ' Serviço: ' + s + '. Local: ' + uf + '.';
  };
  var atualizar = function () {
    var pronto = !!(estado.servico && estado.uf);
    var foraArea = estado.uf === 'outro';
    fora.hidden = !foraArea;
    if (pronto) falta.hidden = true;
    ok.hidden = foraArea;
    okFora.hidden = !foraArea;
    if (pronto && !foraArea) {
      ok.setAttribute('href', montarLink(estado.href, sufixo()));
      ok.setAttribute('target', estado.alvo);
      ok.setAttribute('rel', 'noopener');
      ok.removeAttribute('aria-disabled');
      ok.removeAttribute('role');
      ok.removeAttribute('tabindex');
    } else {
      ok.removeAttribute('href');
      ok.removeAttribute('target');
      ok.setAttribute('aria-disabled', 'true');
      ok.setAttribute('role', 'button');
      ok.setAttribute('tabindex', '0');
    }
  };
  var base = function () {
    return { pagina: location.pathname, posicao: window.__waPosicao ? window.__waPosicao(estado.origem) : '', servico_escolhido: estado.servico ? porId(estado.servico).rotulo : '' };
  };
  var focaveis = function () {
    return Array.prototype.filter.call(box.querySelectorAll('button, a[href], a[tabindex]'), function (el) { return !el.hidden && el.offsetParent !== null; });
  };
  var abrir = function (a) {
    estado.origem = a;
    estado.href = a.getAttribute('data-wa-href');
    estado.alvo = a.getAttribute('data-wa-target') || '_self';
    estado.servico = ''; estado.uf = '';
    m.querySelectorAll('.wa-opt').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    falta.hidden = true;
    var sug = servicoSugerido(estado.href);
    if (sug) marcar('servico', sug); else atualizar();
    compacto(!!sug);
    m.hidden = false;
    box.scrollTop = 0;
    document.documentElement.classList.add('wa-aberto');
    /* Foco no titulo, e nao numa opcao: a borda de foco parecia opcao marcada. */
    setTimeout(function () { try { tit.focus({ preventScroll: true }); } catch (e) { tit.focus(); } }, 30);
  };
  var fechar = function (como) {
    if (m.hidden) return;
    m.hidden = true;
    document.documentElement.classList.remove('wa-aberto');
    if (como) { var o = base(); o.event = 'whatsapp_desistiu'; o.como_fechou = como; push(o); }
    if (estado.origem && estado.origem.focus) estado.origem.focus();
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-wa-href]');
    if (!a || a.closest('.wa-modal')) return;
    e.preventDefault();
    abrir(a);
  });
  m.addEventListener('click', function (e) {
    if (e.target === m) { fechar('fora'); return; }
    var opt = e.target.closest('.wa-opt');
    if (opt) {
      marcar(opt.getAttribute('data-grupo'), opt.getAttribute('data-valor'));
      if (opt.getAttribute('data-grupo') === 'servico') irParaEstado();
      return;
    }
    if (e.target.closest('.wa-trocar')) {
      compacto(false);
      var sel = listaSv.querySelector('.wa-opt[aria-pressed="true"]') || listaSv.querySelector('.wa-opt');
      try { sel.focus({ preventScroll: true }); } catch (e2) { sel.focus(); }
      return;
    }
    if (e.target.closest('.wa-voltar')) { fechar('voltar'); return; }
    if (e.target.closest('.wa-ok')) {
      if (!ok.getAttribute('href')) {
        e.preventDefault();
        falta.hidden = false;
        var q = !estado.servico ? m.querySelector('.wa-opt[data-grupo="servico"]') : m.querySelector('.wa-opt[data-grupo="estado"]');
        q.focus();
        return;
      }
      var o = base(); o.event = 'whatsapp_confirmado'; o.estado = ESTADOS.filter(function (x) { return x.id === estado.uf; })[0].rotulo; push(o);
      setTimeout(function () { fechar(''); }, 0);
      return;
    }
    if (e.target.closest('.wa-ok-fora')) {
      if (!estado.servico || estado.uf !== 'outro') return;
      var f = base(); f.event = 'whatsapp_fora_area'; push(f);
      var url = montarLink(estado.href, sufixo());
      if (estado.alvo === '_blank') window.open(url, '_blank', 'noopener'); else window.location.href = url;
      fechar('');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (m.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); fechar('esc'); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target === ok && !ok.getAttribute('href')) { e.preventDefault(); ok.click(); return; }
    if (e.key !== 'Tab') return;
    var f = focaveis();
    if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  });
})();

/* Âncoras internas: rolagem robusta com compensação do cabeçalho fixo e
   fallback instantâneo quando a rolagem suave não acontece (aba em segundo
   plano, economia de energia, navegadores antigos). */
(function () {
  var nav = document.querySelector('header.nav');
  var offset = function () { return (nav ? nav.offsetHeight : 0) + 12; };
  var instant = function (top) {
    var h = document.documentElement, prev = h.style.scrollBehavior;
    h.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    h.style.scrollBehavior = prev;
  };
  var goTo = function (el, smooth) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - offset();
    if (top < 0) top = 0;
    if (!smooth) { instant(top); return; }
    try { window.scrollTo({ top: top, behavior: 'smooth' }); } catch (e) { instant(top); }
    setTimeout(function () {
      if (Math.abs(window.pageYOffset - top) > 60) instant(top);
    }, 900);
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var i = href.indexOf('#');
    var path = href.slice(0, i);
    if (path && path !== location.pathname && path !== 'index.html' && path !== './' && path !== '/') return;
    if (path === 'index.html' && !/(^|\/)(index\.html)?$/.test(location.pathname)) return;
    var id = href.slice(i + 1);
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    goTo(el, true);
    if (history.pushState) history.pushState(null, '', '#' + id);
  });
  if (location.hash && location.hash.length > 1) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) setTimeout(function () { goTo(target, false); }, 60);
  }
})();

/* Áreas em destaque: o selo "Destaque" alterna diariamente entre os serviços.
   Sem JS o HTML mantém o padrão (ambiental e INSS de obra). */
(function () {
  var pool = ['ambiental', 'inss-de-obra-cnd', 'trabalhista', 'vistorias', 'regularizacao', 'avaliacao', 'pericia', 'topografia', 'incorporacao'];
  var day = Math.floor(Date.now() / 864e5);
  var i = day % pool.length;
  var featured = [pool[i], pool[(i + 1) % pool.length]];
  var match = function (href) { return featured.some(function (s) { return href.indexOf(s) > -1; }); };
  document.querySelectorAll('.scard').forEach(function (c) {
    c.classList.toggle('novo', match(c.getAttribute('href') || ''));
  });
  document.querySelectorAll('.tag-novo').forEach(function (t) {
    var a = t.closest('a');
    if (a && !match(a.getAttribute('href') || '')) t.remove();
  });
  document.querySelectorAll('footer a, .rel, nav a, .nf-grid a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    if (!/servicos\/|inss-de-obra-cnd/.test(href) || !match(href) || a.querySelector('.tag-novo')) return;
    var host = a.querySelector('b') || a;
    var s = document.createElement('span');
    s.className = 'tag-novo';
    s.textContent = 'Destaque';
    host.appendChild(document.createTextNode(' '));
    host.appendChild(s);
  });
})();

/* Liquid Glass: o brilho especular segue o ponteiro nas superfícies de vidro.
   Só em dispositivos com ponteiro fino e sem preferência por menos movimento;
   no toque as superfícies ficam com o brilho fixo definido no CSS. */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel = '.lg,.lgl,.hero-stats,.f-chip,.about-panel,.amb-item,.office,.c-card,.step,.svc-cta,.inc,.scn,.rel,.faq details,.dir-answer,.cat-seg,.g-tile,.scard,.manifesto .wrap';
  var pending = null;
  document.addEventListener('pointermove', function (e) {
    var el = e.target.closest && e.target.closest(sel);
    if (!el) return;
    if (pending) cancelAnimationFrame(pending);
    pending = requestAnimationFrame(function () {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }, { passive: true });
})();
