/* Gera as subpáginas de serviço em servicos/*.html
   Uso: node build.js */
const fs = require('fs');
const path = require('path');

const SITE = 'https://www.mestreengenharia.com';
const WA = 'https://wa.me/5547991550224?text=';
const msg = t => WA + encodeURIComponent(`Olá, vim pelo site da Mestre Engenharia e preciso de ${t}.`);

// Título da aba: até 60 caracteres. A marca só entra quando cabe (o Google já mostra o nome do site acima do título).
const fullTitle = t => (t + ' | Mestre Engenharia').length <= 60 ? t + ' | Mestre Engenharia' : t;

// Etapas do atendimento (seção "Como funciona" das páginas de serviço). Um serviço pode trazer as suas em `steps`.
const STEPS = [
  { t: 'Primeiro contato', p: 'Você conta o caso pelo WhatsApp e envia o que tiver em mãos: matrícula, projeto, fotos ou o processo. A gente indica o serviço certo.' },
  { t: 'Proposta por escrito', p: 'Escopo, prazo e valor fechados antes de qualquer trabalho.' },
  { t: 'Execução técnica', p: 'Vistoria, coleta de dados e análise conforme as normas da ABNT aplicáveis ao caso.' },
  { t: 'Entrega e suporte', p: 'Laudo ou parecer assinado, com ART, e apoio nos desdobramentos, inclusive em juízo.' }
];

// Cidades atendidas num raio de 100 km de Itajaí (mesma lista da home e do schema).
const CITIES = [
  { t: 'Litoral Norte', c: 'Itajaí · Navegantes · Balneário Camboriú · Camboriú · Penha · Balneário Piçarras · Barra Velha · Itapema · Porto Belo · Bombinhas · Tijucas' },
  { t: 'Vale do Itajaí', c: 'Blumenau · Brusque · Gaspar · Ilhota · Luiz Alves · Guabiruba · Indaial · Timbó · Pomerode · Botuverá · Nova Trento · São João Batista' },
  { t: 'Norte e Grande Florianópolis', c: 'Joinville · Araquari · Jaraguá do Sul · Guaramirim · São Francisco do Sul · Governador Celso Ramos · Biguaçu · São José · Florianópolis' }
];

const ICONS = {
  check: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15-4-4 1.4-1.4L10 14.2l6.6-6.6L18 9l-8 8z"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 7V3.5L18.5 9H13zM8 13h8v2H8v-2zm0 4h8v2H8v-2z"/>',
  scale: '<path d="M12 3 2 8l10 5 8.4-4.2V15h2V8L12 3zM5 13.2V17c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.8l-7 3.5-7-3.5z"/>',
  home: '<path d="M4 21V9l8-6 8 6v12h-6v-7h-4v7H4z"/>',
  map: '<path d="M20.5 3 15 5 9 3 3.5 5c-.3.1-.5.4-.5.7v14.8c0 .4.4.6.7.5L9 19l6 2 5.5-2c.3-.1.5-.4.5-.7V3.5c0-.4-.4-.6-.5-.5zM15 19l-6-2.1V5l6 2.1V19z"/>',
  drone: '<path d="M22 16v-2l-8.5-5V3.5a1.5 1.5 0 0 0-3 0V9L2 14v2l8.5-2.5V19L8 20.5V22l4-1 4 1v-1.5L13.5 19v-5.5L22 16z"/>',
  chart: '<path d="M3 21h18v-2H3v2zM5 8h2v9H5V8zm5-5h2v14h-2V3zm5 8h2v6h-2v-6z"/>',
  eye: '<path d="M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
  leaf: '<path d="M17 8C8 10 5.9 16.2 3.8 21.3l1.9.7.9-2.3c.5.2 1 .3 1.4.3C19 20 22 3 22 3c-1 2-9 2.3-13 3.3S3 10.9 3 12.3c0 1.4 1.2 2.7 1.2 2.7C7 8 17 8 17 8z"/>',
  drop: '<path d="M12 2S5 9.3 5 14a7 7 0 0 0 14 0c0-4.7-7-12-7-12z"/>',
  shield: '<path d="M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4z"/>',
  gear: '<path d="M19.4 13a7.9 7.9 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a8 8 0 0 0-1.7-1l-.4-2.7h-4l-.4 2.7c-.6.3-1.2.6-1.7 1l-2.5-1-2 3.5L6.6 11a7.9 7.9 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.7h4l.4-2.7c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5-2.3-1.6zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/>',
  key: '<path d="M12.7 10a5.5 5.5 0 1 0 0 4H16v3h3v-3h3v-4H12.7zM7 14.5A2.5 2.5 0 1 1 7 9.5a2.5 2.5 0 0 1 0 5z"/>',
  pin: '<path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>'
};
const I = k => `<svg viewBox="0 0 24 24">${ICONS[k] || ICONS.check}</svg>`;

