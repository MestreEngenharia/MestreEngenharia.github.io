/* Cadastro de parceiros técnicos e banco de talentos · Mestre Engenharia e NEXITS
   Uso na página:
     <div id="cadastro-rede" data-site="mestre" data-url="https://script.google.com/macros/s/.../exec"
          data-contato="contato@..." data-controlador="Mestre Engenharia Avaliações e Perícias LTDA"></div>
     <script src="/assets/cadastro-rede.js" defer></script>
   data-site: "mestre" ou "nexits" (muda as cores e a ordem das áreas). data-url: o endereço /exec do Apps Script (Codigo.gs).
   A lista de áreas e serviços repete a do Mestre Gestão (talentos.js › AREAS): mudou lá, mude aqui (a bateria teste-site-cadastro confere).
   Nada é guardado no navegador. Os documentos seguem por e-mail assinado e só a gestão abre. */
(function () {
  'use strict';
  var raiz = document.getElementById('cadastro-rede'); if (!raiz) return;
  var SITE = raiz.getAttribute('data-site') === 'nexits' ? 'nexits' : 'mestre';
  var URL_ENVIO = raiz.getAttribute('data-url') || '';
  var CONTATO = raiz.getAttribute('data-contato') || '';
  var CONTROLADOR = raiz.getAttribute('data-controlador') || (SITE === 'nexits' ? 'NEXITS' : 'Mestre Engenharia Avaliações e Perícias LTDA');
  var VERSAO_AVISO = '2026-12';
  var AREAS = [
    { area: 'Avaliações e perícias', empresa: 'mestre', servicos: ['Avaliação urbana', 'Avaliação rural', 'Assistência técnica e perícia', 'Sinistros'] },
    { area: 'Vistorias e obras', empresa: 'mestre', servicos: ['Vistoria com fotos', 'Recebimento de imóvel', 'Cautelar de vizinhança', 'Patologia e inspeção predial', 'Acompanhamento de obra', 'Regularização e projetos', 'Incorporação NBR 12.721'] },
    { area: 'Topografia e geoprocessamento', empresa: 'nexits', servicos: ['Topografia', 'Georreferenciamento', 'Drone', 'Geoprocessamento e mapas'] },
    { area: 'Meio ambiente', empresa: 'nexits', servicos: ['Licenciamento ambiental', 'Ambiental e florestal', 'Valoração ambiental e PRAD', 'Geologia e sondagem'] },
    { area: 'Segurança do trabalho', empresa: 'nexits', servicos: ['Segurança do trabalho', 'Medicina do trabalho', 'Treinamentos'] },
    { area: 'Especialidades', empresa: 'grupo', servicos: ['Elétrica e SPDA', 'Acústica', 'Elevadores', 'Estruturas', 'Mecânica e máquinas'] },
    { area: 'Escritório', empresa: 'grupo', servicos: ['Administrativo e financeiro', 'Comercial e atendimento', 'Desenho e projetos', 'Tecnologia e marketing'] }
  ];
  var UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
  var REDE = ['RS', 'SC', 'PR', 'SP'];   // onde a rede está sendo formada
  var DOCS = { curriculo: 'Currículo', registro: 'Registro no conselho (CREA, CAU, CRT, CRECI)', diploma: 'Diploma ou certificado', portfolio: 'Portfólio ou laudo modelo', acervo: 'Acervo técnico (CAT, ART)', empresa: 'Cartão CNPJ ou contrato social', outro: 'Outro documento' };
  var INTERESSES = ['Emprego', 'Estágio', 'Emprego ou estágio'];   // repete talentos.js › INTERESSES
  var MAX_ARQ = 5, MAX_BYTES = 8 * 1024 * 1024, MAX_TOTAL = 18 * 1024 * 1024;
  var abriu = Date.now(), cidades = [], arquivos = [], enviando = false;

  var CSS = '.cr{--cr-forte:#06253d;--cr-acento:#bf9428;--cr-sobre:#06253d;--cr-fundo:#fcfaf4;--cr-linha:#dfe3e8;--cr-texto:#1d2733;--cr-fraco:#5b6673;color:var(--cr-texto);font:inherit;line-height:1.5;max-width:920px;margin:0 auto}' +
    '.cr[data-site=nexits]{--cr-forte:#123e68;--cr-acento:#1b7a4b;--cr-sobre:#fff;--cr-fundo:#f4faf7}' +
    '.cr *{box-sizing:border-box}.cr h2{font-size:1.7rem;line-height:1.2;margin:0 0 .4rem;color:var(--cr-forte)}.cr h3{font-size:1.05rem;margin:0 0 .7rem;color:var(--cr-forte)}' +
    '.cr p{margin:0 0 .8rem}.cr .cr-sub{color:var(--cr-fraco);font-size:.95rem}' +
    '.cr-passos{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:1.2rem 0 1.6rem;padding:0;list-style:none;counter-reset:p}' +
    '.cr-passos li{counter-increment:p;background:var(--cr-fundo);border:1px solid var(--cr-linha);border-radius:12px;padding:14px;font-size:.92rem}' +
    '.cr-passos li:before{content:counter(p);display:inline-flex;width:28px;height:28px;border-radius:50%;background:var(--cr-forte);color:#fff;font-weight:700;align-items:center;justify-content:center;margin-bottom:8px}' +
    '.cr-passos b{display:block;color:var(--cr-forte)}' +
    '.cr-bloco{border:1px solid var(--cr-linha);border-radius:14px;padding:20px;margin-bottom:16px;background:#fff}' +
    '.cr-busca{margin-top:14px;max-width:320px}.cr-busca[hidden]{display:none}.cr-perfil{display:grid;grid-template-columns:1fr 1fr;gap:12px}.cr-perfil label{border:2px solid var(--cr-linha);border-radius:12px;padding:14px;cursor:pointer;display:block}' +
    '.cr-perfil input{position:absolute;opacity:0}.cr-perfil label.cr-on{border-color:var(--cr-acento);background:var(--cr-fundo)}.cr-perfil b{display:block;color:var(--cr-forte)}.cr-perfil span{font-size:.9rem;color:var(--cr-fraco)}' +
    '.cr-grade{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px}.cr-campo label{display:block;font-size:.85rem;font-weight:600;margin-bottom:4px;color:var(--cr-forte)}' +
    '.cr-campo input,.cr-campo select,.cr-campo textarea{width:100%;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #c5ccd4;border-radius:9px;background:#fff;color:var(--cr-texto)}' +
    '.cr-campo input:focus,.cr-campo select:focus,.cr-campo textarea:focus,.cr-areas input:focus-visible,.cr button:focus-visible{outline:2px solid var(--cr-acento);outline-offset:1px}' +
    '.cr-inteiro{grid-column:1/-1}.cr-areas{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.cr-areas fieldset{border:1px solid var(--cr-linha);border-radius:10px;padding:10px 12px;margin:0;min-width:0}' +
    '.cr-areas legend{font-size:.72rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--cr-fraco);padding:0 4px}' +
    '.cr-areas label,.cr-ufs label{display:flex;gap:8px;align-items:flex-start;font-size:.92rem;padding:3px 0;cursor:pointer}.cr-areas input,.cr-ufs input,.cr-aceite input{width:18px;height:18px;margin-top:2px;accent-color:var(--cr-forte);flex:none}' +
    '.cr-ufs{display:flex;flex-wrap:wrap;gap:6px 16px;margin:6px 0 2px}.cr-linha{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}.cr-linha .cr-campo{flex:1;min-width:150px}.cr-linha .cr-uf{flex:0 0 96px;min-width:96px}' +
    '.cr-fichas{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.cr-ficha{display:inline-flex;align-items:center;gap:6px;background:var(--cr-fundo);border:1px solid var(--cr-linha);border-radius:999px;padding:4px 6px 4px 12px;font-size:.88rem}' +
    '.cr-ficha button{border:0;background:transparent;cursor:pointer;font-size:1rem;line-height:1;color:var(--cr-fraco);padding:4px 6px;border-radius:50%}' +
    '.cr-btn{font:inherit;font-weight:700;border:0;border-radius:10px;padding:12px 22px;cursor:pointer;background:var(--cr-acento);color:var(--cr-sobre)}.cr-btn[disabled]{opacity:.6;cursor:wait}' +
    '.cr-btn2{font:inherit;font-weight:600;border:1px solid var(--cr-forte);border-radius:9px;padding:10px 14px;cursor:pointer;background:#fff;color:var(--cr-forte)}' +
    '.cr-arqs{list-style:none;margin:10px 0 0;padding:0}.cr-arqs li{display:grid;grid-template-columns:1fr 240px auto;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--cr-linha);font-size:.9rem}.cr-arqs li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.cr-arqs select{font:inherit;font-size:.9rem;padding:6px 8px;border:1px solid #c5ccd4;border-radius:8px;width:100%}' +
    '.cr-aviso{background:var(--cr-fundo);border-radius:12px;padding:14px 16px;font-size:.88rem;color:var(--cr-fraco);margin-bottom:12px}.cr-aviso b{color:var(--cr-forte)}' +
    '.cr-aceite{display:flex;gap:10px;align-items:flex-start;font-size:.95rem;margin-bottom:16px;cursor:pointer}' +
    '.cr-erro{color:#a4281d;font-weight:600;margin:0 0 12px}.cr-ok{text-align:center;padding:36px 20px}.cr-ok .cr-selo{width:60px;height:60px;border-radius:50%;background:var(--cr-acento);color:var(--cr-sobre);display:inline-flex;align-items:center;justify-content:center;font-size:1.8rem;margin-bottom:12px}' +
    '.cr-some{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '@media(max-width:760px){.cr-passos{grid-template-columns:1fr 1fr}.cr-grade,.cr-perfil{grid-template-columns:1fr}.cr-areas{grid-template-columns:1fr}.cr-arqs li{grid-template-columns:1fr auto}.cr-arqs li select{grid-column:1/-1;grid-row:2}.cr-bloco{padding:16px}.cr-btn{width:100%}}';

  function el(tag, attrs, filhos) {
    var e = document.createElement(tag), k;
    for (k in (attrs || {})) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
    (filhos || []).forEach(function (f) { if (f) e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f); });
    return e;
  }
  function campo(id, rotulo, attrs, inteiro) {
    var a = { id: 'cr-' + id, name: id }; for (var k in (attrs || {})) a[k] = attrs[k];
    var tag = a.tag || 'input'; delete a.tag;
    return el('div', { 'class': 'cr-campo' + (inteiro ? ' cr-inteiro' : '') }, [el('label', { 'for': 'cr-' + id, text: rotulo }), el(tag, a)]);
  }
  function selUf(id, rotulo) {
    var s = el('select', { id: 'cr-' + id, name: id }, [el('option', { value: '', text: 'UF' })].concat(UFS.map(function (u) { return el('option', { value: u, text: u }); })));
    return el('div', { 'class': 'cr-campo cr-uf' }, [el('label', { 'for': 'cr-' + id, text: rotulo }), s]);
  }
  function v(id) { var e = document.getElementById('cr-' + id); return e ? String(e.value || '').trim() : ''; }
  function marcados(nome) { return Array.prototype.slice.call(raiz.querySelectorAll('input[name="' + nome + '"]:checked')).map(function (i) { return i.value; }); }
  var nomeEmp = SITE === 'nexits' ? 'a NEXITS' : 'a Mestre Engenharia';

  // ---------- montagem ----------
  var estilo = el('style', { text: CSS }); document.head.appendChild(estilo);
  var caixa = el('div', { 'class': 'cr', 'data-site': SITE }); raiz.appendChild(caixa);
  if (raiz.getAttribute('data-cabecalho') !== 'nao') {
    caixa.appendChild(el('h2', { text: 'Rede de parceiros técnicos e banco de talentos' }));
    caixa.appendChild(el('p', { 'class': 'cr-sub', text: 'Engenheiros, arquitetos, técnicos e empresas especializadas que querem atender com ' + nomeEmp + ' no Rio Grande do Sul, em Santa Catarina, no Paraná e em São Paulo. O cadastro é analisado pela nossa gestão e você é chamado quando surge um serviço compatível com a sua área e a sua região.' }));
    caixa.appendChild(el('ol', { 'class': 'cr-passos' }, [['Cadastro', 'Seus dados, as atividades que executa e onde atende.'], ['Análise', 'Formação, registro profissional e documentos.'], ['Credenciamento', 'Conversa técnica e alinhamento do padrão de entrega.'], ['Convocação', 'Por tipo de serviço e por região.']]
      .map(function (p) { return el('li', {}, [el('b', { text: p[0] }), p[1]]); })));
  }
  var form = el('form', { novalidate: 'novalidate' }); caixa.appendChild(form);

  // 1. perfil
  var perfis = el('div', { 'class': 'cr-perfil', role: 'radiogroup', 'aria-label': 'Como você quer se cadastrar' }, [['parceiro', 'Parceiro técnico', 'Profissional autônomo ou empresa que presta serviço por demanda.'], ['talento', 'Banco de talentos', 'Quero trabalhar na equipe e deixar meu currículo.']].map(function (p, i) {
    var r = el('input', { type: 'radio', name: 'perfil', value: p[0] }); if (!i) r.checked = true;
    var l = el('label', { 'class': i ? '' : 'cr-on' }, [r, el('b', { text: p[1] }), el('span', { text: p[2] })]);
    r.addEventListener('change', function () { Array.prototype.forEach.call(perfis.children, function (x) { x.className = x.querySelector('input').checked ? 'cr-on' : ''; }); busca.hidden = marcados('perfil')[0] !== 'talento'; });
    return l;
  }));
  var busca = el('div', { 'class': 'cr-campo cr-inteiro cr-busca' }, [el('label', { 'for': 'cr-interesse', text: 'O que você procura' }), el('select', { id: 'cr-interesse', name: 'interesse' }, INTERESSES.map(function (t) { return el('option', { value: t, text: t }); }))]);
  busca.hidden = true;
  form.appendChild(el('div', { 'class': 'cr-bloco' }, [el('h3', { text: '1. Como você quer se cadastrar' }), perfis, busca]));

  // 2. dados
  form.appendChild(el('div', { 'class': 'cr-bloco' }, [el('h3', { text: '2. Seus dados' }), el('div', { 'class': 'cr-grade' }, [
    campo('nome', 'Nome completo', { autocomplete: 'name', maxlength: 120, required: 'required' }),
    campo('empresa_nome', 'Empresa (se tiver)', { autocomplete: 'organization', maxlength: 120 }),
    campo('email', 'E-mail', { type: 'email', autocomplete: 'email', maxlength: 160, inputmode: 'email' }),
    campo('whatsapp', 'WhatsApp com DDD', { type: 'tel', autocomplete: 'tel', maxlength: 20, inputmode: 'tel', placeholder: '(47) 90000-0000' }),
    campo('formacao', 'Formação', { maxlength: 120, placeholder: 'Engenheiro civil, técnico em agrimensura...' }),
    campo('registro', 'Registro no conselho (se tiver)', { maxlength: 120, placeholder: 'CREA/SC 000000-0' }),
    el('div', { 'class': 'cr-linha' }, [campo('cidade_mora', 'Cidade onde mora', { maxlength: 70, autocomplete: 'address-level2' }), selUf('uf_mora', 'Estado')]),
    campo('cnpj', 'CNPJ (se atender como empresa)', { maxlength: 18, inputmode: 'numeric' })
  ])]));

  // 3. atividades
  var ordem = AREAS.slice().sort(function (a, b) { return (a.empresa === SITE ? 0 : a.empresa === 'grupo' ? 1 : 2) - (b.empresa === SITE ? 0 : b.empresa === 'grupo' ? 1 : 2); });
  form.appendChild(el('div', { 'class': 'cr-bloco' }, [el('h3', { text: '3. Atividades que você executa' }),
    el('div', { 'class': 'cr-areas' }, ordem.map(function (a) { return el('fieldset', {}, [el('legend', { text: a.area })].concat(a.servicos.map(function (s) { return el('label', {}, [el('input', { type: 'checkbox', name: 'servicos', value: s }), s]); }))); })),
    el('div', { style: 'margin-top:14px' }, [campo('outras', 'Outras atividades', { maxlength: 300, placeholder: 'O que você faz e não está na lista' })])]));

  // 4. onde atende
  var fichas = el('div', { 'class': 'cr-fichas', 'aria-live': 'polite' });
  function desenhaCidades() {
    fichas.textContent = '';
    cidades.forEach(function (c, i) { fichas.appendChild(el('span', { 'class': 'cr-ficha' }, [c, el('button', { type: 'button', 'aria-label': 'Tirar ' + c, text: '×', onclick: function () { cidades.splice(i, 1); desenhaCidades(); } })])); });
  }
  function poeCidade() {
    var c = v('cidade_at').replace(/[\/,;]+/g, ' ').replace(/\s+/g, ' ').trim(), u = v('uf_at');
    if (c.length < 2 || !u) { erro('Escreva a cidade e escolha o estado para adicionar.'); return; }
    var t = c + '/' + u; erro('');
    if (cidades.length < 60 && cidades.map(function (x) { return x.toLowerCase(); }).indexOf(t.toLowerCase()) < 0) cidades.push(t);
    document.getElementById('cr-cidade_at').value = ''; desenhaCidades(); document.getElementById('cr-cidade_at').focus();
  }
  var cidAt = campo('cidade_at', 'Cidade que atende', { maxlength: 70 });
  cidAt.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); poeCidade(); } });
  form.appendChild(el('div', { 'class': 'cr-bloco' }, [el('h3', { text: '4. Onde você atende' }), el('div', { 'class': 'cr-grade' }, [
    el('div', { 'class': 'cr-campo cr-inteiro' }, [el('label', { 'for': 'cr-abrangencia', text: 'Área de atuação' }), el('select', { id: 'cr-abrangencia', name: 'abrangencia' }, [['Só as cidades listadas', 'Só as cidades que eu listar'], ['Estado todo', 'O estado todo (marque os estados)'], ['Brasil', 'Todo o Brasil']].map(function (o) { return el('option', { value: o[0], text: o[1] }); }))]),
    el('div', { 'class': 'cr-campo cr-inteiro' }, [el('label', { text: 'Estados em que atende' }), el('div', { 'class': 'cr-ufs' }, REDE.map(function (u) { return el('label', {}, [el('input', { type: 'checkbox', name: 'ufs', value: u }), u]); })),
      el('p', { 'class': 'cr-sub', style: 'margin:.3rem 0 0', text: 'Atende outro estado? Adicione as cidades abaixo.' })]),
    el('div', { 'class': 'cr-linha cr-inteiro' }, [cidAt, selUf('uf_at', 'Estado'), el('button', { type: 'button', 'class': 'cr-btn2', text: '+ Adicionar cidade', onclick: poeCidade })]),
    el('div', { 'class': 'cr-inteiro' }, [fichas]),
    campo('disponibilidade', 'Disponibilidade e equipamentos', { maxlength: 160, placeholder: 'Dias da semana, veículo próprio, drone, receptor GNSS...' }, true)
  ])]));

  // 5. documentos
  var lista = el('ul', { 'class': 'cr-arqs' }), entrada = el('input', { type: 'file', multiple: 'multiple', accept: '.pdf,.jpg,.jpeg,.png,.webp,.docx,application/pdf,image/jpeg,image/png,image/webp', 'class': 'cr-some', id: 'cr-arq', tabindex: '-1' });
  function desenhaArqs() {
    lista.textContent = '';
    arquivos.forEach(function (a, i) {
      var s = el('select', { 'aria-label': 'Tipo do documento ' + a.nome, onchange: function () { a.tipo = s.value; } }, Object.keys(DOCS).map(function (k) { var o = el('option', { value: k, text: DOCS[k] }); if (k === a.tipo) o.selected = true; return o; }));
      lista.appendChild(el('li', {}, [el('span', { text: a.nome + ' · ' + (a.tam / 1048576).toFixed(1).replace('.', ',') + ' MB' }), s, el('button', { type: 'button', 'class': 'cr-btn2', text: 'Tirar', onclick: function () { arquivos.splice(i, 1); desenhaArqs(); } })]));
    });
  }
  function palpite(n) { n = n.toLowerCase(); return /curr|cv|resume/.test(n) ? 'curriculo' : /crea|cau|crt|creci|carteira|registro/.test(n) ? 'registro' : /diploma|certific/.test(n) ? 'diploma' : /portf|laudo|modelo/.test(n) ? 'portfolio' : /cat|art|acervo/.test(n) ? 'acervo' : /cnpj|contrato/.test(n) ? 'empresa' : 'outro'; }
  entrada.addEventListener('change', function () {
    var msg = '';
    Array.prototype.forEach.call(entrada.files, function (f) {
      if (arquivos.length >= MAX_ARQ) { msg = 'São no máximo ' + MAX_ARQ + ' arquivos.'; return; }
      if (!/\.(pdf|jpe?g|png|webp|docx)$/i.test(f.name)) { msg = 'Envie PDF, imagem (JPG, PNG) ou Word (.docx).'; return; }
      if (f.size > MAX_BYTES) { msg = 'Cada arquivo pode ter até 8 MB.'; return; }
      if (arquivos.reduce(function (s, a) { return s + a.tam; }, 0) + f.size > MAX_TOTAL) { msg = 'Os arquivos juntos passam de 18 MB.'; return; }
      arquivos.push({ nome: f.name, tam: f.size, tipo: palpite(f.name), arq: f });
    });
    entrada.value = ''; desenhaArqs(); erro(msg);
  });
  form.appendChild(el('div', { 'class': 'cr-bloco' }, [el('h3', { text: '5. Documentos (opcional)' }),
    el('p', { 'class': 'cr-sub', text: 'Currículo, registro no conselho, certificados, portfólio ou um laudo modelo. Até ' + MAX_ARQ + ' arquivos em PDF, imagem ou Word. Só a gestão tem acesso a eles.' }),
    entrada, el('button', { type: 'button', 'class': 'cr-btn2', text: '+ Escolher arquivos', onclick: function () { entrada.click(); } }), lista,
    el('div', { 'class': 'cr-grade', style: 'margin-top:14px' }, [campo('link', 'Site, portfólio ou LinkedIn (se tiver)', { type: 'url', maxlength: 300, placeholder: 'https://' }, true),
      campo('observacoes', 'Conte em poucas linhas a sua experiência', { tag: 'textarea', rows: '4', maxlength: 2000 }, true)])]));

  // armadilha para robô (fora da tela e fora da ordem do teclado)
  var armadilha = el('input', { type: 'text', name: 'site_da_empresa', id: 'cr-armadilha', tabindex: '-1', autocomplete: 'off' });
  form.appendChild(el('div', { 'class': 'cr-some', 'aria-hidden': 'true' }, [el('label', { 'for': 'cr-armadilha', text: 'Não preencha este campo' }), armadilha]));

  // aviso de privacidade e envio
  var aceite = el('input', { type: 'checkbox', id: 'cr-aceite' });
  form.appendChild(el('div', { 'class': 'cr-aviso', html: '<b>Aviso de privacidade.</b> Os dados e os documentos deste cadastro são tratados por <span data-cr="ctrl"></span> para avaliar o seu perfil em parcerias técnicas e oportunidades de trabalho na Mestre Engenharia e na NEXITS, empresas do mesmo grupo. O acesso é restrito à gestão. Não vendemos nem repassamos seus dados. Você pode pedir a correção ou a exclusão do cadastro a qualquer momento<span data-cr="contato"></span>.' }));
  caixa.querySelector('[data-cr=ctrl]').textContent = CONTROLADOR;
  if (CONTATO) caixa.querySelector('[data-cr=contato]').textContent = ' pelo ' + CONTATO;
  form.appendChild(el('label', { 'class': 'cr-aceite', 'for': 'cr-aceite' }, [aceite, 'Li o aviso de privacidade e autorizo o uso dos meus dados para esta finalidade.']));
  var pErro = el('p', { 'class': 'cr-erro', role: 'alert' }), botao = el('button', { type: 'submit', 'class': 'cr-btn', text: 'Enviar cadastro' });
  form.appendChild(pErro); form.appendChild(botao);
  function erro(t) { pErro.textContent = t || ''; }

  function emBase64(arq) { return new Promise(function (ok, falha) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { falha(new Error('leitura')); }; r.readAsDataURL(arq); }); }
  function monta() {
    var mora = v('cidade_mora'), ufm = v('uf_mora');
    var perfil = marcados('perfil')[0] || 'parceiro';
    return { perfil: perfil, interesse: perfil === 'talento' ? v('interesse') : '', nome: v('nome'), empresa_nome: v('empresa_nome'), cnpj: v('cnpj'), email: v('email'), whatsapp: v('whatsapp'), formacao: v('formacao'), registro: v('registro'),
      cidade_base: mora && ufm ? mora + '/' + ufm : mora, servicos: marcados('servicos'), outras: v('outras'), abrangencia: v('abrangencia'), ufs: marcados('ufs'), cidades: cidades.slice(), disponibilidade: v('disponibilidade'), link: v('link'), observacoes: v('observacoes') };
  }
  function confere(d) {
    if (d.nome.length < 3) return ['nome', 'Informe o seu nome completo.'];
    var temEmail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email), temFone = d.whatsapp.replace(/\D/g, '').length >= 10;
    if (d.email && !temEmail) return ['email', 'Confira o e-mail.'];
    if (!temEmail && !temFone) return ['whatsapp', 'Informe um e-mail ou um WhatsApp com DDD para o retorno.'];
    if (!d.servicos.length && !d.outras) return ['outras', 'Marque ao menos uma atividade ou descreva o que você faz.'];
    if (d.abrangencia === 'Só as cidades listadas' && !d.cidades.length) return ['cidade_at', 'Adicione ao menos uma cidade que você atende.'];
    if (d.abrangencia === 'Estado todo' && !d.ufs.length) return ['abrangencia', 'Marque o estado em que você atende.'];
    if (d.link && !/^https?:\/\//i.test(d.link)) return ['link', 'O endereço do site começa com https://'];
    if (!aceite.checked) return ['aceite', 'Para enviar é preciso aceitar o aviso de privacidade.'];
    return null;
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (enviando) return;
    var d = monta(), falta = confere(d);
    if (falta) { erro(falta[1]); var alvo = document.getElementById('cr-' + falta[0]); if (alvo) alvo.focus(); return; }
    if (!URL_ENVIO) { erro('O envio ainda não está ligado nesta página. Fale com a nossa equipe.'); return; }
    enviando = true; botao.disabled = true; botao.textContent = arquivos.length ? 'Enviando os documentos...' : 'Enviando...'; erro('');
    Promise.all(arquivos.map(function (a) { return emBase64(a.arq).then(function (b) { return { nome: a.nome, tipo: a.tipo, b64: b }; }); })).then(function (arqs) {
      return fetch(URL_ENVIO, { method: 'POST', body: JSON.stringify({ acao: 'cadastro', site: SITE, versao_aviso: VERSAO_AVISO, consentimento: true, armadilha: armadilha.value, tempo: Math.round((Date.now() - abriu) / 1000), dados: d, arquivos: arqs }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.erro) || '');
      caixa.textContent = '';
      caixa.appendChild(el('div', { 'class': 'cr-bloco cr-ok', role: 'status' }, [el('div', { 'class': 'cr-selo', text: '✓' }), el('h2', { text: 'Cadastro recebido' }),
        el('p', { text: 'Obrigado, ' + d.nome.split(' ')[0] + '. Seu cadastro entrou na nossa base e será analisado pela gestão. Entramos em contato quando houver um serviço ou uma oportunidade compatível com o seu perfil e a sua região.' }),
        el('p', { 'class': 'cr-sub', text: 'Protocolo: ' + String(j.protocolo || '') })]));
      caixa.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) {
      enviando = false; botao.disabled = false; botao.textContent = 'Enviar cadastro';
      erro(e && e.message && e.message !== 'leitura' && !/fetch|network|json/i.test(e.message) ? e.message : 'Não foi possível enviar agora. Confira a conexão e tente de novo.');
    });
  });
})();
