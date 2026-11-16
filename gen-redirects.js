// Gera stubs de redirecionamento das URLs antigas (Wix) -> paginas novas.
// GitHub Pages e estatico: usamos <pasta>/index.html com meta-refresh + canonical + JS.
const fs = require('fs');
const path = require('path');
const BASE = 'https://www.mestreengenharia.com';

// '' (string vazia) = redireciona para a home
const map = {
  // --- confirmadas no indice do Google (migracao original) ---
  'avaliacao': 'servicos/avaliacao.html',
  'pericia': 'servicos/pericia.html',
  'periciaeassistencia': 'servicos/pericia.html',
  'topografia': 'servicos/topografia.html',
  'incorporacao': 'servicos/incorporacao.html',
  'regularizacaofundiaria': 'servicos/regularizacao.html',
  'inspeçaopredialeresidencial': 'servicos/vistorias.html',
  'estudodeviabilidade': 'guias/evte-estudo-de-viabilidade-tecnica-economica/',   // quem chega aqui busca EVTE (GSC nov/2026)
  'laudodeobra': 'servicos/vistorias.html',

  // --- rede de seguranca p/ Google Ads e links antigos ---
  'regularizacaodeimoveis': 'servicos/regularizacao.html',   // <- destino do anuncio reprovado
  'regularizacao': 'servicos/regularizacao.html',
  'regularizacaoimoveis': 'servicos/regularizacao.html',
  'usucapiao': 'servicos/regularizacao.html',
  'habitese': 'servicos/regularizacao.html',
  'avaliacaodeimoveis': 'servicos/avaliacao.html',
  'desapropriacao': 'servicos/avaliacao.html',
  'servidaodepassagem': 'servicos/avaliacao.html',
  'periciajudicial': 'servicos/pericia.html',
  'inspecaopredial': 'servicos/vistorias.html',
  'vistoriacautelar': 'servicos/vistorias.html',
  'laudotecnico': 'servicos/vistorias.html',
  'dronesnaengenharia': 'servicos/topografia.html',
  'projetos': 'servicos/incorporacao.html',
  'contato': '',
  'sobre': '',
  'servicos': '',

  // --- slugs dos SITELINKS de conta do Google Ads (titulos lidos no painel) ---
  'regularizeseuimovel': 'servicos/regularizacao.html',
  'alvaradeconstrucao': 'servicos/regularizacao.html',
  'alvara': 'servicos/regularizacao.html',
  'alvaradeconstrucaoehabitese': 'servicos/regularizacao.html',
  'escritura': 'servicos/regularizacao.html',
  'matricula': 'servicos/regularizacao.html',
  'cnddoinss': 'servicos/regularizacao.html',
  'cndinss': 'servicos/regularizacao.html',
  'cndinssrf': 'servicos/regularizacao.html',
  'cnd': 'servicos/regularizacao.html',
  'projetoarquitetonico': 'servicos/incorporacao.html',
  'projeto-arquitetonico': 'servicos/incorporacao.html',
  'projetoarquitetura': 'servicos/incorporacao.html',
  'laudoderecebimento': 'servicos/vistorias.html',
  'laudodereceb': 'servicos/vistorias.html',
  'vistoriadevizinhanca': 'servicos/vistorias.html',
  'laudodevizinhanca': 'servicos/vistorias.html',
  'avaliacaoimobiliaria': 'servicos/avaliacao.html',
  'laudodeavaliacao': 'servicos/avaliacao.html',

  // --- variantes de busca do pilar INSS de Obra e CND ---
  'inss-de-obra': 'inss-de-obra-cnd/',
  'inssdeobra': 'inss-de-obra-cnd/',
  'cnd-de-obra': 'inss-de-obra-cnd/',
  'cnddeobra': 'inss-de-obra-cnd/',
  'afericao-de-obra': 'guias/afericao-de-obra-sero/',   // intenção informativa: vai para o guia de aferição
  'afericaodeobra': 'guias/afericao-de-obra-sero/',
  'sero': 'inss-de-obra-cnd/',
  'cno': 'inss-de-obra-cnd/',
  'regularizacao-de-obra': 'inss-de-obra-cnd/',
  'inss-obra': 'inss-de-obra-cnd/',
  'inssobra': 'inss-de-obra-cnd/',
  'cnd-inss': 'inss-de-obra-cnd/',
  'cndinssobra': 'inss-de-obra-cnd/',
  'inss-da-obra': 'inss-de-obra-cnd/',
  'cnd-da-obra': 'inss-de-obra-cnd/',
  'regularizacao-de-obras': 'inss-de-obra-cnd/',
  'afericao-de-obras': 'guias/afericao-de-obra-sero/',
  'afericao': 'guias/afericao-de-obra-sero/',
  'dctfweb': 'inss-de-obra-cnd/',
  'aro': 'inss-de-obra-cnd/',
  'decadencia': 'inss-de-obra-cnd/',

  // --- variantes que apareciam no Search Console e davam 404 (nov/2026) ---
  'laudo-de-vtn-valor-da-terra-nua': 'guias/laudo-de-vtn-valor-da-terra-nua/',
  'guias/laudo-vtn-valor-de-terra-nua': 'guias/laudo-de-vtn-valor-da-terra-nua/',
  'guias/laudo-de-vtn-valor-de-terra-nua': 'guias/laudo-de-vtn-valor-da-terra-nua/',
  'guias/laudo-vtn-valor-da-terra-nua': 'guias/laudo-de-vtn-valor-da-terra-nua/',
  'guias/laudo-de-vtn-valor-v-terra-nua': 'guias/laudo-de-vtn-valor-da-terra-nua/',
  'guias/quadros-nbr-12721-incorporacao': 'guias/quadros-da-nbr-12721-incorporacao/',
  'guias/nbr-12721-calculo-de-area': 'guias/quadros-da-nbr-12721-incorporacao/',
  'guias/usucapião-extrajudicial-parte-tecnica': 'guias/usucapiao-extrajudicial-parte-tecnica/',
  'cópia-laudo-de-recebimento-e-entrega': 'servicos/vistorias.html',
  'servicios': '',
  'servicios/avaliacao.html': 'servicos/avaliacao.html'   // erro de digitação indexado; termina em .html, vira arquivo e não pasta
};

const tpl = (url) => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Página movida | Mestre Engenharia</title>
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${url}">
<script>location.replace("${url}");</script>
</head>
<body style="font-family:system-ui,sans-serif;padding:2rem;color:#06253D">
<p>Esta página mudou de endereço. Se não for redirecionado automaticamente, <a href="${url}">clique aqui</a>.</p>
</body>
</html>
`;

let n = 0;
for (const [oldPath, target] of Object.entries(map)) {
  const url = target ? `${BASE}/${target}` : `${BASE}/`;
  // caminho antigo terminado em .html vira um arquivo; os demais viram pasta com index.html
  const file = /\.html$/.test(oldPath) ? path.join(__dirname, oldPath) : path.join(__dirname, oldPath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, tpl(url), 'utf8');
  console.log('redirect: /' + oldPath + '  ->  ' + (target || '(home)'));
  n++;
}
console.log('OK: ' + n + ' redirecionamentos gerados.');