const SERVICES = [
  {
    slug: 'avaliacao',
    nav: 'Avaliação de Imóveis',
    title: 'Avaliação de Imóveis Urbanos e Rurais',
    h1: 'Avaliação de Imóveis Urbanos e Rurais em Itajaí e SC',
    seoTitle: 'Avaliação de Imóveis em Itajaí: Laudo NBR 14653 com ART',
    seoDesc: 'Laudo de avaliação de imóveis em Itajaí e região pela NBR 14653, aceito por bancos, juízes e cartórios. A partir de R$ 1.900, com proposta sem compromisso.',
    tagline: 'O valor justo e fundamentado do seu imóvel, com laudo conforme a NBR 14653. Aceito por bancos, juízos e órgãos públicos.',
    img: '../assets/img/fotos/1560518883-ce09059eeffa-w1600.webp',
    imgMobile: '../assets/img/fotos/1560518883-ce09059eeffa-w900.webp',
    wa: 'um laudo de avaliação de imóvel',
    waSuffix: 'Finalidade: ___',
    priceFrom: 1900,
    answer: 'Fazemos a avaliação de imóveis urbanos e rurais conforme a NBR 14653, com laudo assinado por engenheiro registrado no CREA e no IBAPE/SC. O laudo é aceito por bancos, juízos, cartórios e órgãos públicos. É um serviço técnico contratado: laudos urbanos partem de R$ 1.900 e a proposta traz valor e prazo antes de qualquer trabalho. Atendemos Itajaí, Balneário Camboriú, Florianópolis e todo o Sul.',
    deliver: ['Laudo de avaliação em PDF, com fotos, pesquisa de mercado e tratamento estatístico', 'Metodologia e grau de fundamentação conforme a NBR 14653', 'Memória de cálculo e anexos: matrícula, plantas e comparáveis', 'ART registrada no CREA-SC', 'Prazo de entrega definido na proposta'],
    introTitle: 'Saber o valor real muda a sua negociação.',
    intro: 'Uma avaliação bem feita evita que você venda barato, compre caro ou aceite uma indenização injusta. Nossos laudos analisam mercado, localização, acessos, zoneamento e o potencial de uso do imóvel, sempre com os métodos científicos da NBR 14653. Somos engenheiros avaliadores e peritos avaliadores com atuação em Itajaí, Balneário Camboriú, Florianópolis e em todo o litoral catarinense.',
    includes: [
      { i: 'home', b: 'Imóveis urbanos', s: 'Casas, apartamentos, salas comerciais, terrenos e galpões, para compra, venda e garantia bancária.' },
      { i: 'leaf', b: 'Imóveis rurais', s: 'Fazendas, sítios e chácaras, com análise de solo, benfeitorias, produtividade e Laudo de VTN para o ITR.' },
      { i: 'scale', b: 'Avaliações judiciais', s: 'Laudos para inventários, partilhas, execuções, desapropriações e disputas societárias.' },
      { i: 'chart', b: 'Laudo de valor de mercado', s: 'Laudo técnico com ART para compra, venda e negociação: pesquisa de comparáveis, tratamento estatístico e valor fundamentado na NBR 14653.', wa: 'Olá, vim pelo site da Mestre Engenharia e preciso de um laudo de avaliação de imóvel. Finalidade: ___' },
      { i: 'doc', b: 'Cálculo de indenizações', s: 'Quantificação técnica para desapropriações, servidões de passagem e danos ao imóvel.' },
      { i: 'shield', b: 'Garantia e seguros', s: 'Avaliações para financiamento, hipoteca, alienação fiduciária e seguradoras.' }
    ],
    scenarios: [
      { i: 'key', b: 'Vou comprar ou vender', s: 'Saiba o valor de mercado real antes de assinar e negocie com segurança.' },
      { i: 'scale', b: 'Estou em um processo judicial', s: 'Inventário, partilha, execução ou desapropriação pedem laudo técnico fundamentado.' },
      { i: 'home', b: 'Preciso dar o imóvel em garantia', s: 'Bancos e credores exigem avaliação conforme a NBR 14653.' },
      { i: 'leaf', b: 'Declaro ITR de imóvel rural', s: 'O Laudo de VTN evita autuações e imposto pago a mais.' }
    ],
    norms: ['NBR 14653-1 · Procedimentos gerais', 'NBR 14653-2 · Imóveis urbanos', 'NBR 14653-3 · Imóveis rurais', 'IBAPE'],
    faq: [
      { q: 'Quanto custa um laudo de avaliação de imóvel?', a: 'Laudos de imóveis urbanos a partir de R$ 1.900. O valor final depende do tipo de imóvel (apartamento, casa, terreno, galpão ou área rural), da finalidade do laudo e da urgência. A proposta com valor e prazo é enviada pelo WhatsApp.' },
      { q: 'A avaliação é gratuita?', a: 'Não. O laudo de avaliação é um trabalho técnico conforme a NBR 14653, com vistoria, pesquisa de mercado, tratamento estatístico e ART de engenheiro registrado no CREA. O orçamento é enviado sem compromisso de contratação.' },
      { q: 'Como saber quanto vale meu imóvel ou terreno?', a: 'O valor de mercado sai da comparação com imóveis semelhantes ofertados e vendidos na região, tratada por estatística, somada à análise de localização, área, padrão, conservação e do que o zoneamento permite construir. O laudo de avaliação documenta esse cálculo conforme a NBR 14653 e é assinado por engenheiro, com ART.' },
      { q: 'Qual a diferença entre avaliador de imóveis e corretor?', a: 'O corretor emite o PTAM, uma opinião de valor voltada à comercialização. O engenheiro avaliador, registrado no CREA e no IBAPE, elabora o laudo de avaliação conforme a NBR 14653, com pesquisa de mercado, tratamento estatístico e responsabilidade técnica (ART). É esse laudo que bancos, juízos e órgãos públicos exigem.' },
      { q: 'Fazem avaliação para inventário, partilha ou divórcio?', a: 'Sim. O laudo define o valor de mercado de cada bem para uma partilha justa entre herdeiros ou cônjuges e é aceito em processos judiciais e nos procedimentos extrajudiciais em cartório.' },
      { q: 'Quanto tempo leva uma avaliação de imóvel?', a: 'A maioria dos laudos urbanos fica pronta entre 7 e 15 dias depois da vistoria. Casos judiciais e rurais podem pedir mais tempo. Você recebe o prazo exato na proposta.' },
      { q: 'O laudo serve para banco e para a Justiça?', a: 'Sim. Os laudos seguem a NBR 14653 e são assinados por engenheiros registrados no CREA, com ART. É o que bancos, juízos e órgãos públicos exigem.' },
      { q: 'Vocês avaliam imóveis em outras cidades?', a: 'Sim. Atendemos Santa Catarina, Paraná e Rio Grande do Sul, a partir das nossas unidades de Itajaí e Florianópolis. O deslocamento entra na proposta.' }
    ],
    ctaTitle: 'Precisa de um laudo de avaliação?',
    ctaText: 'Conte a finalidade do laudo pelo WhatsApp e receba a proposta com valor e prazo.',
    note: {
      kicker: 'Opinião de preço x laudo técnico',
      title: 'Não é a mesma coisa, e o destino do documento mostra a diferença.',
      body: [
        'Uma opinião de preço, como a de corretor ou imobiliária, orienta a venda e não substitui um laudo. A Mestre Engenharia não emite opinião de preço.',
        'O engenheiro avaliador elabora o laudo de avaliação conforme a NBR 14653, com vistoria, pesquisa de mercado, tratamento estatístico e ART registrada no CREA.',
        'É esse laudo que bancos, juízes, cartórios e órgãos públicos exigem. Por ser um trabalho técnico, ele é contratado por proposta, com valor e prazo definidos.'
      ]
    },
    related: ['pericia', 'topografia', 'regularizacao']
  },
  {
    slug: 'pericia',
    nav: 'Perícia e Assistência Técnica',
    title: 'Perícia Judicial e Assistência Técnica',
    h1: 'Perícia Judicial e Assistência Técnica em Itajaí e SC',
    seoTitle: 'Perícia de Engenharia em Itajaí: Perito e Assistente Técnico',
    seoDesc: 'Perito engenheiro e assistente técnico em Itajaí e SC: quesitos, acompanhamento da perícia, parecer e impugnação de laudo. Mais de 500 nomeações judiciais.',
    tagline: 'Base técnica para decisões judiciais e apoio estratégico para advogados. Mais de 500 nomeações judiciais em SC, PR e RS.',
    img: '../assets/img/fotos/1450101499163-c8848c66ca85-w1600.webp',
    imgMobile: '../assets/img/fotos/1450101499163-c8848c66ca85-w900.webp',
    wa: 'assistência técnica judicial ou perícia',
    answer: 'Atuamos como peritos nomeados pelo juízo e como assistentes técnicos das partes em perícias de engenharia: avaliação, vícios construtivos, imóveis, obras e topografia. Mais de 500 nomeações judiciais em comarcas de SC, PR e RS, com trabalho fundamentado nas normas ABNT e no CPC.',
    deliver: ['Quesitos técnicos objetivos, entregues antes do prazo processual', 'Acompanhamento da vistoria pericial com registro próprio', 'Parecer técnico ou laudo pericial em PDF, com fotos, medições e fundamentação normativa', 'Impugnação técnica de laudo, ponto a ponto', 'ART registrada no CREA-SC'],
    introTitle: 'Engenharia aliada ao Direito.',
    intro: 'Atuamos como peritos nomeados pelo Juízo e como assistentes técnicos das partes. Produzimos prova técnica fundamentada nas normas ABNT e alinhada ao CPC, com uma equipe multidisciplinar que amplia as chances de êxito da ação.',
    includes: [
      { i: 'doc', b: 'Elaboração de quesitos', s: 'Perguntas técnicas objetivas e estratégicas, pensadas para a natureza de cada litígio.' },
      { i: 'eye', b: 'Acompanhamento pericial', s: 'Presença ativa na vistoria, registrando informações e garantindo que os pontos técnicos do caso apareçam no processo.' },
      { i: 'scale', b: 'Pareceres técnicos', s: 'Documentos embasados em normas e boas práticas para esclarecer fatos e sustentar argumentos.' },
      { i: 'shield', b: 'Impugnação de laudos', s: 'Análise crítica de laudos de terceiros, apontando inconsistências, omissões e interpretações equivocadas.' },
      { i: 'chart', b: 'Quantificação de danos', s: 'Cálculo de indenizações em desapropriações, vícios construtivos e disputas patrimoniais.' },
      { i: 'gear', b: 'Consultoria pré-processual', s: 'Análise técnica antes de ajuizar ou para acordos. Saiba a força do seu caso antes de litigar.' }
    ],
    scenarios: [
      { i: 'scale', b: 'Sou advogado(a) com perícia marcada', s: 'Assistente técnico para quesitos, acompanhamento e parecer, antes que o prazo corra.' },
      { i: 'doc', b: 'O laudo do processo me prejudicou', s: 'Uma impugnação técnica bem fundamentada pode reverter conclusões equivocadas.' },
      { i: 'home', b: 'Disputa sobre imóvel, obra ou vício construtivo', s: 'Prova técnica de engenharia para sustentar a tese.' },
      { i: 'gear', b: 'Preciso de um perito parceiro', s: 'Juízos de mais de 80 comarcas já contam com o nosso corpo técnico.' }
    ],
    norms: ['NBR 13752 · Perícias', 'NBR 14653 · Avaliações', 'CPC · arts. 464 a 480', 'IBAPE'],
    faq: [
      { q: 'Vocês fazem perícia de engenharia em Itajaí e região?', a: 'Sim. A sede fica em Itajaí e atendemos Itajaí, Balneário Camboriú, Navegantes, Brusque, Blumenau, Joinville e Florianópolis. Atuamos como assistentes técnicos de advogados e empresas e, quando nomeados pelo juízo, como peritos. Em outras comarcas de Santa Catarina, do Paraná e do Rio Grande do Sul, atendemos sob consulta.' },
      { q: 'Vocês fazem perícia em ações trabalhistas?', a: 'Sim, por meio da frente de <a href="trabalhista.html">perícia e assistência técnica trabalhista</a>, voltada a insalubridade e periculosidade, com base nas NR 15, NR 16 e NR 6.' },
      { q: 'Quanto custa um laudo pericial ou parecer técnico?', a: 'Na atuação como assistente técnico, os honorários são definidos em proposta, conforme a complexidade do caso, o volume do processo e o número de vistorias. Quando somos nomeados peritos do juízo, os honorários são arbitrados pelo juiz e depositados pela parte responsável. Nos dois casos, o orçamento é enviado sem compromisso de contratação.' },
      { q: 'Qual a diferença entre perito judicial e assistente técnico?', a: 'O perito judicial é o engenheiro nomeado pelo juiz, atua com imparcialidade e responde ao juízo. O assistente técnico é contratado por uma das partes para formular quesitos, acompanhar a perícia e apresentar parecer sobre o laudo. Atuamos nas duas funções, nunca no mesmo processo.' },
      { q: 'Qual o prazo para contratar um assistente técnico?', a: 'O ideal é logo depois da nomeação do perito. O CPC dá 15 dias para indicar assistente e apresentar quesitos (art. 465). Quanto antes, melhor a estratégia.' },
      { q: 'Vocês atuam em qual tipo de processo?', a: 'Ações que envolvem imóveis, obras, vícios construtivos, avaliações, desapropriações, servidões, usucapião, inventários e questões rurais e ambientais.' },
      { q: 'Atendem escritórios de advocacia de forma recorrente?', a: 'Sim. Somos parceiros técnicos de escritórios em SC, PR e RS, com condições especiais para demandas recorrentes.' }
    ],
    related: ['avaliacao', 'vistorias', 'ambiental']
  },
  {
    slug: 'topografia',
    nav: 'Topografia e Drones',
    title: 'Topografia, Georreferenciamento e Drones',
    h1: 'Topografia e Georreferenciamento com Drone em Itajaí e SC',
    seoTitle: 'Topografia e Georreferenciamento em Itajaí e SC com Drone',
    seoDesc: 'Levantamento topográfico, georreferenciamento INCRA/SIGEF e aerofotogrametria com drone em Itajaí e região. Planta, memorial e ART. Proposta pelo WhatsApp.',
    tagline: 'Precisão cartográfica para regularizar, projetar e construir: do georreferenciamento à aerofotogrametria com drone, da locação de obra ao monitoramento de estruturas.',
    img: '../assets/img/fotos/1610081340031-ea312b8a9d9a-w1600.webp',
    imgMobile: '../assets/img/fotos/1610081340031-ea312b8a9d9a-w900.webp',
    wa: 'um levantamento topográfico',
    answer: 'Executamos levantamentos topográficos, georreferenciamento certificado no SIGEF/INCRA e aerofotogrametria com drone, com ART e peças prontas para cartório, prefeitura e INCRA. Atendemos imóveis urbanos e rurais em Santa Catarina.',
    deliver: ['Planta e memorial descritivo com coordenadas georreferenciadas', 'Certificação no SIGEF para imóveis rurais', 'Ortofoto e modelo digital do terreno, quando há voo de drone', 'Arquivos digitais em DWG, PDF e KML', 'ART registrada no CREA-SC'],
    introTitle: 'Limites precisos, decisões seguras.',
    intro: 'Unimos equipamentos de alta precisão (estação total e GNSS) ao mapeamento aéreo com drones. O resultado são produtos cartográficos confiáveis para projetar, regularizar, locar obras, monitorar estruturas e sustentar processos judiciais, no campo e na cidade.',
    includes: [
      { i: 'map', b: 'Georreferenciamento', s: 'Rural (INCRA/SIGEF) e urbano, com definição exata de limites, confrontações e coordenadas oficiais.' },
      { i: 'drone', b: 'Aerofotogrametria com drone', s: 'Ortofotos, ortomosaicos, modelos digitais de terreno (MDT/MDS) e modelos 3D de grandes áreas em pouco tempo.' },
      { i: 'pin', b: 'Levantamento planialtimétrico', s: 'Base precisa de posição e cotas para projetos de arquitetura, engenharia, drenagem e loteamentos.' },
      { i: 'gear', b: 'Locação de obra', s: 'Marcação em campo de eixos, fundações e alinhamentos, transpondo o projeto para o terreno com exatidão.' },
      { i: 'chart', b: 'Monitoramento de recalques', s: 'Acompanhamento de deslocamentos e recalques em estruturas, taludes e edificações vizinhas.' },
      { i: 'scale', b: 'Volumetria e cálculo de volumes', s: 'Jazidas, aterros, silos e estoques quantificados com precisão para obras e mineração.' },
      { i: 'doc', b: 'Usucapião, retificação e desmembramento', s: 'Plantas e memoriais descritivos georreferenciados para regularização e ações judiciais.' }
    ],
    scenarios: [
      { i: 'map', b: 'Meu imóvel rural precisa de georreferenciamento', s: 'Exigência do INCRA para transferências, desmembramentos e financiamentos.' },
      { i: 'scale', b: 'Divisa em disputa ou usucapião', s: 'Levantamento técnico que vira prova nos autos.' },
      { i: 'home', b: 'Vou projetar ou lotear', s: 'Uma base planialtimétrica precisa evita erros caros de projeto.' },
      { i: 'chart', b: 'Preciso medir volumes de terra', s: 'Drones medem jazidas e aterros com rapidez e precisão.' }
    ],
    norms: ['Norma INCRA · SIGEF', 'NBR 13133 · Levantamentos', 'ANAC · Operação de drones'],
    faq: [
      { q: 'Quanto custa um levantamento topográfico?', a: 'Depende da área, do relevo, da vegetação e da finalidade: cartório, projeto ou INCRA. Enviamos a proposta após conhecer o imóvel, com prazo definido.' },
      { q: 'Fazem georreferenciamento e levantamento topográfico em Itajaí?', a: 'Sim. Atendemos Itajaí, Navegantes, Balneário Camboriú, Camboriú, Brusque, Blumenau e as demais cidades num raio de 100 km, com levantamento em campo e, quando indicado, drone. Para imóveis rurais mais distantes, o deslocamento entra na proposta.' },
      { q: 'Quais arquivos vocês entregam?', a: 'Planta, memorial descritivo e ART, além dos arquivos digitais em DWG, PDF e KML. No caso de voo com drone, também a ortofoto e o modelo digital do terreno.' },
      { q: 'Atendem imóveis rurais fora do litoral?', a: 'Sim. Fazemos georreferenciamento e levantamentos em todo o estado de Santa Catarina e em regiões vizinhas do Paraná e do Rio Grande do Sul.' },
      { q: 'O que é o georreferenciamento e quando é obrigatório?', a: 'É o levantamento que amarra os limites do imóvel a coordenadas oficiais. Para imóveis rurais, é obrigatório em transferências, desmembramentos, remembramentos e partilhas.' },
      { q: 'Drone substitui a topografia convencional?', a: 'Eles se complementam. O drone acelera o mapeamento de grandes áreas e gera produtos visuais ricos. Pontos de controle em solo garantem a precisão que as normas e os órgãos exigem.' },
      { q: 'Vocês cuidam do registro no cartório?', a: 'Sim. Nossa equipe conduz as diligências junto a INCRA, prefeituras e cartórios até a averbação final.' }
    ],
    related: ['regularizacao', 'avaliacao', 'ambiental']
  },
  {
    slug: 'regularizacao',
    nav: 'Regularização de Imóveis',
    title: 'Regularização de Imóveis e Regularização Fundiária',
    h1: 'Regularização de Imóveis em Itajaí e Região: Habite-se, Averbação e Usucapião',
    seoTitle: 'Regularização de Imóveis em Itajaí: Habite-se e Usucapião',
    seoDesc: 'Regularização de imóveis em Itajaí e região: Habite-se, averbação de construção, retificação de área, usucapião em cartório e REURB. Peça a proposta.',
    tagline: 'Transformamos a sua propriedade em um ativo legalmente reconhecido, do alvará ao registro em cartório.',
    img: '../assets/img/fotos/1454165804606-c3d57bc86b40-w1600.webp',
    imgMobile: '../assets/img/fotos/1454165804606-c3d57bc86b40-w900.webp',
    wa: 'regularização de imóvel',
    answer: 'Regularizamos imóveis do projeto ao registro: aprovação ou regularização da obra na prefeitura, Habite-se, CND do INSS da obra, retificação de área, usucapião extrajudicial e averbação na matrícula. Você acompanha o andamento e não precisa ir aos órgãos.',
    deliver: ['Projeto de regularização (as built) aprovado na prefeitura', 'Habite-se emitido', 'CND da obra na Receita Federal', 'Planta e memorial descritivo com ART para o cartório', 'Matrícula atualizada com a construção ou a área corrigida'],
    introTitle: 'Imóvel irregular vale menos e trava negócios.',
    intro: 'Construção sem averbação, área diferente da matrícula, pendência em órgão público: tudo isso impede financiamentos, vendas e inventários. A gente assume o processo técnico e administrativo completo para regularizar o seu imóvel.',
    includes: [
      { i: 'doc', b: 'Alvarás e Habite-se', s: 'Projetos de regularização e aprovação de edificações junto à prefeitura.' },
      { i: 'home', b: 'Averbação de construção', s: 'Atualização da matrícula com a área real construída, destravando venda e financiamento.' },
      { i: 'map', b: 'Retificação e desmembramento', s: 'Correção de área e divisas com mapa e memorial georreferenciado.' },
      { i: 'leaf', b: 'INCRA, CAR e ITR', s: 'Cadastro e revisão de imóveis rurais: CCIR, CAR e revisão de IPTU e ITR.' },
      { i: 'key', b: 'REURB e usucapião extrajudicial', s: 'Titulação de ocupações consolidadas e planta, memorial e ART para o usucapião em cartório, em apoio ao advogado.' },
      { i: 'gear', b: 'Trâmites completos', s: 'Diligências cartorárias e administrativas até o registro, sem você precisar correr atrás.' }
    ],
    scenarios: [
      { i: 'key', b: 'Não consigo vender ou financiar', s: 'Averbação e Habite-se destravam a operação no banco e no cartório.' },
      { i: 'doc', b: 'A área da matrícula não bate', s: 'A retificação de área georreferenciada corrige a divergência.' },
      { i: 'home', b: 'Construí sem aprovação', s: 'O projeto de regularização junto à prefeitura legaliza a edificação.' },
      { i: 'leaf', b: 'Herdei ou comprei imóvel rural irregular', s: 'INCRA, CAR e registro atualizados protegem o seu patrimônio.' }
    ],
    norms: ['Lei 13.465/2017 · REURB', 'Lei 6.015/73 · Registros Públicos', 'Norma INCRA · SIGEF'],
    faq: [
      { q: 'O que é preciso para averbar uma construção na matrícula?', a: 'Em regra: Habite-se emitido pela prefeitura, CND da obra na Receita Federal (INSS), projeto aprovado com ART e requerimento ao cartório de registro de imóveis. Cuidamos do levantamento, dos projetos e da <a href="../inss-de-obra-cnd/">regularização do INSS da obra</a>, entregando o processo pronto para o registro.' },
      { q: 'Como funciona o usucapião extrajudicial?', a: 'É o reconhecimento da propriedade direto no cartório, sem processo judicial, previsto no art. 216-A da Lei 6.015/73. O advogado conduz o pedido e o engenheiro elabora a planta e o memorial descritivo com ART, assinados pelos confrontantes. Fazemos a parte técnica e o levantamento georreferenciado em Itajaí, Balneário Camboriú, Florianópolis e região.' },
      { q: 'Como tirar o Habite-se de uma obra pronta?', a: 'O Habite-se é emitido pela prefeitura após uma vistoria que confirma que a obra foi executada conforme o projeto aprovado. Quando a obra saiu diferente do projeto ou foi feita sem alvará, é preciso um projeto de regularização (as built) antes do pedido. Em Itajaí e nas demais cidades da região, acompanhamos o processo do protocolo à emissão.' },
      { q: 'Quanto tempo leva uma regularização?', a: 'Varia com a prefeitura e o cartório. Averbações simples costumam levar de 30 a 90 dias. Retificações e REURB, alguns meses. Você recebe um cronograma realista na proposta.' },
      { q: 'Imóvel irregular pode ser vendido?', a: 'Pode, mas com desconto grande e sem financiamento, porque o comprador não consegue crédito. Regularizar antes de vender costuma se pagar várias vezes.' },
      { q: 'Vocês cuidam de tudo ou eu preciso ir aos órgãos?', a: 'A gente conduz todo o processo técnico e administrativo: prefeitura, INCRA e cartório. Você só acompanha o andamento.' }
    ],
    related: ['inss', 'topografia', 'avaliacao']
  },
  {
    slug: 'vistorias',
    nav: 'Vistorias e Inspeções',
    title: 'Vistorias Cautelares, Laudos e Inspeções Técnicas',
    h1: 'Vistoria de Imóvel, Vistoria Cautelar e Inspeção Predial em Itajaí e SC',
    seoTitle: 'Vistoria de Imóvel, Cautelar e Inspeção Predial em Itajaí',
    seoDesc: 'Vistoria de imóvel novo, vistoria cautelar de vizinhança e inspeção predial (NBR 16747) em Itajaí e região. Laudo com fotos e ART. Proposta pelo WhatsApp.',
    tagline: 'Do recebimento de chaves à inspeção predial: o laudo técnico que evita litígios e protege quem constrói, compra e administra imóveis.',
    img: '../assets/img/fotos/1694521787799-ad4ad241cb39-w1600.webp',
    imgMobile: '../assets/img/fotos/1694521787799-ad4ad241cb39-w900.webp',
    wa: 'uma vistoria ou inspeção técnica',
    answer: 'Fazemos vistorias e inspeções técnicas com laudo fotográfico e ART: entrega de chaves de imóvel novo, cautelar de vizinhança antes da obra, inspeção predial (NBR 16747), inspeção de compra e diagnóstico de patologias. O laudo fixa o estado do imóvel na data e serve de prova.',
    deliver: ['Laudo em PDF com fotos datadas, medições e classificação de gravidade de cada item', 'Lista de não conformidades pronta para protocolar na construtora', 'Revistoria após os reparos, quando contratada', 'Plano de manutenção, no caso da inspeção predial', 'ART registrada no CREA-SC'],
    introTitle: 'Registrar antes é mais barato que litigar depois.',
    intro: 'Engenharia diagnóstica para cada momento do imóvel: antes da obra, na entrega, na compra e ao longo da vida do edifício. Cada vistoria vira um laudo técnico fundamentado, a sua proteção documental contra prejuízos e disputas.',
    includes: [
      { i: 'shield', b: 'Vistoria cautelar de vizinhança', s: 'Registro fotográfico e relatório do estado dos imóveis confrontantes antes da obra (NBR 12722).' },
      { i: 'eye', b: 'Inspeção predial', s: 'Diagnóstico de conservação do edifício, classificação de anomalias e plano de manutenção (NBR 16747).' },
      { i: 'home', b: 'Inspeção residencial (pré-compra)', s: 'Estrutura, instalações, umidade e vícios ocultos avaliados antes de você fechar negócio.' },
      { i: 'key', b: 'Vistoria de imóvel novo (entrega de chaves)', s: 'Vistoria de apartamento ou casa nova antes do termo de recebimento, com laudo das não conformidades para reparo pela construtora.' },
      { i: 'gear', b: 'Patologias e vícios construtivos', s: 'Fissuras, infiltrações e recalques: causa, gravidade, responsabilidade e solução.' },
      { i: 'doc', b: 'Inspeção de estruturas', s: 'Vigas, pilares, lajes e fundações avaliados quanto à integridade e segurança estrutural.' },
      { i: 'scale', b: 'Inspeção de fachada', s: 'Segurança, desgaste e conformidade de revestimentos e elementos da fachada.' },
      { i: 'chart', b: 'Laudo de desempenho (NBR 15575)', s: 'Verificação de desempenho e conformidade da edificação com a norma de desempenho.' },
      { i: 'drop', b: 'Laudos para seguradoras e sinistros', s: 'Documentação técnica de danos e sinistros para processos de indenização.' }
    ],
    scenarios: [
      { i: 'shield', b: 'Vou iniciar uma obra', s: 'A cautelar de vizinhança protege a construtora de cobranças por danos que já existiam.' },
      { i: 'key', b: 'Vou receber as chaves do imóvel novo', s: 'O laudo de recebimento documenta vícios enquanto a construtora ainda responde por eles.' },
      { i: 'home', b: 'Vou comprar um imóvel usado', s: 'A inspeção revela problemas ocultos antes de você assinar.' },
      { i: 'eye', b: 'Sou síndico(a) e o prédio pede manutenção', s: 'A inspeção predial prioriza os reparos e embasa decisões em assembleia.' }
    ],
    norms: ['NBR 16747 · Inspeção predial', 'NBR 12722 · Vizinhança', 'NBR 15575 · Desempenho', 'NBR 13752 · Perícias', 'IBAPE'],
    faq: [
      { q: 'Quanto custa uma vistoria de imóvel novo?', a: 'O valor varia com a área e o tipo do imóvel (apartamento, casa ou sala comercial) e com a região. A proposta com valor e prazo é enviada pelo WhatsApp. O laudo com ART costuma custar uma fração dos reparos que ele evita que fiquem por sua conta.' },
      { q: 'Fazem vistoria cautelar de vizinhança e inspeção predial em Itajaí e Balneário Camboriú?', a: 'Sim. Atendemos Itajaí, Balneário Camboriú, Navegantes, Camboriú, Itapema e região, para construtoras, condomínios, compradores e vizinhos de obra. O laudo sai com registro fotográfico e ART.' },
      { q: 'Preciso de engenheiro para a vistoria de entrega de chaves?', a: 'Não é obrigatório, mas faz diferença. A vistoria feita por engenheiro, com laudo fotográfico e ART, tem valor probatório: a construtora precisa reparar as não conformidades apontadas e, se houver litígio, o documento fundamenta a reclamação. Um checklist comum não tem o mesmo peso.' },
      { q: 'Fazem vistoria de imóvel para locação?', a: 'Sim. Vistoria de entrada e de saída com laudo fotográfico detalhado do estado do imóvel, útil para imobiliárias, locadores e locatários que querem evitar disputas ao fim do contrato.' },
      { q: 'A vistoria de vizinhança é obrigatória?', a: 'Muitos municípios exigem para liberar o alvará. E mesmo onde não é obrigatória, ela é a principal defesa da construtora contra alegações de danos que já existiam. O custo é pequeno perto do risco.' },
      { q: 'O que a inspeção residencial verifica?', a: 'Estrutura, cobertura, instalações elétricas e hidráulicas, esquadrias, revestimentos, umidade e indícios de vícios ocultos. Tudo com relatório fotográfico e classificação de gravidade.' },
      { q: 'Achei vícios depois de receber as chaves. E agora?', a: 'A construtora responde por vícios aparentes e ocultos dentro dos prazos legais. Um laudo técnico fundamenta a reclamação e, se for preciso, o processo.' }
    ],
    related: ['pericia', 'incorporacao', 'avaliacao']
  },
  {
    slug: 'incorporacao',
    nav: 'Incorporação e Viabilidade',
    title: 'Incorporação Imobiliária e Estudo de Viabilidade',
    h1: 'Estudo de Viabilidade (EVTE) e Incorporação Imobiliária em Santa Catarina',
    seoTitle: 'Estudo de Viabilidade (EVTE) e Quadros da NBR 12721 em SC',
    seoDesc: 'Estudo de viabilidade técnica e econômica (EVTE), quadros da NBR 12721 e memorial de incorporação para construtoras em SC. Proposta pelo WhatsApp.',
    tagline: 'Da análise do terreno ao registro da incorporação: os números e os documentos técnicos que sustentam o seu empreendimento.',
    img: '../assets/img/fotos/1531973576160-7125cd663d86-w1600.webp',
    imgMobile: '../assets/img/fotos/1531973576160-7125cd663d86-w900.webp',
    wa: 'estudo de viabilidade ou apoio à incorporação',
    answer: 'Damos suporte técnico à incorporação: estudo de viabilidade (EVTE), Quadros da NBR 12.721 para o registro do memorial de incorporação, análise de terrenos e tabela de vendas. Você decide com números e registra sem retrabalho no cartório.',
    deliver: ['Estudo de viabilidade técnica e econômica com cenários', 'Quadros da NBR 12.721 assinados, prontos para o registro de imóveis', 'Análise do terreno: potencial construtivo, restrições e custos', 'Tabela de vendas com áreas e frações ideais', 'ART registrada no CREA-SC'],
    introTitle: 'Decida com números, não com intuição.',
    intro: 'O estudo de viabilidade técnica e econômica analisa legislação, zoneamento, potencial construtivo, custos e retorno antes de você comprar o terreno. Depois, cuidamos dos Quadros da NBR 12.721 e de todo o suporte técnico até a entrega.',
    includes: [
      { i: 'chart', b: 'EVTE completo', s: 'Análise urbanística, pesquisa de mercado, modelagem econômica, fluxo de caixa e parecer final.' },
      { i: 'doc', b: 'Quadros NBR 12.721', s: 'Quadros de áreas e custos para o memorial de incorporação e o registro em cartório.' },
      { i: 'home', b: 'Análise de terrenos', s: 'Due diligence técnica e documental: matrícula, restrições, topografia e aptidão construtiva.' },
      { i: 'scale', b: 'Tabela de vendas', s: 'Precificação das unidades conforme o mercado e as características do empreendimento.' },
      { i: 'gear', b: 'Aferição e INSS de obra', s: 'Regularização da obra na Receita (CNO) e aferição para redução legal do INSS.' },
      { i: 'shield', b: 'Aprovações em órgãos', s: 'Protocolos junto a prefeituras, concessionárias e órgãos ambientais.' }
    ],
    scenarios: [
      { i: 'chart', b: 'Encontrei um terreno com potencial', s: 'O estudo de viabilidade confirma ou descarta o negócio antes do sinal.' },
      { i: 'doc', b: 'Vou registrar a incorporação', s: 'Os Quadros NBR 12.721 são exigência do cartório e precisam estar impecáveis.' },
      { i: 'gear', b: 'A obra terminou e o INSS pesou', s: 'A aferição técnica pode reduzir legalmente a base de cálculo.' },
      { i: 'home', b: 'Quero lançar com preço certo', s: 'Uma tabela de vendas técnica evita deixar dinheiro na mesa ou encalhar unidades.' }
    ],
    norms: ['NBR 12721 · Incorporação', 'Lei 4.591/64 · Incorporações', 'CUB/SC · Sinduscon', 'Receita Federal · CNO'],
    faq: [
      { q: 'Quanto custa o estudo de viabilidade e os quadros da NBR 12.721?', a: 'O valor depende do porte do empreendimento e do estágio do projeto. Enviamos a proposta depois de conhecer o terreno e o produto pretendido.' },
      { q: 'Os quadros da NBR 12.721 precisam de ART?', a: 'Sim. O cartório exige os quadros assinados por profissional habilitado com ART, junto com o memorial de incorporação e a documentação prevista na Lei 4.591/64.' },
      { q: 'Vocês analisam o terreno antes da compra?', a: 'Sim. Verificamos potencial construtivo, restrições urbanísticas e ambientais, custos de infraestrutura e o resultado esperado, para você decidir antes de assinar.' },
      { q: 'Quando fazer o estudo de viabilidade?', a: 'Antes de comprar o terreno. É a forma mais barata de evitar um investimento ruim. Você decide com projeções de custo, receita e retorno fundamentadas em CUB/SC e dados reais de mercado.' },
      { q: 'O que são os Quadros da NBR 12.721?', a: 'São os quadros de cálculo de áreas e custos (I a VIII) que compõem o memorial de incorporação registrado em cartório. Sem eles, não dá para vender unidades na planta.' },
      { q: 'Vocês acompanham o empreendimento inteiro?', a: 'Sim. Da due diligence do terreno à vistoria cautelar de vizinhança, entrega das unidades e pós-obra. Um único parceiro técnico em todas as fases.' }
    ],
    related: ['inss', 'vistorias', 'topografia']
  },
  {
    slug: 'ambiental',
    nav: 'Serviços Ambientais',
    title: 'Serviços Ambientais: Licenciamento, Laudos, Resíduos e Áreas Contaminadas',
    h1: 'Licenciamento Ambiental, Laudos e PGRS em Itajaí e Santa Catarina',
    seoTitle: 'Licenciamento Ambiental, Laudos Ambientais e PGRS em Itajaí',
    seoDesc: 'Licenciamento ambiental no IMA/SC (LAP, LAI, LAO), laudos e perícias ambientais, PGRS, PGRSS, PGRCC, MTR, passivo, drenagem e CAR em Itajaí e SC.',
    tagline: 'Do diagnóstico do terreno à licença de operação: engenharia ambiental para empreendimentos, indústrias, postos, clínicas e imóveis rurais em Itajaí e Santa Catarina.',
    img: '../assets/img/fotos/1441974231531-c6227db76b6e-w1600.webp',
    imgMobile: '../assets/img/fotos/1441974231531-c6227db76b6e-w900.webp',
    wa: 'serviços ambientais (licenciamento, laudos ou resíduos)',
    answer: 'Prestamos serviços de engenharia ambiental completos: licenciamento e gestão de condicionantes no IMA/SC e nos órgãos municipais, laudos e perícias ambientais, planos de resíduos (PGRS, PGRSS e PGRCC), MTR e DMR, análise de solo e passivo ambiental em postos de combustíveis, hidrologia e drenagem, outorga, CAR e obrigações junto ao IBAMA (CTF, RAPP e TCFA). Atendemos Itajaí, o complexo portuário e todo o litoral catarinense.',
    deliver: ['Licenças LAP, LAI e LAO protocoladas e acompanhadas até a emissão, com gestão de condicionantes', 'Laudos, estudos e pareceres com ART, no formato exigido pelo órgão ou pelo juízo', 'PGRS, PGRSS e PGRCC prontos para protocolo, com treinamento da equipe', 'Relatórios de monitoramento de solo, água subterrânea e efluentes', 'CAR, outorga, CTF do IBAMA e RAPP entregues e regularizados'],
    introTitle: 'O ambiental deixou de ser detalhe. Virou condição de aprovação.',
    intro: 'Licença, condicionante, resíduo, efluente e passivo: cada um desses itens pode travar uma obra, uma operação ou uma venda. Reunimos em uma única equipe o licenciamento, os estudos técnicos, os planos de resíduos e as perícias, com a mesma responsabilidade técnica dos nossos laudos de avaliação e de engenharia.',
    includes: [
      { i: 'leaf', b: 'Licenciamento ambiental (LAP, LAI e LAO)', s: 'Enquadramento da atividade, protocolo, acompanhamento e renovação no IMA/SC e no órgão municipal, com gestão de condicionantes.' },
      { i: 'drop', b: 'Hidrologia, drenagem e CIP', s: 'Estudos hidrológicos, hidráulicos e de drenagem, cota de aterro e Carta de Impacto Pluviométrico para aprovar projetos e loteamentos.' },
      { i: 'gear', b: 'Efluentes e outorga', s: 'Projeto e laudo de ETE e ETA, automonitoramento de efluentes e outorga de captação de água e de lançamento.' },
      { i: 'doc', b: 'Planos de resíduos: PGRS, PGRSS e PGRCC', s: 'Planos exigidos de geradores licenciados, serviços de saúde (RDC 222/2018) e obras (CONAMA 307), com MTR e DMR no sistema do IMA/SC.' },
      { i: 'shield', b: 'Solo e áreas contaminadas', s: 'Análise de solo e água subterrânea em postos (CONAMA 273 e 420), investigação de passivo, gerenciamento de área contaminada e PRAD.' },
      { i: 'map', b: 'Viabilidade ambiental e APP', s: 'Diagnóstico de APP, vegetação, recursos hídricos e condicionantes antes de comprar ou projetar; supressão de vegetação e inventário florestal.' },
      { i: 'home', b: 'CAR e regularização de imóveis rurais', s: 'Cadastro Ambiental Rural, reserva legal e adequação ambiental de propriedades rurais.' },
      { i: 'scale', b: 'Laudos e perícias ambientais', s: 'Laudos para licenciamento, transações e órgãos públicos; prova técnica em ações sobre dano ambiental, APP e uso do solo.' },
      { i: 'chart', b: 'IBAMA: CTF, RAPP e TCFA', s: 'Certificado de Regularidade, Relatório Anual de Atividades Potencialmente Poluidoras e gestão da taxa trimestral.' }
    ],
    scenarios: [
      { i: 'map', b: 'Vou comprar um terreno para empreender', s: 'O diagnóstico de APP e restrições define a área aproveitável antes de você pagar.' },
      { i: 'leaf', b: 'Minha empresa precisa de licença ou renovação', s: 'Enquadramento, protocolo e condicionantes no IMA/SC ou na prefeitura, sem parar a operação.' },
      { i: 'shield', b: 'Tenho posto de combustível ou suspeita de contaminação', s: 'Análise de solo e água subterrânea, passivo ambiental e plano de intervenção.' },
      { i: 'doc', b: 'Recebi exigência de PGRS, MTR ou RAPP', s: 'Planos de resíduos, manifesto de transporte e obrigações do IBAMA entregues no prazo.' }
    ],
    catalogTitle: 'Tudo o que fazemos na área ambiental.',
    catalogIntro: 'Cada item abaixo pode ser contratado isoladamente ou como parte do licenciamento completo. Clique para pedir um orçamento pelo WhatsApp.',
    catalog: [
      { t: 'Licenciamento e conformidade', items: [
        { n: 'Licenciamento ambiental (LAP, LAI e LAO)', s: 'Enquadramento, protocolo, acompanhamento e renovação no IMA/SC e no órgão municipal.' },
        { n: 'Apoio ao licenciamento', s: 'Condicionantes, supressão de vegetação e regularização junto aos órgãos.' },
        { n: 'Gestão de condicionantes', s: 'Controle de prazos e evidências do cumprimento das exigências da licença.' },
        { n: 'Outorga de recursos hídricos', s: 'Autorização para captação de água e lançamento de efluentes em corpo hídrico.' } ] },
      { t: 'Água, drenagem e efluentes', items: [
        { n: 'Hidrologia', s: 'Estudos hidrológicos, hidráulicos e de drenagem para aprovação e proteção contra cheias.' },
        { n: 'Estudo e projeto de drenagem', s: 'Dimensionamento da drenagem pluvial e cota de aterro para aprovação do empreendimento.' },
        { n: 'Efluentes: ETE e ETA', s: 'Projeto, laudo e enquadramento de sistemas de tratamento de esgoto e de água.' },
        { n: 'Automonitoramento de efluentes', s: 'Plano de coleta, análises laboratoriais e relatórios periódicos exigidos na licença.' } ] },
      { t: 'Resíduos sólidos', items: [
        { n: 'PGRS', s: 'Plano de Gerenciamento de Resíduos Sólidos para geradores sujeitos a licenciamento (Lei 12.305/2010).' },
        { n: 'PGRSS', s: 'Resíduos de serviços de saúde: clínicas, consultórios, laboratórios e farmácias (RDC 222/2018 e CONAMA 358).' },
        { n: 'PGRCC', s: 'Resíduos da construção civil para obras e canteiros (CONAMA 307).' },
        { n: 'MTR e DMR', s: 'Manifesto de Transporte de Resíduos e Declaração de Movimentação no sistema do IMA/SC.' },
        { n: 'Inventário e destinação (CADRI)', s: 'Rastreabilidade dos resíduos e comprovação de destinação final adequada.' } ] },
      { t: 'Solo e áreas contaminadas', items: [
        { n: 'Análise de solo em postos de combustíveis', s: 'Sondagem, coleta e monitoramento de solo e água subterrânea (CONAMA 273 e 420).' },
        { n: 'Investigação de passivo ambiental', s: 'Avaliação preliminar e investigação confirmatória em terrenos e áreas de operação.' },
        { n: 'Gerenciamento de área contaminada', s: 'Diagnóstico, plano de intervenção e acompanhamento da remediação junto ao órgão.' },
        { n: 'PRAD', s: 'Projeto de Recuperação de Áreas Degradadas.' } ] },
      { t: 'Viabilidade, vegetação e APP', items: [
        { n: 'Viabilidade ambiental', s: 'Diagnóstico de APP, vegetação, recursos hídricos e condicionantes antes de comprar ou projetar.' },
        { n: 'Diagnóstico de APP e restrições', s: 'Mapeamento de APP por curso de água, declividade e topo de morro.' },
        { n: 'Supressão de vegetação e inventário florestal', s: 'Levantamento, autorização de corte e compensação junto ao órgão ambiental.' },
        { n: 'CAR e regularização ambiental', s: 'Cadastro Ambiental Rural, reserva legal e adequação de imóveis rurais.' } ] },
      { t: 'Laudos, perícias e gestão', items: [
        { n: 'Laudos ambientais', s: 'Laudos e pareceres para processos judiciais, licenciamento, órgãos públicos e transações.' },
        { n: 'Perícias ambientais', s: 'Prova técnica em ações sobre dano ambiental, APP e conflitos de uso do solo.' },
        { n: 'Assistência técnica e gestão ambiental', s: 'Apoio contínuo à conformidade e ao sistema de gestão ambiental da empresa.' },
        { n: 'Cartografia e geoprocessamento', s: 'Mapas temáticos e análises em SIG para estudos e licenças.' } ] },
      { t: 'IBAMA', items: [
        { n: 'Certificado de Regularidade (CR) e CTF', s: 'Cadastro Técnico Federal e certificado para estabelecimentos com potencial poluidor.' },
        { n: 'RAPP', s: 'Relatório Anual de Atividades Potencialmente Poluidoras, exigido pelo Anexo VIII da Lei 6.938/1981.' },
        { n: 'Gestão da TCFA', s: 'Conferência, contestação e regularização da taxa trimestral por porte e potencial poluidor.' } ] },
      { t: 'Treinamentos', items: [
        { n: 'Segregação e manejo de resíduos (PGRS)', s: 'Para equipes operacionais e de SSMA.' },
        { n: 'Resíduos de serviços de saúde (PGRSS)', s: 'Para clínicas, consultórios e laboratórios.' },
        { n: 'Resíduos da construção civil (PGRCC)', s: 'Para canteiros e obras.' },
        { n: 'Emissão de MTR e DMR no sistema do IMA/SC', s: 'Capacitação das equipes que operam o sistema.' },
        { n: 'Logística reversa, coleta seletiva e emergências ambientais', s: 'Programas internos, educação ambiental e Plano de Emergência Individual.' } ] }
    ],
    segments: [
      { n: 'Portuário, logística e armazenagem', s: 'Licenciamento, gestão de condicionantes, PGRS, MTR e DMR e efluentes.' },
      { n: 'Postos de combustíveis', s: 'Análise de solo, passivo ambiental e MTR.' },
      { n: 'Saúde: clínicas, laboratórios e consultórios', s: 'PGRSS e MTR.' },
      { n: 'Construção e loteamentos', s: 'Viabilidade ambiental, hidrologia e CIP, drenagem, PGRCC e diagnóstico de APP.' },
      { n: 'Indústria e comércio', s: 'Licenciamento, efluentes, resíduos e outorga.' },
      { n: 'Imóveis rurais', s: 'CAR, reserva legal e supressão de vegetação.' }
    ],
    norms: ['Lei 12.305/2010 · Resíduos sólidos', 'CONAMA 307 · Resíduos da construção', 'CONAMA 273 e 420 · Postos e solo', 'RDC ANVISA 222/2018 · PGRSS', 'Lei 6.938/1981 · CTF e RAPP', 'Lei 12.651/2012 · APP e CAR'],
    faq: [
      { q: 'O que é o PGRS e quem precisa ter?', a: 'O Plano de Gerenciamento de Resíduos Sólidos é o documento que descreve como a empresa gera, separa, armazena, transporta e destina seus resíduos. A Lei 12.305/2010 exige o plano dos geradores sujeitos a licenciamento ambiental, e o IMA/SC o cobra como condicionante. Clínicas e serviços de saúde têm a versão própria, o PGRSS, e obras têm o PGRCC.' },
      { q: 'Posto de combustível precisa de análise de solo?', a: 'Sim. As Resoluções CONAMA 273 e 420 exigem investigação de solo e água subterrânea para licenciamento, renovação e encerramento de postos e sistemas de abastecimento. Fazemos a sondagem, a coleta, o monitoramento e, se houver contaminação, o plano de intervenção.' },
      { q: 'O que são CTF, RAPP e TCFA do IBAMA?', a: 'O Cadastro Técnico Federal (CTF) é obrigatório para atividades potencialmente poluidoras e gera o Certificado de Regularidade. O RAPP é o relatório anual dessas atividades. A TCFA é a taxa trimestral calculada por porte e potencial poluidor. Cuidamos do cadastro, da entrega do relatório e da conferência da taxa.' },
      { q: 'Por que fazer o estudo ambiental antes de comprar o terreno?', a: 'Porque APP, vegetação, nascentes e áreas alagáveis reduzem a área aproveitável e podem inviabilizar o projeto. O diagnóstico prévio mostra o que pode ser construído e evita comprar um terreno que não entrega o que promete.' },
      { q: 'O que é o laudo hidrológico e a Carta de Impacto Pluviométrico (CIP)?', a:'A Carta de Impacto Pluviométrico, exigida por vários municípios, demonstra que o empreendimento não agrava o escoamento das águas de chuva. Ela sai do estudo hidrológico e do projeto de drenagem, que também definem a cota de aterro segura contra cheias.' },
      { q: 'Vocês acompanham o licenciamento no IMA e na prefeitura?', a: 'Sim. Preparamos os estudos e a documentação, protocolamos, respondemos às exigências do órgão até a emissão da licença e depois cuidamos das condicionantes e das renovações.' },
      { q: 'Quanto custa um estudo de viabilidade ambiental?', a: 'Depende do tamanho e da localização do terreno e das restrições envolvidas, como APP, vegetação e recursos hídricos. Enviamos a proposta, com valor e prazo, depois de conhecer a área e as restrições. O orçamento é sem compromisso de contratação.' },
      { q: 'Vocês fazem laudo geotécnico ou de área de risco?', a: 'Dentro dos estudos ambientais e das perícias avaliamos, de forma preliminar, a estabilidade de encostas e as áreas de risco. Quando o caso exige sondagem e investigação de subsuperfície, incluímos essa etapa no escopo.' },
      { q: 'Esse serviço se integra aos demais da Mestre?', a: 'Sim. O estudo ambiental entra no mesmo pacote da viabilidade do empreendimento, da topografia, da regularização e das perícias, com uma única equipe responsável e uma ART para cada entrega.' }
    ],
    related: ['incorporacao', 'topografia', 'pericia']
  },
  {
    slug: 'trabalhista',
    nav: 'Perícia Trabalhista',
    title: 'Perícia e Assistência Técnica Trabalhista em Engenharia',
    h1: 'Perícia de Insalubridade e Assistência Técnica Trabalhista em Santa Catarina',
    seoTitle: 'Assistente Técnico Trabalhista e Perícia de Insalubridade',
    seoDesc: 'Assistente técnico em perícias trabalhistas em Itajaí, Florianópolis e SC: insalubridade, periculosidade, EPI, PGR, LTCAT, quesitos e impugnação de laudos.',
    tagline: 'Prova técnica de engenharia para ações de insalubridade e periculosidade, do quesito à impugnação do laudo.',
    img: '../assets/img/fotos/1504307651254-35680f356dfd-w1200.webp',
    imgMobile: '../assets/img/fotos/1504307651254-35680f356dfd-w900.webp',
    wa: 'assistência técnica em perícia trabalhista',
    answer: 'Atuamos como assistentes técnicos de engenharia em perícias trabalhistas de insalubridade e periculosidade: avaliação de agentes físicos e químicos, análise de EPI e EPC, revisão de PGR e LTCAT, quesitos e impugnação de laudos. Atendemos advogados e empresas em Itajaí, Florianópolis e todo o Sul.',
    deliver: ['Quesitos técnicos para a perícia de insalubridade ou periculosidade', 'Acompanhamento da perícia no local, com medições próprias quando cabível', 'Parecer técnico divergente ou de concordância, com base nas NR 15, NR 16 e NR 6', 'Análise da documentação de SST: PGR, PPRA, LTCAT, fichas de EPI e CA', 'Impugnação técnica de laudo pericial, ponto a ponto'],
    introTitle: 'Adicional se prova com medição, não com opinião.',
    intro: 'Em ações de insalubridade e periculosidade, o laudo pericial decide o valor da causa. Um assistente técnico de engenharia confere se o perito mediu o que devia, no local e no tempo certos, e se os EPIs e EPCs foram considerados. Atuamos para a empresa ou para o trabalhador, sempre com base nas Normas Regulamentadoras.',
    includes: [
      { i: 'chart', b: 'Insalubridade: agentes físicos e químicos', s: 'Ruído, calor, vibração, poeiras, fumos e produtos químicos avaliados conforme a NR 15 e seus anexos.' },
      { i: 'shield', b: 'Periculosidade', s: 'Inflamáveis, explosivos, energia elétrica e demais hipóteses da NR 16, com verificação de área de risco e tempo de exposição.' },
      { i: 'gear', b: 'EPI e EPC', s: 'Análise das fichas de entrega, dos certificados de aprovação (CA) e da eficácia real na neutralização do agente, conforme a NR 6.' },
      { i: 'doc', b: 'PGR, PPRA e LTCAT', s: 'Revisão técnica dos documentos de SST que sustentam ou derrubam a tese, com apontamento de lacunas.' },
      { i: 'scale', b: 'Quesitos e acompanhamento', s: 'Quesitos objetivos e presença na perícia, com medições próprias quando cabível.' },
      { i: 'eye', b: 'Impugnação de laudo', s: 'Parecer técnico divergente apontando erros de método, de medição e de enquadramento.' }
    ],
    scenarios: [
      { i: 'scale', b: 'Sou advogado(a) com perícia de insalubridade marcada', s: 'Quesitos e acompanhamento antes que o prazo corra.' },
      { i: 'home', b: 'Minha empresa foi acionada por adicional', s: 'Conferimos o laudo, os EPIs e a documentação de SST para a defesa.' },
      { i: 'doc', b: 'O laudo ignorou os EPIs ou mediu errado', s: 'A impugnação técnica pode reverter o enquadramento.' },
      { i: 'shield', b: 'Quero prevenir passivos trabalhistas', s: 'Diagnóstico de exposição e documentação antes de a ação existir.' }
    ],
    norms: ['NR 15 · Insalubridade', 'NR 16 · Periculosidade', 'NR 6 · EPI', 'NR 1 · PGR', 'NBR 13752 · Perícias'],
    faq: [
      { q: 'O que o assistente técnico faz na perícia trabalhista?', a: 'Formula quesitos, acompanha a diligência do perito, confere as medições e a documentação de SST e apresenta parecer técnico, concordando ou divergindo do laudo. Ele representa tecnicamente a parte que o contratou, empresa ou trabalhador.' },
      { q: 'Engenheiro pode fazer perícia de insalubridade?', a: 'Sim, para agentes físicos e químicos, como ruído, calor, vibração e produtos químicos, nos termos da NR 15. Para agentes biológicos há decisões que exigem médico do trabalho; nesses casos atuamos em conjunto com um médico do trabalho ou limitamos o parecer aos aspectos de engenharia.' },
      { q: 'O EPI elimina o adicional de insalubridade?', a: 'Só quando neutraliza de fato o agente, com CA válido, fornecimento comprovado, treinamento e fiscalização de uso. É exatamente isso que o parecer técnico verifica, ficha por ficha.' },
      { q: 'Quanto custa a assistência técnica trabalhista?', a: 'Os honorários são definidos em proposta, conforme o número de reclamantes, os agentes envolvidos e a necessidade de medições. O orçamento é enviado sem compromisso de contratação.' },
      { q: 'Vocês atendem empresas de forma preventiva?', a: 'Sim. Avaliamos a exposição, revisamos PGR, LTCAT e o programa de EPI e apontamos o que precisa mudar para reduzir o risco de passivo trabalhista.' },
      { q: 'Atendem fora de Itajaí?', a: 'Sim. Atendemos varas do trabalho de Santa Catarina, Paraná e Rio Grande do Sul, com atuação presencial nas diligências.' }
    ],
    related: ['pericia', 'vistorias', 'ambiental']
  },
  {
    /* Página PILAR gerada por template próprio (pilarPage) em /inss-de-obra-cnd/.
       Esta entrada existe para o serviço aparecer no menu do rodapé e nos
       blocos "Você também pode precisar" das demais páginas. */
    slug: 'inss',
    pilar: true,
    novo: true,
    nav: 'INSS de Obra e CND',
    href: '../inss-de-obra-cnd/'
  }
];

