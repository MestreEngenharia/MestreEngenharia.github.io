// Página "Trabalhe conosco · Rede de parceiros" (trabalhe-conosco/index.html).
// Conteúdo da página; quem monta com o cabeçalho e o rodapé do site é o build-pages.js.
// O formulário é o assets/cadastro-rede.js, copiado sem mudança de mestre-gestao/publicar/site-cadastro/
// (as listas dele repetem as do Mestre Gestão: não editar aqui). Envia para o Google Apps Script
// "Mestre e NEXITS - cadastro de parceiros" (implantação de 30/12/2026), que manda e-mail assinado ao Mestre Gestão.
const URL_CADASTRO = 'https://script.google.com/macros/s/AKfycbx1zP9RijISMbPyhFsS2Wf4wskSEk4SS_KNE0rFs6-OnbYYYjp4UhddYRxe464QWVKm/exec';
const CONTROLADOR = 'Mestre Engenharia Avaliações e Perícias LTDA, CNPJ 39.971.644/0001-62';
// O e-mail de contato (data-contato) vem do build-pages.js, que já tem o endereço da empresa.

module.exports = {
  slug: 'trabalhe-conosco/',
  title: 'Trabalhe Conosco · Rede de Parceiros',
  desc: 'Rede de parceiros técnicos e banco de talentos da Mestre Engenharia: cadastre o seu perfil para serviços por demanda, emprego ou estágio em RS, SC, PR e SP.',
  crumb: 'Trabalhe conosco',
  h1: 'Trabalhe conosco · Rede de parceiros',
  p: 'Rede de parceiros técnicos e banco de talentos. A nossa área de pessoas e parcerias analisa cada cadastro e chama quando houver serviço ou vaga compatível com o seu perfil e a sua região.',
  corpo: CONTATO => `
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.mestreengenharia.com/trabalhe-conosco/#pagina",
      "url": "https://www.mestreengenharia.com/trabalhe-conosco/",
      "name": "Trabalhe conosco · Rede de parceiros da Mestre Engenharia",
      "inLanguage": "pt-BR",
      "about": { "@id": "https://www.mestreengenharia.com/#org" },
      "publisher": { "@id": "https://www.mestreengenharia.com/#org" }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Início", "item": "https://www.mestreengenharia.com/" },
        { "@type": "ListItem", "position": 2, "name": "Trabalhe conosco", "item": "https://www.mestreengenharia.com/trabalhe-conosco/" }
      ]
    }
  ]
}
</script>
<style>
.tc-wrap{max-width:980px;margin:0 auto}
.tc-wrap h2{font-size:1.6rem;margin:0 0 12px}
.tc-wrap p{line-height:1.7;font-size:1.02rem}
.tc-perfis{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:22px 0 8px}
.tc-perfis div{border:1px solid #dfe3e8;border-radius:14px;padding:18px 20px;background:#fff}
.tc-perfis b{display:block;color:#06253D;font-size:1.05rem;margin-bottom:4px}
.tc-etapas{list-style:none;counter-reset:e;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:0;margin:22px 0 0}
.tc-etapas li{counter-increment:e;border:1px solid #dfe3e8;border-radius:14px;padding:18px;background:#fcfaf4;font-size:.95rem;line-height:1.55}
.tc-etapas li:before{content:counter(e);display:inline-flex;width:32px;height:32px;border-radius:50%;background:#06253D;color:#fff;font-weight:700;align-items:center;justify-content:center;margin-bottom:10px}
.tc-etapas b{display:block;color:#06253D;font-size:1.02rem;margin-bottom:4px}
.tc-ufs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:22px 0 0}
.tc-ufs div{border-radius:14px;padding:18px;background:#06253D;color:#fff;text-align:center}
.tc-ufs b{display:block;font-size:1.9rem;letter-spacing:.04em;color:#C9A961}
.tc-ufs span{font-size:.95rem}
.tc-bloco{margin-top:56px}
.tc-nota{color:#5b6673;font-size:.95rem;margin:0 0 18px}
.tc-ir{margin:22px 0 0}
@media(max-width:820px){.tc-etapas,.tc-ufs{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.tc-perfis,.tc-etapas{grid-template-columns:1fr}.tc-wrap h2{font-size:1.4rem}}
</style>
<section class="section light">
  <div class="wrap tc-wrap">
    <h2>Pessoas e parcerias</h2>
    <p>Os trabalhos de campo e de escritório da Mestre Engenharia contam com engenheiros, arquitetos, técnicos e empresas especializadas credenciados em cada região. A área de pessoas e parcerias cuida do cadastro, da análise e do credenciamento, e convoca os parceiros por tipo de serviço e por região.</p>
    <div class="tc-perfis">
      <div><b>Parceiro técnico</b>Profissional autônomo ou empresa que presta serviço por demanda.</div>
      <div><b>Banco de talentos</b>Quem quer trabalhar na equipe, em emprego ou estágio, e deixa o currículo.</div>
    </div>
    <p class="tc-ir"><a class="btn btn-gold" href="#cadastro">Cadastrar o meu perfil</a></p>

    <div class="tc-bloco">
      <h2>Como funciona</h2>
      <ol class="tc-etapas">
        <li><b>Cadastro</b>Seus dados, as atividades que executa e onde atende.</li>
        <li><b>Análise</b>Formação, registro profissional e documentos.</li>
        <li><b>Credenciamento</b>Conversa técnica e alinhamento do padrão de entrega.</li>
        <li><b>Convocação</b>Por tipo de serviço e por região.</li>
      </ol>
    </div>

    <div class="tc-bloco">
      <h2>Onde a rede está crescendo</h2>
      <p>A sede fica em Itajaí e a unidade em Florianópolis. A rede de parceiros está em expansão em quatro estados:</p>
      <div class="tc-ufs">
        <div><b>RS</b><span>Rio Grande do Sul</span></div>
        <div><b>SC</b><span>Santa Catarina</span></div>
        <div><b>PR</b><span>Paraná</span></div>
        <div><b>SP</b><span>São Paulo</span></div>
      </div>
    </div>

    <div class="tc-bloco" id="cadastro">
      <h2>Cadastre o seu perfil</h2>
      <p class="tc-nota">Não pedimos CPF, RG, data de nascimento nem pretensão salarial. Os documentos que você enviar são vistos só pela gestão. O cadastro fica guardado por 5 anos, e você pode pedir a exclusão antes disso. Saiba mais na <a href="/politica-de-privacidade/" style="text-decoration:underline">Política de Privacidade</a>.</p>
      <div id="cadastro-rede" data-site="mestre" data-cabecalho="nao" data-url="${URL_CADASTRO}" data-contato="${CONTATO}" data-controlador="${CONTROLADOR}"></div>
    </div>
  </div>
</section>
<script src="/assets/cadastro-rede.js" defer></script>
`
};
