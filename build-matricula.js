// Página de venda da análise prévia de matrícula: /analise-de-matricula/ (30/12/2026).
// Usa os mesmos blocos das páginas de serviço (assets/style.css) e aproveita o cabeçalho, a barra do topo e o rodapé da página
// de política de privacidade, gerada logo antes pelo build-pages.js: mudou o menu ou o rodapé, esta página acompanha.
// Roda sozinho (node build-matricula.js) ou no fim do build. Preço e textos: aprovados pelo Robson em 30/12/2026.
const fs = require('fs');
const path = require('path');

module.exports = function ({ SITE, dir }) {
  const base = fs.readFileSync(path.join(dir, 'politica-de-privacidade', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
  const corta = (de, ate) => { const i = base.indexOf(de), f = base.indexOf(ate, i); if (i < 0 || f < 0) throw new Error('build-matricula: não achei ' + de); return base.slice(i, f); };
  const topo = corta('<body>', '<section'), rodape = base.slice(base.indexOf('<footer'));
  const gtm = corta('<!-- Google Tag Manager (cuida', '<title>').replace(/\n+$/, '\n');

  const URL_PAG = SITE + '/analise-de-matricula/';
  const TITULO = 'Análise Prévia de Matrícula de Imóvel | Mestre Engenharia';
  const DESC = 'Relatório técnico da matrícula do imóvel em até 48 horas úteis: área, confrontantes, averbações, ônus, localização, APP e zoneamento. R$ 684,40.';
  const FOTO = '1450101499163-c8848c66ca85';
  const wa = t => 'https://wa.me/5547991550224?text=' + encodeURIComponent(t);
  const PEDIR = wa('Olá, vim pelo site da Mestre Engenharia e quero pedir a análise prévia de uma matrícula (R$ 684,40).');
  const ADICIONAL = wa('Olá, vim pelo site da Mestre Engenharia e quero incluir uma matrícula adicional no meu pedido de análise (R$ 568,40 cada).');
  const DADOS = wa('Olá, já paguei a análise de matrícula e quero enviar os dados e o PDF.');
  const ico = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const SETA = ico('M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z'), OK = ico('M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z');
  const botao = (href, texto, cls) => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener">${texto} ${SETA}</a>`;

  const recebe = ['Relatório técnico em PDF, em linguagem simples', 'Desenho do polígono descrito e localização no mapa', 'Quadro com os registros, averbações e ônus que constam na matrícula', 'Pontos de atenção com classificação de risco: verde, amarelo ou vermelho', 'Entrega em até 48 horas úteis após a matrícula legível'];
  const inclui = [
    ['M20.5 3 15 5.1 9 3 3.4 4.9c-.2.1-.4.3-.4.5v15.1c0 .3.2.5.5.5L9 18.9l6 2.1 5.6-1.9c.2-.1.4-.3.4-.5V3.5c0-.3-.2-.5-.5-.5zM15 19l-6-2.1V5l6 2.1V19z', 'Geometria e localização', 'Medidas e confrontações, área, desenho do polígono descrito e localização no mapa, com alerta quando a descrição não fecha ou diverge do local.'],
    ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z', 'Histórico e ônus', 'Quadro com os registros e averbações, destacando hipoteca, alienação fiduciária, penhora, indisponibilidade, usufruto e servidão quando constarem.'],
    ['M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z', 'Pontos de atenção técnica', 'Sobreposição com APP, zoneamento e restrições urbanísticas, além de uma classificação simples de risco: verde, amarelo ou vermelho.']
  ];
  const etapas = [
    ['Pedido', 'Peça pelo WhatsApp e pague por Pix, com 5% de desconto, ou cartão.'],
    ['Matrícula', 'Envie a matrícula atualizada em PDF e conte o seu objetivo: compra, financiamento ou leilão.'],
    ['Análise técnica', 'Nossa equipe técnica analisa a matrícula e prepara o relatório.'],
    ['Entrega', 'Você recebe o relatório em PDF em até 48 horas úteis, com o próximo passo indicado, se houver.']
  ];
  const faq = [
    ['Isso substitui um advogado?', 'Não. O relatório é técnico, de engenharia. Ele não é parecer jurídico e não substitui certidões. Quando houver ponto jurídico relevante, indicamos que você consulte um advogado.'],
    ['Preciso enviar a matrícula?', 'Sim, de preferência a certidão de inteiro teor emitida há menos de 30 dias. Podemos indicar como pedir no cartório ou pela internet.'],
    ['E se a matrícula estiver ilegível ou for muito antiga?', 'Avisamos antes de começar e propomos uma análise completa, com prazo e preço próprios.'],
    ['Serve para imóvel rural?', 'Sim, inclusive com análise de APP. Imóveis com mais de uma matrícula pedem uma análise por matrícula.']
  ];
  const condicoes = [
    'O prazo de até 48 horas úteis conta a partir do pagamento e do recebimento da matrícula legível.',
    'O relatório é técnico, de engenharia. Não é parecer jurídico nem substitui certidões.',
    'Os valores já incluem os impostos de 16%. Pagamento por Pix à vista, com 5% de desconto, ou cartão em até 2x sem juros. A análise não inclui ART; se o caso exigir, a taxa é cobrada à parte.',
    'Se a matrícula não permitir a análise padrão, você escolhe entre enviar outra certidão, contratar a análise completa ou receber o reembolso.',
    'Os documentos recebidos são usados apenas para este serviço e tratados conforme a LGPD.'
  ];
  const tira = t => t.replace(/<[^>]+>/g, '');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', name: 'Análise prévia de matrícula de imóvel', description: DESC, url: URL_PAG, areaServed: ['Santa Catarina', 'Paraná', 'Rio Grande do Sul'],
      provider: { '@type': 'Organization', '@id': SITE + '/#org', name: 'Mestre Engenharia Avaliações e Perícias', url: SITE },
      offers: { '@type': 'Offer', price: '684.40', priceCurrency: 'BRL', url: URL_PAG } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Análise prévia de matrícula', item: URL_PAG }] },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: tira(a) } })) }
  ] };

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
${gtm}<title>${TITULO}</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="${URL_PAG}">
<link rel="icon" type="image/x-icon" href="/assets/img/favicon.ico">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/img/apple-touch-icon.png">
<meta property="og:title" content="${TITULO}">
<meta property="og:description" content="${DESC}">
<meta property="og:type" content="website">
<meta property="og:url" content="${URL_PAG}">
<meta property="og:image" content="${SITE}/assets/img/logo-central-branco-dourado.png">
<meta property="og:locale" content="pt_BR">
<link rel="preload" as="image" href="/assets/img/fotos/${FOTO}-w900.webp" type="image/webp" media="(max-width:640px)" fetchpriority="high">
<link rel="stylesheet" href="/assets/style.css">
<style>
.mat-hero .svc-bg{background-image:url('/assets/img/fotos/${FOTO}-w1600.webp')}
@media(max-width:640px){.mat-hero .svc-bg{background-image:url('/assets/img/fotos/${FOTO}-w900.webp')}}
.precos{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:stretch}
.preco{display:flex;flex-direction:column;background:var(--white);border:1px solid rgba(6,37,61,.1);border-top:3px solid var(--gold-line);border-radius:var(--r);padding:36px 32px}
.preco.dest{border-top-color:var(--gold);box-shadow:var(--shadow-light)}
.preco h3{font-size:1.05rem;color:var(--navy);margin-bottom:12px}
.preco .val{font-family:'Montserrat',sans-serif;font-weight:800;color:var(--navy);font-size:clamp(2rem,4vw,2.7rem);line-height:1.1}
.preco .val small{font-size:1rem;font-weight:600}
.preco .pix{margin:12px 0;color:var(--navy);font-weight:700}
.preco .det{color:var(--ink-2);margin-bottom:26px;line-height:1.6}
.preco .btn{margin-top:auto;justify-content:center;text-align:center}
.mat-nota{margin-top:26px;color:var(--ink-2)}
.mat-nota a{color:var(--navy);font-weight:600;text-decoration:underline}
.mat-cond{padding-left:22px}
.mat-cond li{margin:10px 0;line-height:1.65;color:var(--ink-2)}
@media(max-width:760px){.precos{grid-template-columns:1fr}.preco{padding:28px 22px}}
</style>
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
${topo}
<section class="svc-hero mat-hero">
  <div class="svc-bg"></div>
  <div class="wrap">
    <div class="crumb"><a href="/">Início</a>${SETA}<a href="/#servicos">Serviços</a>${SETA}<span>Análise prévia de matrícula</span></div>
    <h1>Antes de comprar, saiba o que a matrícula diz sobre o imóvel.</h1>
    <p>Em até 48 horas úteis você recebe um relatório técnico, em linguagem simples, com a geometria do imóvel, o histórico de atos, os ônus registrados e os pontos de atenção técnica.</p>
    <div class="hero-ctas">
      ${botao(PEDIR, 'Pedir minha análise', 'btn-gold')}
      <a class="btn btn-ghost" href="#preco">Ver o preço</a>
    </div>
  </div>
</section>

<section class="section light dir">
  <div class="wrap">
    <div class="dir-grid">
      <div class="dir-answer reveal">
        <span class="kicker">Por que analisar</span>
        <p>A matrícula conta a história do imóvel. Ônus, áreas que não batem e construções sem averbação aparecem nela, mas nem sempre são fáceis de ler. A equipe da Mestre traduz o documento para você antes de dar o sinal ou assinar a escritura.</p>
        ${botao(PEDIR, 'Pedir minha análise', 'btn-navy')}
      </div>
      <div class="dir-deliver reveal d1">
        <span class="kicker">O que você recebe</span>
        <ul>
          ${recebe.map(r => `<li>${OK}<span>${r}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section light" id="incluso">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">O que analisamos</span>
      <h2>Entrega técnica, clara e assinada.</h2>
    </div>
    <div class="inc-grid">
      ${inclui.map(([d, b, s], i) => `<div class="inc reveal${i ? ' d' + i : ''}">${ico(d)}<b>${b}</b><span>${s}</span></div>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section dark" id="como-funciona">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Como funciona</span>
      <h2>Sem surpresa de prazo, de escopo ou de custo.</h2>
    </div>
    <div class="steps">
      ${etapas.map(([h, p], i) => `<div class="step reveal${i ? ' d' + i : ''}"><div class="n"></div><span class="idx">Etapa 0${i + 1}</span><h3>${h}</h3><p>${p}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section mistbg" id="preco">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Preço fechado</span>
      <h2>Escolha e peça pelo WhatsApp.</h2>
      <p>Valores com impostos de 16% incluídos. Pix à vista com 5% de desconto ou cartão em até 2x sem juros. Entrega em até 48 horas úteis após o recebimento da matrícula legível. A análise não inclui ART; se o caso exigir, a taxa é cobrada à parte.</p>
    </div>
    <div class="precos">
      <div class="preco dest reveal">
        <h3>Uma matrícula</h3>
        <div class="val">R$ 684,40</div>
        <p class="pix">No Pix à vista: R$ 650,18 (5% de desconto).</p>
        <p class="det">Honorários R$ 590 + impostos de 16% (R$ 94,40). Relatório técnico completo de uma matrícula urbana ou rural.</p>
        ${botao(PEDIR, 'Pedir minha análise', 'btn-gold')}
      </div>
      <div class="preco reveal d1">
        <h3>Matrícula adicional</h3>
        <div class="val">R$ 568,40 <small>cada</small></div>
        <p class="pix">No Pix à vista: R$ 539,98 (5% de desconto).</p>
        <p class="det">Honorários R$ 490 + impostos de 16% (R$ 78,40). Vale só junto com a primeira, no mesmo pedido.</p>
        ${botao(ADICIONAL, 'Incluir outra matrícula', 'btn-navy')}
      </div>
    </div>
    <p class="mat-nota">Já pagou? <a href="${DADOS}" target="_blank" rel="noopener">Envie os dados do pedido</a>. Ao pedir, você concorda com as <a href="#condicoes">condições do serviço</a>.</p>
  </div>
</section>

<section class="section light faq">
  <div class="wrap" style="max-width:900px">
    <div class="section-head center reveal">
      <span class="kicker center">Dúvidas frequentes</span>
      <h2>Sobre a análise de matrícula.</h2>
    </div>
    ${faq.map(([q, a]) => `<details class="reveal"><summary>${q}</summary><div class="faq-body">${a}</div></details>`).join('\n    ')}
  </div>
</section>

<section class="section mistbg" id="condicoes">
  <div class="wrap" style="max-width:900px">
    <div class="section-head reveal" style="margin-bottom:28px">
      <span class="kicker">Condições</span>
      <h2>Condições do serviço.</h2>
    </div>
    <ul class="mat-cond">
      ${condicoes.map(c => `<li>${c}</li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="section light" style="padding-top:72px">
  <div class="wrap">
    <div class="svc-cta reveal">
      <div>
        <h3>Pronto para começar?</h3>
        <p>O relatório é técnico e informativo. Decisões de compra devem considerar também as certidões e a orientação jurídica.</p>
      </div>
      ${botao(PEDIR, 'Pedir minha análise', 'btn-gold')}
    </div>
    <div style="margin-top:60px" class="reveal">
      <span class="kicker">Você também pode precisar</span>
      <div class="rel-grid" style="margin-top:20px">
        <a class="rel" href="/servicos/avaliacao.html"><b>Avaliação de Imóveis</b>${SETA}</a>
        <a class="rel" href="/servicos/regularizacao.html"><b>Regularização de Imóveis</b>${SETA}</a>
        <a class="rel" href="/servicos/topografia.html"><b>Topografia e Drones</b>${SETA}</a>
      </div>
    </div>
  </div>
</section>
${rodape}`;
  if (html.includes('\u2014')) throw new Error('build-matricula: travessão longo no texto');
  fs.mkdirSync(path.join(dir, 'analise-de-matricula'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'analise-de-matricula', 'index.html'), html, 'utf8');
  console.log('gerado: analise-de-matricula/index.html');
};
if (require.main === module) module.exports({ SITE: 'https://www.mestreengenharia.com', dir: __dirname });