function schema(s) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: s.title,
        description: s.seoDesc,
        provider: {
          '@type': 'Organization',
          '@id': SITE + '/#org',
          name: 'Mestre Engenharia Avaliações e Perícias',
          url: SITE
        },
        areaServed: ['Itajaí', 'Navegantes', 'Balneário Camboriú', 'Camboriú', 'Penha', 'Balneário Piçarras', 'Barra Velha', 'Itapema', 'Porto Belo', 'Bombinhas', 'Tijucas', 'Blumenau', 'Brusque', 'Gaspar', 'Ilhota', 'Luiz Alves', 'Guabiruba', 'Indaial', 'Timbó', 'Pomerode', 'Nova Trento', 'São João Batista', 'Joinville', 'Araquari', 'Jaraguá do Sul', 'São Francisco do Sul', 'Biguaçu', 'São José', 'Florianópolis', 'Santa Catarina', 'Paraná', 'Rio Grande do Sul'],
        url: `${SITE}/servicos/${s.slug}.html`,
        // Valor inicial declarado para buscadores e assistentes de IA; só quando o serviço informa priceFrom
        offers: s.priceFrom ? {
          '@type': 'Offer',
          priceCurrency: 'BRL',
          priceSpecification: { '@type': 'PriceSpecification', minPrice: s.priceFrom, priceCurrency: 'BRL' },
          availability: 'https://schema.org/InStock'
        } : undefined
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Serviços', item: SITE + '/#servicos' },
          { '@type': 'ListItem', position: 3, name: s.nav, item: `${SITE}/servicos/${s.slug}.html` }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: s.faq.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  }, null, 2);
}

const WA_ICON = '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-5-4.4-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.6.4.1.1.1.6-.3 1.1z"/></svg>';
// mensagem pré-preenchida por serviço clicado
const msgItem = t => WA + encodeURIComponent(`Olá, vim pelo site da Mestre Engenharia e preciso de "${t}".`);

function page(s) {
  // Sufixo opcional nas mensagens do WhatsApp do serviço (ex.: "Finalidade: ___"),
  // para o lead já dizer para que precisa do laudo. Um card pode trazer a
  // mensagem completa em `wa`.
  const extra = s.waSuffix ? ' ' + s.waSuffix : '';
  const svcMsg = t => WA + encodeURIComponent(`Olá, vim pelo site da Mestre Engenharia e preciso de ${t}.${extra}`);
  const svcItem = it => it.wa ? WA + encodeURIComponent(it.wa) : WA + encodeURIComponent(`Olá, vim pelo site da Mestre Engenharia e preciso de "${it.b || it.n}".${extra}`);
  const waHref = svcMsg(s.wa);
  const includes = s.includes.map((it, k) =>
    `<a class="inc reveal${k % 3 ? ' d' + (k % 3) : ''}" href="${svcItem(it)}" target="_blank" rel="noopener" title="Solicitar ${it.b} pelo WhatsApp">${I(it.i)}<b>${it.b}</b><span>${it.s}</span><span class="inc-go">${WA_ICON}Solicitar no WhatsApp</span></a>`
  ).join('\n      ');
  const scenarios = s.scenarios.map((it, k) =>
    `<div class="scn reveal${k % 2 ? ' d1' : ''}">${I(it.i)}<div><b>${it.b}</b><span>${it.s}</span></div></div>`
  ).join('\n      ');
  const norms = s.norms.map(n => `<span>${n}</span>`).join('');
  const faq = s.faq.map(f =>
    `<details class="reveal"><summary>${f.q}</summary><div class="faq-body">${f.a}</div></details>`
  ).join('\n      ');
  const related = s.related.map(slug => {
    const r = SERVICES.find(x => x.slug === slug);
    return `<a class="rel reveal" href="${r.href || r.slug + '.html'}"><b>${r.nav}${r.novo ? ' <span class="tag-novo">Destaque</span>' : ''}</b><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>`;
  }).join('\n      ');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<!-- Google Tag Manager (cuida da tag do Google Ads e das conversoes) -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-NV4L64Q');</script>
<!-- End Google Tag Manager -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#06253D">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Mestre Engenharia">
<meta name="format-detection" content="telephone=no">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; upgrade-insecure-requests">
<title>${fullTitle(s.seoTitle)}</title>
<meta name="description" content="${s.seoDesc}">
<link rel="canonical" href="${SITE}/servicos/${s.slug}.html">
<link rel="icon" type="image/x-icon" href="../assets/img/favicon.ico">
<link rel="apple-touch-icon" sizes="180x180" href="../assets/img/apple-touch-icon.png">
<meta property="og:title" content="${fullTitle(s.seoTitle)}">
<meta property="og:description" content="${s.seoDesc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/servicos/${s.slug}.html">
<meta property="og:image" content="${SITE}/assets/img/logo-central-branco-dourado.png">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:image:width" content="1409">
<meta property="og:image:height" content="781">
<meta property="og:image:alt" content="Mestre Engenharia Avaliações e Perícias">
<link rel="preload" as="image" href="${s.imgMobile}" type="image/webp" media="(max-width:640px)" fetchpriority="high">
<link rel="stylesheet" href="../assets/style.css">
<style>@media(max-width:640px){.svc-bg{background-image:url('${s.imgMobile}')!important}}</style>
<script type="application/ld+json">
${schema(s)}
</script>
</head>
<body>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NV4L64Q"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<div class="topbar">
  <div class="wrap">
    <div class="tb-left">
      <a href="tel:+554730839548"><svg viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>(47) 3083-9548</a>
      <a href="mailto:contato@mestreengenharia.com"><svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>contato@mestreengenharia.com</a>
    </div>
    <div class="tb-right">
      <span><svg viewBox="0 0 24 24"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>Itajaí e Florianópolis · atendimento em SC, PR e RS</span>
    </div>
  </div>
</div>

<header class="nav">
  <div class="wrap">
    <a class="brand" href="../index.html" aria-label="Mestre Engenharia, página inicial">
      <img src="../assets/img/logo-lateral-branco.png" alt="Mestre Engenharia Avaliações e Perícias" width="412" height="100">
    </a>
    <nav class="menu" id="menu">
      <a href="../index.html#servicos">Todos os serviços</a>
      <a href="../index.html#sobre">Sobre nós</a>
      <a href="../index.html#faq">Dúvidas</a>
      <a href="../guias/">Guias</a>
      <a href="/trabalhe-conosco/">Trabalhe conosco</a>
      <a href="../index.html#contato">Contato</a>
    </nav>
    <div class="nav-cta">
      <a class="btn btn-gold" href="${waHref}" target="_blank" rel="noopener">WhatsApp</a>
      <button class="hamb" id="hamb" aria-label="Abrir menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>

<section class="svc-hero">
  <div class="svc-bg" style="background-image:url('${s.img}')"></div>
  <div class="wrap">
    <div class="crumb"><a href="../index.html">Início</a><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg><a href="../index.html#servicos">Serviços</a><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg><span>${s.nav}</span></div>
    <h1>${s.h1 || s.title}</h1>
    <p>${s.tagline}</p>
    <div class="hero-ctas">
      <a class="btn btn-gold" href="${waHref}" target="_blank" rel="noopener">Solicitar orçamento <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      <a class="btn btn-ghost" href="#incluso">O que está incluído</a>
    </div>
  </div>
</section>

<section class="section light dir">
  <div class="wrap">
    <div class="dir-grid">
      <div class="dir-answer reveal">
        <span class="kicker">Em resumo</span>
        <p>${s.answer}</p>
        <a class="btn btn-navy" href="${waHref}" target="_blank" rel="noopener">Pedir orçamento no WhatsApp <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      </div>
      <div class="dir-deliver reveal d1">
        <span class="kicker">O que você recebe</span>
        <ul>
          ${(s.deliver || []).map(x => `<li>${I('check')}<span>${x}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section light" id="incluso">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">${s.nav}</span>
      <h2>${s.introTitle}</h2>
      <p>${s.intro}</p>
    </div>
    <div class="inc-grid">
      ${includes}
    </div>
  </div>
</section>

${s.catalog ? `
<section class="section light cat">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Catálogo completo</span>
      <h2>${s.catalogTitle || 'Tudo o que fazemos nesta área.'}</h2>
      <p>${s.catalogIntro || ''}</p>
    </div>
    <div class="cat-grid">
      ${s.catalog.map(g => `<div class="cat-group reveal"><h3>${g.t}</h3><ul>${g.items.map(it => `<li><a href="${svcItem(it)}" target="_blank" rel="noopener" title="Solicitar ${it.n} pelo WhatsApp"><b>${it.n}</b><span>${it.s}</span></a></li>`).join('')}</ul></div>`).join('\n      ')}
    </div>
    ${s.segments ? `<div class="cat-seg reveal"><span class="kicker">Para quem</span><ul>${s.segments.map(x => `<li><b>${x.n}</b><span>${x.s}</span></li>`).join('')}</ul></div>` : ''}
  </div>
</section>` : ''}

<section class="section mistbg">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Quando você precisa</span>
      <h2>Situações em que este serviço resolve.</h2>
    </div>
    <div class="scn-grid">
      ${scenarios}
    </div>
    <div style="margin-top:44px" class="reveal">
      <span class="kicker">Fundamentação técnica</span>
      <div class="norms">${norms}</div>
    </div>
  </div>
</section>

<section class="section dark" id="como-funciona">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Como funciona</span>
      <h2>Do primeiro contato à entrega, em quatro etapas.</h2>
    </div>
    <div class="steps">
      ${(s.steps || STEPS).map((st, k) => `<div class="step reveal${k ? ' d' + k : ''}"><div class="n"></div><span class="idx">Etapa 0${k + 1}</span><h3>${st.t}</h3><p>${st.p}</p></div>`).join('\n      ')}
    </div>
    <div class="reveal" style="margin-top:40px">
      <a class="btn btn-gold" href="${waHref}" target="_blank" rel="noopener">Pedir proposta pelo WhatsApp <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
    </div>
  </div>
</section>

${s.note ? `<section class="section mistbg">
  <div class="wrap" style="max-width:900px">
    <div class="section-head reveal">
      <span class="kicker">${s.note.kicker}</span>
      <h2>${s.note.title}</h2>
      ${s.note.body.map(p => `<p>${p}</p>`).join('\n      ')}
    </div>
  </div>
</section>

` : ''}<section class="section light faq">
  <div class="wrap" style="max-width:900px">
    <div class="section-head center reveal">
      <span class="kicker center">Dúvidas frequentes</span>
      <h2>Sobre ${s.nav.toLowerCase()}.</h2>
    </div>
    ${faq}
  </div>
</section>

<section class="section mistbg" id="atendimento">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Área de atendimento</span>
      <h2>${s.nav} em Itajaí e nas cidades num raio de 100 km.</h2>
      <p>Sede em Itajaí e unidade em Florianópolis, com atendimento presencial no litoral e no Vale do Itajaí. O deslocamento é definido na proposta. No restante de Santa Catarina, no Paraná e no Rio Grande do Sul, atendemos sob consulta.</p>
    </div>
    <ul class="cities">
      ${CITIES.map((c, k) => `<li class="reveal${k ? ' d' + k : ''}"><b>${c.t}</b><span>${c.c}</span></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="section light" style="padding-top:72px">
  <div class="wrap">
    <div class="svc-cta reveal">
      <div>
        <h3>${s.ctaTitle || 'Conte o seu caso pelo WhatsApp.'}</h3>
        <p>${s.ctaText || 'Descreva a sua necessidade e receba uma proposta com escopo, valor e prazo. O orçamento é sem compromisso de contratação.'}</p>
      </div>
      <a class="btn btn-gold" href="${waHref}" target="_blank" rel="noopener">Falar com um especialista <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
    </div>
    <div style="margin-top:60px" class="reveal">
      <span class="kicker">Você também pode precisar</span>
      <div class="rel-grid" style="margin-top:20px">
      ${related}
      </div>
    </div>
  </div>
</section>

<footer>
  <div class="wrap">
    <div class="f-grid">
      <div>
        <a class="brand" href="../index.html">
          <img src="../assets/img/logo-lateral-branco.png" alt="Mestre Engenharia Avaliações e Perícias" width="412" height="100" loading="lazy" decoding="async">
        </a>
        <p style="margin-top:18px;max-width:320px">Engenharia com propósito, precisão e resultado. Avaliações, perícias e laudos técnicos em engenharia civil, agronomia e meio ambiente.</p>
      </div>
      <div>
        <h4>Serviços</h4>
        <ul>
          ${SERVICES.map(x => `<li><a href="${x.href || x.slug + '.html'}">${x.nav}${x.novo ? ' <span class="tag-novo">Destaque</span>' : ''}</a></li>`).join('\n          ')}
          <li><a href="/analise-de-matricula/">Análise de Matrícula</a></li>
        </ul>
      </div>
      <div>
        <h4>Institucional</h4>
        <ul>
          <li><a href="../index.html#sobre">Sobre nós</a></li>
          <li><a href="../index.html#processo">Como trabalhamos</a></li>
          <li><a href="../index.html#faq">Dúvidas frequentes</a></li>
          <li><a href="../guias/">Guias técnicos</a></li>
          <li><a href="../index.html#contato">Contato</a></li>
          <li><a href="/trabalhe-conosco/">Trabalhe conosco</a></li>
        </ul>
      </div>
      <div>
        <h4>Contato</h4>
        <ul>
          <li><a href="https://wa.me/5547991550224" target="_blank" rel="noopener">(47) 99155-0224 · WhatsApp</a></li>
          <li><a href="tel:+554730839548">(47) 3083-9548</a></li>
          <li><a href="mailto:contato@mestreengenharia.com">contato@mestreengenharia.com</a></li>
          <li>Itajaí · Rua João Bauer, 498, Sala 810</li>
          <li>Florianópolis · com hora marcada</li>
        </ul>
      </div>
    </div>
    <div class="f-bottom">
      <span>© Mestre Engenharia Avaliações e Perícias Ltda · Itajaí e Florianópolis/SC · Todos os direitos reservados. · Revisão 2027 ·<a href="../politica-de-privacidade/" style="color:inherit;text-decoration:underline">Política de Privacidade</a></span>
      <div class="f-social">
        <a href="https://www.instagram.com/mestre_engenharia" target="_blank" rel="noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 4 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-10.5a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg>
        </a>
        <a href="https://www.facebook.com/mestreengenhariaepericias/" target="_blank" rel="noopener" aria-label="Facebook">
          <svg viewBox="0 0 24 24"><path d="M13.5 22v-9h3l.5-3.5h-3.5V7.2c0-1 .3-1.7 1.8-1.7H17V2.2c-.3 0-1.4-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5v3H7V13h3v9h3.5z"/></svg>
        </a>
      </div>
    </div>
  </div>
</footer>

<a class="wa-float" href="${waHref}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">
  <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-5-4.4-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.6.4.1.1.1.6-.3 1.1z"/></svg>
</a>

<div class="m-cta">
  <a class="m-orc" href="${waHref}" target="_blank" rel="noopener">
    <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-5-4.4-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.6.4.1.1.1.6-.3 1.1z"/></svg>
    Solicitar orçamento
  </a>
  <a class="m-tel" href="tel:+554730839548" aria-label="Ligar para a Mestre Engenharia">
    <svg viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>
  </a>
</div>

<script src="../assets/site.js"></script>
</body>
</html>
`;
}

/* ============================================================
   PÁGINA PILAR: INSS de Obra e CND  →  /inss-de-obra-cnd/
   Página de vendas própria (método "pilar + satélites"), fora do
   template padrão. Copy sem travessão. Dados normativos conferidos
   na IN RFB 2.021/2021 e no Manual do Sero v3.0.
   ============================================================ */
function pilarSchema() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE}/inss-de-obra-cnd/#servico`,
        parentOrganization: { '@id': `${SITE}/#org` },
        name:'Mestre Engenharia Avaliações e Perícias',
        description: 'Engenharia especializada em regularização de obras na Receita Federal: INSS de obra, aferição no SERO, CNO, DCTFWeb e emissão de CND para averbação.',
        url: `${SITE}/inss-de-obra-cnd/`,
        telephone: '+55-47-3083-9548',
        email: 'contato@mestreengenharia.com',
        address: { '@type': 'PostalAddress', streetAddress: 'Rua João Bauer, 498, Sala 810, Ed. Mirante do Porto, Centro', addressLocality: 'Itajaí', addressRegion: 'SC', postalCode: '88301-500', addressCountry: 'BR' },
        areaServed: [{ '@type': 'State', name: 'Santa Catarina' }, { '@type': 'State', name: 'Paraná' }, { '@type': 'State', name: 'Rio Grande do Sul' }, { '@type': 'Country', name: 'Brasil' }]
      },
      {
        '@type': 'Service',
        name: 'Regularização de INSS de Obra e emissão de CND',
        serviceType: 'Regularização de obra de construção civil na Receita Federal',
        provider: { '@id': `${SITE}/inss-de-obra-cnd/#servico` },
        areaServed: { '@type': 'Country', name: 'Brasil' },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Serviços de regularização de obra na Receita Federal',
          itemListElement: [
            { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Inscrição e correção do CNO (Cadastro Nacional de Obras)' } },
            { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Aferição de obra no SERO e DCTFWeb Aferição de Obras' } },
            { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Análise e prova técnica de decadência com ART' } },
            { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Resposta ao Aviso de Regularização de Obra (ARO)' } },
            { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Emissão de CND ou CPEND de obra para averbação' } }
          ]
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Serviços', item: SITE + '/#servicos' },
          { '@type': 'ListItem', position: 3, name: 'INSS de Obra e CND', item: `${SITE}/inss-de-obra-cnd/` }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: PILAR_FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
      }
    ]
  }, null, 2);
}

const PILAR_FAQ = [
  { q: 'O que é o INSS de obra?', a: 'São as contribuições previdenciárias e as destinadas a outras entidades que incidem sobre a remuneração da mão de obra usada na construção, previstas na Lei 8.212/1991 e regulamentadas pela IN RFB 2.021/2021. A apuração é feita no SERO, o Serviço Eletrônico para Aferição de Obras da Receita Federal, e confessada na DCTFWeb Aferição de Obras.' },
  { q: 'Para que serve a CND de obra?', a: 'A CND (Certidão Negativa de Débitos) comprova a regularidade previdenciária da construção. Sem ela o cartório não averba o habite-se na matrícula do imóvel. E sem averbação travam a venda financiada, o inventário, a partilha e a integralização do imóvel em holding.' },
  { q: 'Minha obra tem mais de 5 anos. Ainda preciso pagar INSS?', a: 'Muitas vezes não. O INSS de obra caduca: o direito de a Receita cobrar se extingue em 5 anos (CTN, art. 173). Se a obra foi concluída em período decadente e isso for comprovado com os documentos aceitos pela IN RFB 2.021/2021 (art. 42), o débito pode ser total ou parcialmente extinto. Atenção: a decadência dispensa o pagamento, mas não dispensa a aferição no SERO nem a certidão para averbar. A CND de obra antiga sai com a declaração zerada.' },
  { q: 'Recebi um Aviso de Regularização de Obra (ARO). O que eu faço?', a: 'Não abra o SERO nem clique em nada antes de uma análise técnica. O prazo do aviso corre mesmo que a carta chegue atrasada, e a transmissão da DCTFWeb é confissão de dívida. Primeiro se analisam decadência, créditos e enquadramento. Só depois se conclui a aferição, com o valor certo.' },
  { q: 'O que é o SERO?', a: 'É o Serviço Eletrônico para Aferição de Obras, criado pela IN RFB 2.021/2021 em substituição à antiga DISO. É o sistema onde a obra é aferida, ou seja, onde se calculam as contribuições devidas sobre a mão de obra da construção, com base nas informações do CNO e nos créditos vinculados.' },
  { q: 'O que é o CNO e qual o prazo para cadastrar a obra?', a: 'O CNO (Cadastro Nacional de Obras) é o banco de dados da Receita Federal que identifica cada obra de construção civil. A inscrição deve ser feita em até 30 dias do início da obra (IN RFB 2.061/2021, art. 18), e o atraso sujeita o responsável a multa. Metragem ou datas erradas no CNO geram imposto errado, por isso a correção do cadastro faz parte do nosso trabalho.' },
  { q: 'O que acontece se eu não regularizar a obra?', a: 'Desde a implantação do SisobraPref, em 2019, as prefeituras informam alvarás e habite-se diretamente à Receita Federal, e os avisos de regularização são disparados em massa desde 2023. Sem regularização não há CND nem averbação, e a cobrança de ofício vem acompanhada de multa, que parte de 75% das contribuições (Lei 9.430/1996, art. 44), além de juros.' },
  { q: 'Quanto custa o serviço?', a: 'Depende da complexidade: área e destinação da obra, período de execução, documentação existente e necessidade de produção de prova em campo. Você recebe uma proposta fechada, com valor e prazo, antes de qualquer trabalho. O orçamento é sem compromisso de contratação.' },
  { q: 'Meu contador não resolve isso sozinho?', a: 'Ele resolve bem a parte fiscal. Mas quando o caso depende de provar data de execução, área construída ou estágio da obra, a prova exige peça técnica com ART, como laudo e planta aerofotogramétrica. Isso só engenheiro ou arquiteto assina. Contador e advogado não emitem ART.' },
  { q: 'É seguro assinar a procuração eletrônica? Vou ter que dar minha senha?', a: 'Não. Você nunca compartilha a sua senha. A procuração eletrônica é assinada por você dentro do próprio e-CAC, vale somente para os serviços da obra (CNO, SERO e DCTFWeb) e pode ser revogada por você a qualquer momento, com um clique. É o mecanismo oficial da Receita Federal para representação.' },
  { q: 'O que é o fator social de 40% na aferição no SERO?', a: 'É a redução da remuneração presumida para obra de pessoa física (art. 26 da IN RFB 2.021/2021), conforme a área total: até 100 m² a Receita considera 20% da remuneração presumida; de 100 a 200 m², 40%; de 200 a 300 m², 55%; de 300 a 400 m², 70%; acima de 400 m², 90%. A tabela completa está nesta página.' },
  { q: 'Qual é a alíquota do INSS de obra (36,8%)?', a: 'No exemplo do Manual do SERO, sobre a remuneração aferida incidem 20% de contribuição patronal, 8% dos segurados, 5,8% de outras entidades e fundos e 3% de GILRAT, total usual de 36,8%. Empresas no Simples Nacional e com desoneração têm códigos e alíquotas diferentes.' },
  { q: 'Como tirar a CND de obra na Receita Federal?', a: 'Inscrever ou atualizar a obra no CNO, fazer a aferição no SERO, transmitir a DCTFWeb Aferição de Obras, pagar ou parcelar o débito (ou comprovar débito zero) e emitir a certidão no e-CAC. Conduzimos todas as etapas por procuração eletrônica, com a prova técnica assinada por engenheiro.' },
  { q: 'Posso parcelar o INSS de obra?', a: 'Sim. O débito apurado na aferição pode ser parcelado em até 60 vezes, com as parcelas corrigidas pela Selic. Com o parcelamento em dia, a Receita emite a CPEND (certidão positiva com efeitos de negativa), que o cartório aceita para a averbação.' },
  { q: 'Qual a validade da CND de obra?', a: 'A certidão vale 180 dias e indica a categoria, a destinação e a área aferida da obra (IN RFB 2.021/2021, arts. 43 a 45). O ideal é levar ao cartório logo depois da emissão.' },
  { q: 'Construí a minha própria casa. Preciso de CND?', a: 'Sim. A pessoa física dona da obra é responsável pelo INSS da construção e precisa da certidão para averbar a casa na matrícula. A exceção é a casa popular de até 70 m², para uso próprio, de quem não tem outro imóvel e não usou mão de obra remunerada, que dispensa a contribuição e a CND, mediante declaração ao cartório (IN RFB 2.021/2021, arts. 34 e 43).' },
  { q: 'Vocês atendem fora de Santa Catarina?', a: 'Sim. A legislação é federal e os sistemas (CNO, SERO, DCTFWeb) são todos eletrônicos. Atendemos SC, PR e RS com equipe de campo própria e o restante do país de forma remota. Quando o caso exige levantamento no local, temos drone e topografia próprios.' }
];

function pilarPage() {
  const waHero = msgItem('regularização do INSS da minha obra e emissão da CND');
  const waAnalise = msgItem('uma análise da minha obra (INSS de obra e CND)');
  const faqHtml = PILAR_FAQ.map(f => `<details class="reveal"><summary>${f.q}</summary><div class="faq-body">${f.a}</div></details>`).join('\n      ');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<!-- Google Tag Manager (cuida da tag do Google Ads e das conversoes) -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-NV4L64Q');</script>
<!-- End Google Tag Manager -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#06253D">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Mestre Engenharia">
<meta name="format-detection" content="telephone=no">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; upgrade-insecure-requests">
<title>CND de Obra ${new Date().getFullYear()}: Como Tirar a CND do INSS (CNO e SERO)</title>
<meta name="description" content="Como tirar a CND do INSS da obra na Receita Federal: CNO, aferição no SERO, fator social e decadência, com engenheiro e ART. Proposta pelo WhatsApp.">
<link rel="canonical" href="${SITE}/inss-de-obra-cnd/">
<link rel="icon" type="image/x-icon" href="../assets/img/favicon.ico">
<link rel="apple-touch-icon" sizes="180x180" href="../assets/img/apple-touch-icon.png">
<meta property="og:title" content="CND de Obra: Como Tirar a CND do INSS da Obra na Receita Federal (CNO e SERO)">
<meta property="og:description" content="Como tirar a CND do INSS da obra na Receita Federal: CNO, aferição no SERO, fator social e decadência, com engenheiro e ART. Proposta pelo WhatsApp.">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/inss-de-obra-cnd/">
<meta property="og:image" content="${SITE}/assets/img/logo-central-branco-dourado.png">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:image:width" content="1409">
<meta property="og:image:height" content="781">
<meta property="og:image:alt" content="Mestre Engenharia Avaliações e Perícias">
<link rel="preload" as="image" href="../assets/img/fotos/1429497419816-9ca5cfb4571a-w900.webp" type="image/webp" media="(max-width:640px)" fetchpriority="high">
<link rel="stylesheet" href="../assets/style.css">
<style>@media(max-width:640px){.svc-bg{background-image:url('../assets/img/fotos/1429497419816-9ca5cfb4571a-w900.webp')!important}}</style>
<style>
  .etp-list{list-style:none;padding:0;margin:34px 0 0;display:grid;gap:14px}
  .etp{display:flex;gap:18px;align-items:flex-start;background:var(--white);border:1px solid var(--line);border-radius:var(--r);padding:20px 22px;box-shadow:0 2px 14px rgba(6,37,61,.05)}
  .etp .num{flex-shrink:0;width:42px;height:42px;border-radius:50%;background:var(--deep);color:var(--gold-2);display:grid;place-items:center;font-family:'Montserrat',sans-serif;font-weight:800;font-size:1.05rem}
  .etp .etp-body{flex:1;min-width:0}
  .etp .etp-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px}
  .etp b{color:var(--ink);font-size:1.02rem}
  .etp p{color:var(--ink-2);font-size:.95rem;margin:0}
  .etp .quem{flex-shrink:0;font-family:'Montserrat',sans-serif;font-size:.66rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:5px 12px;border-radius:999px;white-space:nowrap}
  .etp .quem.m{background:var(--deep);color:#fff}
  .etp .quem.v{background:var(--gold-soft);color:var(--gold-3,#8a6a15);border:1px solid var(--gold-line)}
  @media(max-width:560px){.etp{padding:16px}.etp .num{width:34px;height:34px;font-size:.92rem}}
  .tbl-wrap{overflow-x:auto;margin-top:22px}
  .tbl{width:100%;border-collapse:collapse;background:var(--white);border-radius:var(--r);overflow:hidden;box-shadow:0 2px 14px rgba(6,37,61,.06);min-width:420px}
  .tbl th{background:var(--navy);color:#fff;font-family:'Montserrat',sans-serif;font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;padding:11px 14px;text-align:left}
  .tbl td{padding:11px 14px;border-top:1px solid var(--line);font-size:.95rem;color:var(--ink-2)}
  .tbl td:last-child{font-weight:700;color:var(--deep);white-space:nowrap}
  .tbl caption{caption-side:bottom;text-align:left;font-size:.82rem;color:var(--mist-2);padding:10px 2px 0}
  .alav{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;margin-top:34px}
  .alav article{background:var(--white);border:1px solid var(--line);border-left:3px solid var(--gold);border-radius:var(--r);padding:26px 26px 22px}
  .alav h3{font-size:1.08rem;color:var(--deep);margin-bottom:10px}
  .alav p{font-size:.96rem;color:var(--ink-2)}
  .alav .ref{display:block;margin-top:12px;font-family:'Montserrat',sans-serif;font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--gold-2);font-weight:700}
  .fosso{background:var(--deep)}
  .fosso h2,.fosso h3{color:#fff}
  .fosso p,.fosso li{color:var(--mist)}
  .fosso .section-head p{color:var(--mist)}
  .fosso-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:36px}
  .fosso-grid article{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:var(--r);padding:26px}
  .fosso-grid svg{width:30px;height:30px;fill:var(--gold-2);margin-bottom:14px}
  .fosso-grid b{display:block;color:#fff;font-size:1.02rem;margin-bottom:8px}
  .fosso-grid span{color:var(--mist);font-size:.93rem;line-height:1.55}
  .fosso-frase{margin-top:36px;text-align:center;font-family:'Montserrat',sans-serif;font-weight:700;font-size:clamp(1.1rem,2.4vw,1.5rem);color:var(--gold-2)}
  @media(max-width:900px){.alav,.fosso-grid{grid-template-columns:1fr}}
</style>
<script type="application/ld+json">
${pilarSchema()}
</script>
</head>
<body>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NV4L64Q"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<div class="topbar">
  <div class="wrap">
    <div class="tb-left">
      <a href="tel:+554730839548"><svg viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>(47) 3083-9548</a>
      <a href="mailto:contato@mestreengenharia.com"><svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>contato@mestreengenharia.com</a>
    </div>
    <div class="tb-right">
      <span><svg viewBox="0 0 24 24"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>Itajaí e Florianópolis · atendimento em todo o Brasil</span>
    </div>
  </div>
</div>

<header class="nav">
  <div class="wrap">
    <a class="brand" href="../index.html" aria-label="Mestre Engenharia, página inicial">
      <img src="../assets/img/logo-lateral-branco.png" alt="Mestre Engenharia Avaliações e Perícias" width="412" height="100">
    </a>
    <nav class="menu" id="menu">
      <a href="../index.html#servicos">Todos os serviços</a>
      <a href="#alavancas">Como reduzir</a>
      <a href="#faq">Dúvidas</a>
      <a href="../index.html#contato">Contato</a>
    </nav>
    <div class="nav-cta">
      <a class="btn btn-gold" href="${waHero}" target="_blank" rel="noopener">WhatsApp</a>
      <button class="hamb" id="hamb" aria-label="Abrir menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>

<section class="svc-hero">
  <div class="svc-bg" style="background-image:url('../assets/img/fotos/1429497419816-9ca5cfb4571a-w1600.webp')"></div>
  <div class="wrap">
    <div class="crumb"><a href="../index.html">Início</a><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg><a href="../index.html#servicos">Serviços</a><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg><span>INSS de Obra e CND</span></div>
    <h1>INSS de Obra e CND: regularize sua construção na Receita Federal</h1>
    <p>Da inscrição no CNO à certidão que o cartório exige para averbar: conduzimos a aferição da sua obra no SERO de ponta a ponta, com a prova técnica que só a engenharia assina.</p>
    <div class="hero-ctas">
      <a class="btn btn-gold" href="${waAnalise}" target="_blank" rel="noopener">Solicitar análise da minha obra <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      <a class="btn btn-ghost" href="#alavancas">Como reduzir o valor</a>
    </div>
  </div>
</section>

<section class="section light dir">
  <div class="wrap">
    <div class="dir-grid">
      <div class="dir-answer reveal">
        <span class="kicker">Em resumo</span>
        <p>Regularizamos o INSS de obra na Receita Federal e emitimos a CND que o cartório exige para averbar a construção. Cuidamos do cadastro no CNO, da aferição no SERO, da DCTFWeb e da certidão, por procuração eletrônica, para pessoa física, construtora e incorporadora. Antes de transmitir, analisamos decadência, créditos e enquadramento, porque a declaração é confissão de dívida. Sede em Itajaí/SC e atendimento remoto em todo o Brasil.</p>
        <a class="btn btn-navy" href="${waAnalise}" target="_blank" rel="noopener">Pedir a análise pelo WhatsApp <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      </div>
      <div class="dir-deliver reveal d1">
        <span class="kicker">O que você recebe</span>
        <ul>
          <li>${I('check')}<span>Diagnóstico da obra: responsável, áreas, datas, declarações e possibilidade de decadência</span></li>
          <li>${I('check')}<span>CNO inscrito ou corrigido, com alvará e habite-se vinculados quando for o caso</span></li>
          <li>${I('check')}<span>Memória de cálculo da aferição validada com você antes da transmissão</span></li>
          <li>${I('check')}<span>DCTFWeb Aferição de Obras transmitida, com a guia (DARF) ou o parcelamento</span></li>
          <li>${I('check')}<span>CND ou CPEND da obra, pronta para a averbação no cartório</span></li>
          <li>${I('check')}<span>Prova técnica com ART quando o caso exige: laudo, planta aerofotogramétrica ou levantamento</span></li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section light" id="incluso">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">INSS de Obra e CND</span>
      <h2>O valor da Receita é uma presunção. O nosso trabalho é o enquadramento correto.</h2>
      <p>Quando a obra não tem escrituração contábil, a Receita apura o INSS por aferição indireta: aplica o custo unitário oficial (VAU) sobre a metragem registrada no CNO e presume a remuneração da mão de obra. Sem análise técnica antes do envio, o valor apurado tende ao máximo. Conduzimos o processo completo, aplicando as reduções e provas que a própria IN RFB 2.021/2021 prevê.</p>
    </div>
    <div class="inc-grid">
      <a class="inc reveal" href="${msgItem('Inscrição ou correção do CNO da minha obra')}" target="_blank" rel="noopener" title="Solicitar pelo WhatsApp">${I('gear')}<b>Inscrição e correção do CNO</b><span>Cadastro da obra, correção de metragem e datas, vinculação de alvará e habite-se. Cadastro errado é imposto errado.</span><span class="inc-go">${WA_ICON}Solicitar no WhatsApp</span></a>
      <a class="inc reveal d1" href="${msgItem('Aferição da minha obra no SERO')}" target="_blank" rel="noopener" title="Solicitar pelo WhatsApp">${I('doc')}<b>Aferição da obra no SERO</b><span>Apuração das contribuições com enquadramento correto de categoria, destinação, tipo construtivo e áreas.</span><span class="inc-go">${WA_ICON}Solicitar no WhatsApp</span></a>
      <a class="inc reveal d2" href="${msgItem('Análise de decadência da minha obra com prova técnica e ART')}" target="_blank" rel="noopener" title="Solicitar pelo WhatsApp">${I('shield')}<b>Prova de decadência com ART</b><span>Obra com mais de 5 anos: análise do período decadente e produção da prova técnica aceita pela Receita.</span><span class="inc-go">${WA_ICON}Solicitar no WhatsApp</span></a>
      <a class="inc reveal" href="${msgItem('Resposta ao Aviso de Regularização de Obra (ARO) que recebi')}" target="_blank" rel="noopener" title="Solicitar pelo WhatsApp">${I('scale')}<b>Resposta ao ARO</b><span>Recebeu o Aviso de Regularização de Obra: análise da notificação, prazos e estratégia antes de qualquer envio.</span><span class="inc-go">${WA_ICON}Solicitar no WhatsApp</span></a>
      <a class="inc reveal d1" href="${msgItem('Varredura de créditos e fator de ajuste do INSS da minha obra')}" target="_blank" rel="noopener" title="Solicitar pelo WhatsApp">${I('chart')}<b>Créditos e fator de ajuste</b><span>Varredura de eSocial, GFIP e GPS vinculadas à obra e verificação do fator de ajuste para pessoa física.</span><span class="inc-go">${WA_ICON}Solicitar no WhatsApp</span></a>
      <a class="inc reveal d2" href="${msgItem('Emissão da CND da minha obra para averbação no cartório')}" target="_blank" rel="noopener" title="Solicitar pelo WhatsApp">${I('key')}<b>Emissão da CND para averbação</b><span>DCTFWeb, DARF ou parcelamento e a certidão que o cartório exige para averbar a construção na matrícula.</span><span class="inc-go">${WA_ICON}Solicitar no WhatsApp</span></a>
    </div>
  </div>
</section>

<section class="section mistbg">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Quando você precisa</span>
      <h2>Você provavelmente está em uma destas cinco situações.</h2>
    </div>
    <div class="scn-grid">
      <div class="scn reveal">${I('doc')}<div><b>Recebi o Aviso de Regularização de Obra (ARO)</b><span>A carta da Receita chegou com prazo. Ele corre mesmo que o envelope tenha atrasado. Não abra o SERO antes de uma análise.</span></div></div>
      <div class="scn reveal d1">${I('key')}<div><b>O cartório exigiu a CND para averbar</b><span>Sem a certidão, a construção não entra na matrícula e o imóvel continua sendo terreno nu no papel.</span></div></div>
      <div class="scn reveal">${I('home')}<div><b>O banco travou o financiamento</b><span>A última parcela não sai, ou o comprador desistiu, porque a matrícula não bate com a casa construída.</span></div></div>
      <div class="scn reveal d1">${I('shield')}<div><b>A obra é antiga e nunca foi cadastrada</b><span>Construções de 2000, 2010, 2015. É onde mora a maior chance de extinguir o débito pela decadência.</span></div></div>
      <div class="scn reveal">${I('chart')}<div><b>A obra ainda vai começar</b><span>A hora mais barata de resolver. Decisões de projeto, metragem e forma de contratação mudam o imposto antes da primeira parede.</span></div></div>
    </div>
    <div class="reveal" style="margin-top:34px"><a class="btn btn-gold" href="${msgItem('ajuda com o INSS da minha obra. Minha situação: ___')}" target="_blank" rel="noopener">Contar a minha situação pelo WhatsApp <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a></div>
  </div>
</section>

<section class="section light" style="padding-top:0">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Processo conduzido de ponta a ponta</span>
      <h2>Você não precisa navegar no e-CAC.</h2>
      <p>O acesso da nossa equipe aos sistemas da obra é feito por procuração eletrônica, o mecanismo oficial da Receita Federal: você assina dentro do próprio e-CAC, sem compartilhar senha, com escopo limitado aos serviços da obra e revogável a qualquer momento. A partir daí, CNO, SERO e DCTFWeb ficam com a nossa equipe, e você recebe a orientação exata de quais documentos servem como prova.</p>
    </div>
    <div class="reveal"><a class="btn btn-gold" href="${msgItem('começar a regularização da minha obra pela procuração eletrônica')}" target="_blank" rel="noopener">Falar com um especialista <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a></div>
  </div>
</section>

<section class="section mistbg">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Como funciona</span>
      <h2>Cinco etapas. Você participa de duas.</h2>
    </div>
    <ol class="etp-list">
      <li class="etp reveal"><span class="num">1</span><div class="etp-body"><div class="etp-top"><b>Triagem técnica</b><span class="quem m">Mestre</span></div><p>Responsável (PF ou PJ), categoria, destinação, tipo construtivo, áreas, datas e declarações do período.</p></div></li>
      <li class="etp reveal d1"><span class="num">2</span><div class="etp-body"><div class="etp-top"><b>Procuração eletrônica no e-CAC</b><span class="quem v">Você assina</span></div><p>Acesso da nossa equipe aos sistemas da obra, sem pedir a sua senha.</p></div></li>
      <li class="etp reveal"><span class="num">3</span><div class="etp-body"><div class="etp-top"><b>CNO e diagnóstico</b><span class="quem m">Mestre</span></div><p>Cadastro ou correção da obra, vinculação de alvará e habite-se, varredura de créditos existentes.</p></div></li>
      <li class="etp reveal d1"><span class="num">4</span><div class="etp-body"><div class="etp-top"><b>Estratégia antes do cálculo</b><span class="quem m">Mestre</span></div><p>Decadência, créditos, fator de ajuste e enquadramento. Só depois a aferição no SERO.</p></div></li>
      <li class="etp reveal"><span class="num">5</span><div class="etp-body"><div class="etp-top"><b>DCTFWeb, DARF ou parcelamento e emissão da CND</b><span class="quem m">Mestre</span></div><p>Transmissão da declaração, guia de pagamento ou parcelamento e a certidão para averbar no cartório.</p></div></li>
    </ol>
    <p class="reveal" style="margin-top:22px;font-weight:700;color:var(--deep);font-size:1.05rem">A transmissão da aferição é confissão de dívida. Por isso, concluímos no SERO somente depois de validar o cálculo e a estratégia com você.</p>
  </div>
</section>

<section class="section light dir" id="documentos" style="padding-bottom:90px">
  <div class="wrap">
    <div class="dir-grid">
      <div class="dir-deliver reveal">
        <span class="kicker">Para começar</span>
        <h3 style="font-size:1.3rem;color:var(--deep);margin:6px 0 4px">Envie o que tiver. A análise mostra o caminho.</h3>
        <ul>
          <li>${I('check')}<span>Matrícula do imóvel</span></li>
          <li>${I('check')}<span>Alvará e projeto aprovado, ou a metragem construída</span></li>
          <li>${I('check')}<span>Habite-se, se já existir</span></li>
          <li>${I('check')}<span>Datas de início e de fim da obra</span></li>
          <li>${I('check')}<span>Notas fiscais de concreto usinado e de pré-moldados</span></li>
          <li>${I('check')}<span>Comprovantes de INSS já recolhido para a obra (eSocial, GFIP ou GPS)</span></li>
          <li>${I('check')}<span>Para obra antiga: IPTU, contas de luz ou água e fotos da época</span></li>
        </ul>
        <a class="btn btn-navy" style="margin-top:20px" href="${msgItem('uma análise do INSS da minha obra. Vou enviar os documentos que tenho')}" target="_blank" rel="noopener">Enviar pelo WhatsApp <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      </div>
      <div class="dir-deliver reveal d1">
        <span class="kicker">Quando não há INSS a pagar</span>
        <h3 style="font-size:1.3rem;color:var(--deep);margin:6px 0 4px">Quatro situações previstas na norma.</h3>
        <ul>
          <li>${I('check')}<span><b>Obra totalmente decadente:</b> início e fim comprovados há mais de 5 anos. A aferição sai zerada, mas continua obrigatória para a CND.</span></li>
          <li>${I('check')}<span><b>Casa popular de pessoa física:</b> residencial unifamiliar de até 70 m², para uso próprio, de quem não tem outro imóvel e não usou mão de obra remunerada (IN RFB 2.021/2021, art. 34).</span></li>
          <li>${I('check')}<span><b>Fator de ajuste:</b> pessoa física que declarou a mão de obra durante a obra e atingiu o mínimo previsto no art. 33.</span></li>
          <li>${I('check')}<span><b>Mutirão e trabalho voluntário</b> em obra de entidade sem fins lucrativos, nas condições do art. 34.</span></li>
        </ul>
        <p style="margin-top:14px;font-size:.92rem;color:var(--ink-2)">Cada hipótese tem requisitos e prova própria. Descumprida uma condição, a contribuição volta a ser devida por inteiro.</p>
      </div>
    </div>
  </div>
</section>

<section class="section fosso">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">Diferencial de engenharia</span>
      <h2>A prova técnica que sustenta a regularização.</h2>
      <p>Decadência e enquadramento não se declaram: se provam. E boa parte das provas aceitas pela Receita são peças técnicas de engenharia, previstas na própria norma, que exigem responsável habilitado e ART.</p>
    </div>
    <div class="fosso-grid">
      <article class="reveal">${I('drone')}<b>Planta aerofotogramétrica com laudo e ART</b><span>Prova de que a obra já existia no período decadente, com a área construída identificada (IN RFB 2.021/2021, art. 42, § 4º).</span></article>
      <article class="reveal d1">${I('doc')}<b>Laudo de avaliação técnica com ART</b><span>Para obra inacabada, quando é preciso aferir apenas a parte executada (IN RFB 2.021/2021, art. 27).</span></article>
      <article class="reveal d2">${I('map')}<b>Levantamento cadastral e planialtimétrico</b><span>Quando a metragem do CNO não bate com a construção real. Metragem errada é imposto errado.</span></article>
    </div>
    <p class="fosso-frase reveal">A ART é privativa de engenheiros e arquitetos (Lei 6.496/1977). Escritórios contábeis e jurídicos não a emitem.</p>
  </div>
</section>

<section class="section light" id="alavancas">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="kicker">As quatro alavancas legais</span>
      <h2>Por que o valor da Receita quase nunca é o valor final.</h2>
      <p>Nenhuma promessa de percentual mágico: o que existe são mecanismos previstos em norma. Quais se aplicam, e quanto valem, depende do seu caso. A conta completa, com exemplo, está no guia <a href="../guias/inss-de-obra-como-calcular-e-reduzir/" style="color:var(--gold);font-weight:700">INSS de obra: como calcular e como reduzir</a>.</p>
    </div>
    <div class="alav">
      <article class="reveal"><h3>1 · Decadência</h3><p>O direito de cobrar se extingue em 5 anos. Obra concluída em período decadente, com prova aceita, pode ter o débito parcial ou totalmente extinto. O ônus da prova é do contribuinte, e é aqui que a maioria dos casos se ganha ou se perde.</p><span class="ref">CTN, art. 173 · IN 2.021/2021, arts. 29 e 42</span></article>
      <article class="reveal d1"><h3>2 · Fator de ajuste (pessoa física)</h3><p>Se as remunerações declaradas do período não decadente atingirem 50% da remuneração presumida (obras até 350 m²) ou 70% (acima de 350 m²), com DCTFWeb entregue de forma ininterrupta, a aferição pode fechar sem valor residual a pagar.</p><span class="ref">IN 2.021/2021, art. 33</span></article>
      <article class="reveal"><h3>3 · Créditos já pagos</h3><p>eSocial, GFIP, GPS vinculada ao CNO, contribuição de autônomos e MEI, aferições parciais anteriores. Só entram créditos do período de aferição e vinculados à obra. Recolhimento sem vínculo com o CNO é dinheiro que some.</p><span class="ref">IN 2.021/2021, arts. 31 e 32</span></article>
      <article class="reveal d1"><h3>4 · Enquadramento e materiais</h3><p>Categoria (reforma reduz 65% da base), fator social por metragem, tipo construtivo, concreto usinado e pré-moldados. Cada característica real da obra, comprovada por nota fiscal, reduz a remuneração presumida.</p><span class="ref">IN 2.021/2021, arts. 25 e 26</span></article>
    </div>

    <div class="reveal" style="margin-top:56px">
      <span class="kicker">Conteúdo técnico exclusivo</span>
      <h3 style="font-size:1.35rem;color:var(--deep);margin:10px 0 4px">Os números oficiais que ninguém publica.</h3>
      <p style="color:var(--ink-2);max-width:760px">Percentuais da IN RFB 2.021/2021 aplicáveis em Santa Catarina. São dados da norma, não promessas: o efeito real depende da combinação das alavancas no seu caso.</p>
    </div>

    <div class="tbl-wrap reveal">
      <table class="tbl">
        <caption>Fator social (obra de pessoa física): percentual da remuneração presumida que permanece após a redução, por área total da obra. IN RFB 2.021/2021, art. 26.</caption>
        <thead><tr><th>Área total da obra</th><th>Remuneração considerada</th><th>Redução efetiva</th></tr></thead>
        <tbody>
          <tr><td>Até 100 m²</td><td>20% da presumida</td><td>80%</td></tr>
          <tr><td>De 100 a 200 m²</td><td>40% da presumida</td><td>60%</td></tr>
          <tr><td>De 200 a 300 m²</td><td>55% da presumida</td><td>45%</td></tr>
          <tr><td>De 300 a 400 m²</td><td>70% da presumida</td><td>30%</td></tr>
          <tr><td>Acima de 400 m²</td><td>90% da presumida</td><td>10%</td></tr>
        </tbody>
      </table>
    </div>

    <div class="tbl-wrap reveal">
      <table class="tbl">
        <caption>Abatimento por concreto usinado, argamassa usinada ou massa asfáltica em SC: percentuais do Anexo I da IN RFB 2.021/2021 aplicados no cálculo do desconto, por destinação da obra. Exige nota fiscal.</caption>
        <thead><tr><th>Destinação da obra</th><th>Percentual do Anexo I (SC)</th></tr></thead>
        <tbody>
          <tr><td>Residencial unifamiliar</td><td>4,79%</td></tr>
          <tr><td>Residencial multifamiliar</td><td>6,19%</td></tr>
          <tr><td>Conjunto habitacional de interesse social</td><td>2,93%</td></tr>
          <tr><td>Comercial (salas e lojas)</td><td>8,36%</td></tr>
          <tr><td>Galpão industrial</td><td>2,87%</td></tr>
        </tbody>
      </table>
    </div>

    <div class="tbl-wrap reveal">
      <table class="tbl">
        <caption>Composição usual das alíquotas sobre a remuneração aferida (exemplo do Manual do Sero; Simples Nacional e desoneração alteram os códigos devidos).</caption>
        <thead><tr><th>Contribuição</th><th>Alíquota</th></tr></thead>
        <tbody>
          <tr><td>Patronal (INSS)</td><td>20%</td></tr>
          <tr><td>Segurados (trabalhadores)</td><td>8%</td></tr>
          <tr><td>Outras entidades e fundos</td><td>5,8%</td></tr>
          <tr><td>GILRAT (risco do trabalho)</td><td>3%</td></tr>
          <tr><td><b>Total usual</b></td><td><b>36,8%</b></td></tr>
        </tbody>
      </table>
    </div>

    <div style="margin-top:30px" class="reveal"><a class="btn btn-gold" href="${msgItem('saber quais alavancas legais se aplicam à minha obra (INSS de obra)')}" target="_blank" rel="noopener">Ver quais alavancas se aplicam à minha obra <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a></div>

    <div class="reveal" style="margin-top:44px;padding:20px 24px;background:var(--mist-bg,#f5f7f9);border:1px solid var(--line);border-radius:var(--r)">
      <span class="kicker">Fontes oficiais</span>
      <p style="font-size:.9rem;color:var(--ink-2);margin-top:8px">Conteúdo elaborado com base na norma e nas páginas oficiais da Receita Federal: <a href="https://www.gov.br/receitafederal/pt-br/assuntos/construcao-civil/sero" target="_blank" rel="noopener" style="color:var(--gold-2);font-weight:600">Aferição de Obras (Sero)</a> · <a href="https://www.gov.br/receitafederal/pt-br/assuntos/construcao-civil/cno" target="_blank" rel="noopener" style="color:var(--gold-2);font-weight:600">Cadastro Nacional de Obras</a> · <a href="https://www.gov.br/receitafederal/pt-br/assuntos/construcao-civil/cnd" target="_blank" rel="noopener" style="color:var(--gold-2);font-weight:600">CND de Obra</a> · <a href="https://www.gov.br/receitafederal/pt-br/assuntos/construcao-civil/sero/decadencia" target="_blank" rel="noopener" style="color:var(--gold-2);font-weight:600">Regularização de construção antiga</a>. Norma central: IN RFB nº 2.021/2021 e alterações. Conteúdo revisado por engenheiro responsável. Atualizado em ${new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}.</p>
    </div>
  </div>
</section>

<section class="section light faq" id="faq">
  <div class="wrap" style="max-width:900px">
    <div class="section-head center reveal">
      <span class="kicker center">Dúvidas frequentes</span>
      <h2>Sobre INSS de obra, SERO e CND.</h2>
    </div>
    ${faqHtml}
  </div>
</section>

<section class="section light" style="padding-top:0">
  <div class="wrap">
    <div class="svc-cta reveal">
      <div>
        <h3>Regularize antes da notificação.</h3>
        <p>Desde 2019 as prefeituras informam alvarás e habite-se à Receita Federal pelo SisobraPref, e os avisos de regularização são enviados em massa. Regularizar espontaneamente evita a multa de ofício e garante o melhor enquadramento. Conte o caso da sua obra pelo WhatsApp e receba a proposta com valor e prazo.</p>
      </div>
      <a class="btn btn-gold" href="${msgItem('falar com o engenheiro sobre a regularização da minha obra (INSS e CND)')}" target="_blank" rel="noopener">Falar com um especialista <svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
    </div>
    <div style="margin-top:60px" class="reveal">
      <span class="kicker">Você também pode precisar</span>
      <div class="rel-grid" style="margin-top:20px">
      <a class="rel reveal" href="../servicos/regularizacao.html"><b>Regularização de Imóveis</b><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      <a class="rel reveal" href="../servicos/incorporacao.html"><b>Incorporação e Viabilidade</b><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      <a class="rel reveal" href="../servicos/topografia.html"><b>Topografia e Drones</b><svg viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg></a>
      </div>
    </div>
  </div>
</section>

<footer>
  <div class="wrap">
    <div class="f-grid">
      <div>
        <a class="brand" href="../index.html">
          <img src="../assets/img/logo-lateral-branco.png" alt="Mestre Engenharia Avaliações e Perícias" width="412" height="100" loading="lazy" decoding="async">
        </a>
        <p style="margin-top:18px;max-width:320px">Engenharia com propósito, precisão e resultado. Avaliações, perícias e laudos técnicos em engenharia civil, agronomia e meio ambiente.</p>
      </div>
      <div>
        <h4>Serviços</h4>
        <ul>
          ${SERVICES.map(x => `<li><a href="${x.pilar ? './' : '../servicos/' + x.slug + '.html'}">${x.nav}${x.novo ? ' <span class="tag-novo">Destaque</span>' : ''}</a></li>`).join('\n          ')}
          <li><a href="/analise-de-matricula/">Análise de Matrícula</a></li>
        </ul>
      </div>
      <div>
        <h4>Institucional</h4>
        <ul>
          <li><a href="../index.html#sobre">Sobre nós</a></li>
          <li><a href="../index.html#processo">Como trabalhamos</a></li>
          <li><a href="../index.html#faq">Dúvidas frequentes</a></li>
          <li><a href="../guias/">Guias técnicos</a></li>
          <li><a href="../index.html#contato">Contato</a></li>
          <li><a href="/trabalhe-conosco/">Trabalhe conosco</a></li>
        </ul>
      </div>
      <div>
        <h4>Contato</h4>
        <ul>
          <li><a href="https://wa.me/5547991550224" target="_blank" rel="noopener">(47) 99155-0224 · WhatsApp</a></li>
          <li><a href="tel:+554730839548">(47) 3083-9548</a></li>
          <li><a href="mailto:contato@mestreengenharia.com">contato@mestreengenharia.com</a></li>
          <li>Itajaí · Rua João Bauer, 498, Sala 810</li>
          <li>Florianópolis · com hora marcada</li>
        </ul>
      </div>
    </div>
    <div class="f-bottom">
      <span>© Mestre Engenharia Avaliações e Perícias Ltda · Itajaí e Florianópolis/SC · Todos os direitos reservados. · Revisão 2027 ·<a href="../politica-de-privacidade/" style="color:inherit;text-decoration:underline">Política de Privacidade</a></span>
      <div class="f-social">
        <a href="https://www.instagram.com/mestre_engenharia" target="_blank" rel="noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 4 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-10.5a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg>
        </a>
        <a href="https://www.facebook.com/mestreengenhariaepericias/" target="_blank" rel="noopener" aria-label="Facebook">
          <svg viewBox="0 0 24 24"><path d="M13.5 22v-9h3l.5-3.5h-3.5V7.2c0-1 .3-1.7 1.8-1.7H17V2.2c-.3 0-1.4-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5v3H7V13h3v9h3.5z"/></svg>
        </a>
      </div>
    </div>
  </div>
</footer>

<a class="wa-float" href="${waHero}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">
  <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-5-4.4-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.6.4.1.1.1.6-.3 1.1z"/></svg>
</a>

<div class="m-cta">
  <a class="m-orc" href="${waHero}" target="_blank" rel="noopener">
    <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-5-4.4-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.6.4.1.1.1.6-.3 1.1z"/></svg>
    Solicitar orçamento
  </a>
  <a class="m-tel" href="tel:+554730839548" aria-label="Ligar para a Mestre Engenharia">
    <svg viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>
  </a>
</div>

<script src="../assets/site.js"></script>
</body>
</html>
`;
}

const outDir = path.join(__dirname, 'servicos');
fs.mkdirSync(outDir, { recursive: true });
for (const s of SERVICES) {
  if (s.pilar) continue;
  fs.writeFileSync(path.join(outDir, s.slug + '.html'), page(s), 'utf8');
  console.log('gerado: servicos/' + s.slug + '.html');
}

/* página pilar INSS de Obra e CND */
const pilarDir = path.join(__dirname, 'inss-de-obra-cnd');
fs.mkdirSync(pilarDir, { recursive: true });
fs.writeFileSync(path.join(pilarDir, 'index.html'), pilarPage(), 'utf8');
console.log('gerado: inss-de-obra-cnd/index.html');

/* sitemap.xml */
// Data da geração, no fuso de quem roda o build (não usar toISOString, que é UTC e vira o dia à noite)
const _hoje = new Date();
const LASTMOD = `${_hoje.getFullYear()}-${String(_hoje.getMonth() + 1).padStart(2, '0')}-${String(_hoje.getDate()).padStart(2, '0')}`;
const pages = ['', 'inss-de-obra-cnd/', 'analise-de-matricula/', 'trabalhe-conosco/', 'politica-de-privacidade/', ...SERVICES.filter(s => !s.pilar).map(s => `servicos/${s.slug}.html`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${SITE}/${p}</loc><lastmod>${LASTMOD}</lastmod><changefreq>monthly</changefreq><priority>${p === '' ? '1.0' : p.startsWith('politica') ? '0.3' : p.startsWith('trabalhe') ? '0.5' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(__dirname, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8');

/* llms.txt: mapa do site para assistentes e buscadores de IA (GEO/AEO) */
const stripHtml = t => t.replace(/<[^>]+>/g, '');
const llmsFaq = SERVICES.filter(s => !s.pilar).map(s => s.faq.slice(0, 2).map(f => `- **${f.q}** ${stripHtml(f.a)}`).join('\n')).join('\n');
const llms = `# Mestre Engenharia Avaliações e Perícias

> Empresa de engenharia com sede em Itajaí e unidade em Florianópolis (SC, Brasil), atendendo também Balneário Camboriú, Navegantes, Camboriú, Brusque, Blumenau, Joinville e todo o Sul do Brasil. Avaliação de imóveis (NBR 14653), perícia judicial e assistência técnica, inspeção predial e vistorias, topografia e georreferenciamento, regularização de imóveis, incorporação, laudos ambientais e regularização de INSS de obra na Receita Federal (SERO, CNO, DCTFWeb, CND). CREA-SC PJ 177486-6. Mais de 1.000 laudos emitidos e 500+ nomeações judiciais em 80+ comarcas de SC, PR e RS. WhatsApp (47) 99155-0224.

## Serviços

- [INSS de Obra e CND](${SITE}/inss-de-obra-cnd/): Regularização de obras na Receita Federal: aferição no SERO, CNO, prova de decadência com ART e emissão de CND para averbação. Página com dados normativos da IN RFB 2.021/2021, tabelas de fator social e do Anexo I para SC.
- [Avaliação de Imóveis](${SITE}/servicos/avaliacao.html): Laudos conforme NBR 14653 para compra, venda, garantia e processos judiciais.
- [Perícia Judicial e Assistência Técnica](${SITE}/servicos/pericia.html): Perito nomeado e assistente técnico das partes, quesitos, pareceres e impugnações.
- [Topografia e Drones](${SITE}/servicos/topografia.html): Georreferenciamento INCRA/SIGEF, aerofotogrametria, locação de obra e volumetria.
- [Regularização de Imóveis](${SITE}/servicos/regularizacao.html): Averbação, Habite-se, retificação de área, REURB e trâmites em cartório.
- [Análise Prévia de Matrícula](${SITE}/analise-de-matricula/): Relatório técnico da matrícula do imóvel em até 48 horas úteis: área, confrontantes, averbações, ônus, localização, APP e zoneamento. Pedido pelo WhatsApp.
- [Vistorias e Inspeções](${SITE}/servicos/vistorias.html): Inspeção predial (NBR 16747), cautelar de vizinhança, recebimento de obra e patologias.
- [Incorporação e Viabilidade](${SITE}/servicos/incorporacao.html): EVTE, Quadros da NBR 12.721 e tabela de vendas.
- [Laudos Ambientais](${SITE}/servicos/ambiental.html): Viabilidade ambiental, hidrologia, CIP e apoio ao licenciamento.
- [Perícia e Assistência Técnica Trabalhista](${SITE}/servicos/trabalhista.html): Assistente técnico de engenharia em perícias de insalubridade e periculosidade (NR 15, NR 16, NR 6), revisão de PGR e LTCAT, quesitos e impugnação de laudos.

## Perguntas frequentes (resumo)

${llmsFaq}

## Outras páginas

- [Trabalhe conosco · Rede de parceiros](${SITE}/trabalhe-conosco/): Cadastro de parceiros técnicos (serviço por demanda) e banco de talentos (emprego ou estágio), com rede em expansão no RS, em SC, no PR e em SP.
- [Política de Privacidade](${SITE}/politica-de-privacidade/)

## Dados da empresa

- Razão social: Mestre Engenharia Avaliações e Perícias Ltda · CNPJ 39.971.644/0001-62 · CREA-SC PJ 177486-6 · membros titulares do IBAPE/SC
- Fundação: dezembro de 2020 · Sede: Rua João Bauer, 498, Sala 810, Centro, Itajaí/SC, CEP 88301-500 · Unidade em Florianópolis com hora marcada
- Área de atendimento: Itajaí, Balneário Camboriú, Navegantes, Camboriú, Penha, Barra Velha, Piçarras, Itapema, Porto Belo, Brusque, Blumenau, Indaial, Joinville, Florianópolis e todo o Sul do Brasil (SC, PR e RS)
- Números: mais de 1.000 laudos emitidos, mais de 500 nomeações judiciais, mais de 80 comarcas atendidas, mais de R$ 2 bilhões em imóveis avaliados

## Contato

- WhatsApp: +55 47 99155-0224
- Telefone: +55 47 3083-9548
- E-mail: contato@mestreengenharia.com
- Endereço: Rua João Bauer, 498, Sala 810, Centro, Itajaí/SC
`;
fs.writeFileSync(path.join(__dirname, 'llms.txt'), llms, 'utf8');
console.log('gerado: sitemap.xml + robots.txt + llms.txt');
console.log('OK: ' + SERVICES.length + ' páginas.');

/* páginas auxiliares: 404.html e política de privacidade (mesmo cabeçalho/rodapé) */
require('./build-pages.js')({ SERVICES, SITE, fs, path, dir: __dirname });

/* análise prévia de matrícula (usa o cabeçalho e o rodapé da política de privacidade, gerada logo acima) */
require('./build-matricula.js')({ SITE, dir: __dirname });

/* guias (páginas satélite) */
require('./build-guias.js')({ SERVICES, SITE, fs, path, dir: __dirname });
