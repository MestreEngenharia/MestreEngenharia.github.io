// Guias de INSS de obra (15/11/2026). Texto próprio, escrito a partir da IN RFB 2.021/2021, da IN RFB 2.061/2021,
// do Manual do Sero v3.0 e do CTN. Tom sóbrio, sem travessão, sem promessa de resultado.
// O VAU do exemplo é ilustrativo e está identificado como tal no texto.
module.exports = [
  {
    slug: "inss-de-obra-como-calcular-e-reduzir",
    title: "INSS de obra: como calcular, quanto se paga e como reduzir dentro da lei (guia 2027)",
    seoTitle: "INSS de Obra 2027: Como Calcular e Como Reduzir",
    desc: "Como a Receita calcula o INSS de obra no SERO: área, VAU, mão de obra presumida e 36,8%. Veja o que reduz: fator social, decadência e fator de ajuste.",
    resumo: "O INSS de obra é calculado no SERO por aferição indireta: a Receita aplica o custo de referência (VAU) sobre a área da construção, presume a mão de obra (20% do custo na alvenaria) e cobra, em regra, 36,8% sobre essa remuneração. Fator social, decadência, créditos e fator de ajuste reduzem o valor, que pode chegar a zero.",
    crumb: "INSS de obra: como calcular",
    lead: "Quem constrói precisa acertar o INSS da obra com a Receita Federal para conseguir a certidão que o cartório exige na averbação. O valor não vem da folha de pagamento: na maioria das obras ele é presumido a partir da área construída. Este guia mostra a conta, um exemplo, o que a norma permite reduzir e o caminho até a CND.",
    updated: "15 de novembro de 2026",
    modified: "2026-11-15",
    published: "2026-11-15",
    services: ["inss", "regularizacao", "incorporacao"],
    wa: "ajuda com o INSS da minha obra (cálculo, redução e CND)",
    keywords: "inss de obra, como calcular inss de obra, inss de obra pessoa física, inss de obra 2027, cálculo do inss de obra, fator de ajuste inss de obra, fator social, decadência inss de obra, inss de obra antiga, VAU, RMT, SERO, CNO, CND de obra, ARO, regularização de obra na Receita Federal",
    body: `
<h2>O que é o INSS de obra e quem precisa pagar?</h2>
<p>INSS de obra é o nome popular das contribuições previdenciárias que incidem sobre a mão de obra usada em uma construção (Lei nº 8.212/1991). Quem responde por elas é o responsável pela obra: a pessoa física que construiu a própria casa, a construtora na empreitada total ou o incorporador. A apuração é feita no SERO, o Serviço Eletrônico para Aferição de Obras da Receita Federal, regulado pela IN RFB nº 2.021/2021.</p>
<p>Sem essa apuração não sai a certidão (CND ou CPEND) que o cartório exige para averbar a construção na matrícula. E sem a averbação o imóvel não pode ser financiado, e a venda, o inventário e a partilha ficam travados.</p>

<h2>Como a Receita calcula o INSS de obra?</h2>
<p>Quando a obra não tem contabilidade regular, caso de quase toda obra de pessoa física, a Receita usa a aferição indireta: em vez de olhar a folha de pagamento, ela presume quanto de mão de obra a construção consumiu. A conta segue esta ordem (IN RFB 2.021/2021, arts. 25 e 26):</p>
<ol>
  <li><strong>Área para cálculo.</strong> Parte da área do projeto informada no CNO. As áreas principais recebem um percentual de equivalência conforme a destinação: 89% na casa de até 1.000 m², 90% no residencial multifamiliar de até 1.000 m², 86% em salas e lojas de até 3.000 m² e 95% no galpão industrial. Áreas complementares, como piscina, quadra e garagem térrea fora da projeção do prédio, contam 50% se cobertas e 25% se descobertas.</li>
  <li><strong>Custo da obra.</strong> A área para cálculo é multiplicada pelo VAU (Valor Atualizado Unitário), um custo por metro quadrado derivado do CUB da capital do estado e atualizado todo mês. Vale o VAU do mês em que a aferição é feita, e não o da época da construção.</li>
  <li><strong>Mão de obra presumida.</strong> Sobre o custo aplica-se o percentual do tipo de construção: 20% na alvenaria e 15% na madeira ou mista.</li>
  <li><strong>Reduções.</strong> Entram a categoria (na reforma considera-se 35% da remuneração; na demolição, 10%), o fator social da pessoa física e o uso de pré-moldados. O resultado é a RMT, a Remuneração da Mão de Obra Total.</li>
  <li><strong>Decadência.</strong> A RMT é multiplicada pelo percentual do período que ainda não caducou.</li>
  <li><strong>Créditos.</strong> Descontam-se as remunerações já declaradas para a obra (eSocial, GFIP e GPS) e o abatimento por concreto usinado.</li>
  <li><strong>Alíquotas.</strong> Sobre o saldo incidem, em regra, 36,8%: 20% de contribuição patronal, 8% dos segurados, 5,8% de outras entidades e 3% de GILRAT. Simples Nacional e desoneração da folha mudam essa composição.</li>
</ol>
<p>O fator social vale só para pessoa física e reduz a remuneração conforme a área total da obra (art. 26):</p>
<div class="tw"><table>
  <thead><tr><th>Área total da obra</th><th>Remuneração considerada</th></tr></thead>
  <tbody>
    <tr><td>Até 100 m²</td><td>20%</td></tr>
    <tr><td>De 100 a 200 m²</td><td>40%</td></tr>
    <tr><td>De 200 a 300 m²</td><td>55%</td></tr>
    <tr><td>De 300 a 400 m²</td><td>70%</td></tr>
    <tr><td>Acima de 400 m²</td><td>90%</td></tr>
  </tbody>
</table></div>

<h2>Quanto paga uma casa de 150 m²? Um exemplo</h2>
<p>Casa nova de alvenaria, residencial unifamiliar, de pessoa física, com 150 m², sem decadência e sem nenhum recolhimento anterior. O VAU abaixo é <strong>ilustrativo</strong>, só para mostrar a conta: o valor real é o que consta no SERO no mês da aferição.</p>
<div class="tw"><table>
  <thead><tr><th>Etapa</th><th>Conta</th><th>Resultado</th></tr></thead>
  <tbody>
    <tr><td>Área para cálculo</td><td>150 m² × 89%</td><td>133,5 m²</td></tr>
    <tr><td>Custo da obra</td><td>133,5 m² × R$ 2.500,00 (VAU de exemplo)</td><td>R$ 333.750,00</td></tr>
    <tr><td>Mão de obra presumida</td><td>20% (alvenaria)</td><td>R$ 66.750,00</td></tr>
    <tr><td>Fator social</td><td>40% (de 100 a 200 m²)</td><td>R$ 26.700,00</td></tr>
    <tr><td>INSS apurado</td><td>36,8%</td><td>R$ 9.825,60</td></tr>
  </tbody>
</table></div>
<p>Esse é o valor sem nenhuma redução além do fator social. A mesma casa pode pagar menos, ou nada, conforme os itens a seguir. É por isso que duas obras parecidas recebem contas muito diferentes.</p>

<h2>O que reduz o INSS de obra dentro da lei?</h2>
<ul>
  <li><strong>Fator social</strong> (pessoa física): a faixa é definida pela área total da categoria, somando áreas principais e complementares.</li>
  <li><strong>Categoria da obra:</strong> a reforma considera 35% da remuneração e a demolição, 10%.</li>
  <li><strong>Tipo de construção:</strong> madeira ou mista usa 15% em vez de 20%, com prova por nota fiscal.</li>
  <li><strong>Pré-moldados e pré-fabricados:</strong> a remuneração cai para 30% quando as notas fiscais de compra e montagem, informadas no SERO, somam pelo menos 40% do custo da área, em obra de alvenaria.</li>
  <li><strong>Concreto usinado, argamassa usinada e massa asfáltica:</strong> geram abatimento calculado com o percentual do Anexo I da norma, que varia por estado e por destinação. Exige nota fiscal.</li>
  <li><strong>Créditos:</strong> remunerações declaradas no eSocial com DCTFWeb, GFIP e GPS vinculadas à obra, e a contribuição patronal sobre autônomos e MEI contratados. Só valem os do período da obra e vinculados ao CNO.</li>
  <li><strong>Decadência:</strong> o período anterior a 5 anos sai da conta.</li>
  <li><strong>Fator de ajuste:</strong> pode zerar a aferição da pessoa física que declarou a mão de obra durante a obra.</li>
</ul>

<h2>O que é o fator de ajuste e quando a aferição fecha em zero?</h2>
<p>É a regra do art. 33 da IN RFB 2.021/2021 para obra predial de pessoa física. Se as remunerações declaradas e recolhidas no período não decadente alcançarem 50% da RMT, em obras de até 350 m², ou 70%, em obras maiores, e a DCTFWeb tiver sido entregue sem interrupção durante toda a execução, a DCTFWeb Aferição de Obras é transmitida sem débito.</p>
<p>Na prática, quem contrata e declara a mão de obra mês a mês, pelo eSocial, paga a contribuição sobre a folha declarada, e não a presunção cheia. Meses de paralisação registrados no CNO não entram na verificação. Se uma das condições falha, os valores declarados viram apenas crédito e o saldo é cobrado. Por isso a hora mais barata de cuidar do INSS é antes de a obra começar.</p>

<h2>Obra antiga paga INSS? Como funciona a decadência</h2>
<p>O direito de a Receita cobrar se extingue em 5 anos, contados do primeiro dia do ano seguinte àquele em que o lançamento poderia ter sido feito (CTN, art. 173, I). Para a obra, isso significa:</p>
<ul>
  <li><strong>Obra totalmente decadente:</strong> início e fim dentro do período caduco. A aferição sai zerada, mas continua obrigatória, porque sem ela não há certidão.</li>
  <li><strong>Obra parcialmente decadente:</strong> a contribuição incide só sobre a parte não decadente, na proporção dos meses (art. 29). Fração de mês conta como mês inteiro.</li>
</ul>
<p>O ônus da prova é de quem declara. Para o início da obra vale o documento mais antigo ligado a ela, como alvará, nota de material entregue no endereço, ligação de energia ou de água e recibo de pagamento a trabalhador. Para o término, a norma (art. 42) aceita <strong>um</strong> documento forte, como habite-se, IPTU em que conste a área construída, certidão da prefeitura, escritura com a área ou contrato de locação com firma reconhecida à época. Na falta deles, exige <strong>pelo menos três</strong> indícios, entre eles faturas de energia ou de telefone, declaração de imposto de renda da época com o imóvel descrito, vistoria do corpo de bombeiros e <strong>planta aerofotogramétrica do período, com laudo técnico e ART</strong>, que é a peça que a Mestre Engenharia produz.</p>

<h2>Quando não há INSS a pagar?</h2>
<ul>
  <li><strong>Casa popular de pessoa física</strong> (art. 34): residencial unifamiliar de até 70 m², do tipo econômico ou popular, para uso próprio, de quem não tem outro imóvel e não usou mão de obra remunerada. Dispensa também a CND na averbação, mediante declaração ao cartório (art. 43).</li>
  <li><strong>Mutirão e trabalho voluntário</strong> em obra de entidade sem fins lucrativos, nas condições do art. 34.</li>
  <li><strong>Obra totalmente decadente</strong>, com a prova do início e do término.</li>
  <li><strong>Fator de ajuste</strong> atendido, na obra de pessoa física.</li>
</ul>
<p>Mesmo nesses casos as informações são prestadas no SERO. E, se uma condição não for cumprida, a contribuição volta a ser devida por inteiro.</p>

<h2>Como regularizar a obra e tirar a CND: passo a passo</h2>
<ol>
  <li><strong>Procuração eletrônica</strong> no e-CAC, para o profissional acessar os sistemas da obra sem a sua senha.</li>
  <li><strong>CNO:</strong> inscrição da obra em até 30 dias do início (IN RFB 2.061/2021, art. 18) ou correção do cadastro que já existe. Área e datas erradas aqui viram imposto errado.</li>
  <li><strong>Declarações do período:</strong> eSocial e DCTFWeb da mão de obra, quando o caso permite o fator de ajuste.</li>
  <li><strong>Análise antes do cálculo:</strong> decadência, créditos e enquadramento.</li>
  <li><strong>Aferição no SERO</strong> e transmissão da DCTFWeb Aferição de Obras, enviada até o último dia útil do mês da aferição, mesmo zerada. A transmissão é confissão de dívida.</li>
  <li><strong>Pagamento:</strong> DARF com vencimento no dia 20 do mês seguinte, ou parcelamento em até 60 vezes.</li>
  <li><strong>Certidão:</strong> CND, ou CPEND quando há parcelamento, emitida pela internet e válida por 180 dias. Com ela o cartório averba a construção.</li>
</ol>
<p>Os detalhes de cada etapa estão nos guias <a href="/guias/afericao-de-obra-sero/">Aferição de obra no SERO</a>, <a href="/guias/valor-da-cnd-de-obra-2026/">Valor da CND de obra em 2027</a> e <a href="/guias/habite-se-obra-pronta/">Habite-se para obra pronta</a>.</p>

<h2>Recebi um Aviso de Regularização de Obra (ARO). E agora?</h2>
<p>Desde julho de 2019 as prefeituras enviam à Receita, pelo SisobraPref, os alvarás e os habite-se que emitem. A Receita cruza esses dados com o CNO e manda o ARO pela caixa postal do e-CAC, com os dados da obra e um prazo. Antes de abrir o SERO e transmitir qualquer coisa, vale conferir três pontos: se parte do período já caducou, se existem recolhimentos que podem virar crédito e se a área e a categoria informadas estão certas. Depois de transmitida, a declaração só muda por retificação, que tem restrições.</p>

<h2>Quais erros encarecem a conta?</h2>
<ul>
  <li>Informar piscina, quadra ou garagem descoberta como área principal. A área complementar descoberta conta 25%.</li>
  <li>Aferir sem verificar se parte do período já está decadente.</li>
  <li>Recolher o INSS dos trabalhadores sem vincular ao CNO da obra. O valor não entra como crédito.</li>
  <li>Interromper a entrega da DCTFWeb durante a obra. Perde-se o fator de ajuste.</li>
  <li>Usar notas de pré-moldados que não atingem 40% do custo, ou de itens que a norma não aceita, como lajes e fundações.</li>
  <li>Esperar o aviso da Receita. Na cobrança de ofício entra multa, que parte de 75% das contribuições (Lei nº 9.430/1996, art. 44).</li>
</ul>

<h2>Como a Mestre Engenharia atua</h2>
<p>Conduzimos a regularização de ponta a ponta, por procuração eletrônica: CNO, análise de decadência e de créditos, aferição no SERO, DCTFWeb e certidão. Quando o caso depende de prova técnica, produzimos a peça com ART: planta aerofotogramétrica para a decadência, laudo de avaliação para obra inacabada e levantamento da área construída. Veja o serviço completo em <a href="/inss-de-obra-cnd/">INSS de Obra e CND</a>.</p>
<p><small>Fontes: IN RFB nº 2.021/2021 (arts. 25, 26, 29, 31 a 34 e 42 a 45); IN RFB nº 2.061/2021 (art. 18); Manual do Sero v3.0; Código Tributário Nacional, art. 173; Lei nº 8.212/1991; Lei nº 9.430/1996, art. 44. O exemplo usa VAU ilustrativo.</small></p>`,
    faq: [
      { q: "Quanto é o INSS de obra por metro quadrado?", a: "Não existe um valor fixo por metro quadrado. A conta depende do VAU do mês e do estado, da destinação e do tipo de construção, da categoria e, na pessoa física, do fator social. O exemplo deste guia mostra a conta de uma casa de 150 m² com VAU ilustrativo." },
      { q: "Pessoa física paga INSS de obra?", a: "Sim. Quem constrói a própria casa é o responsável pela obra perante a Receita e precisa da aferição para ter a certidão. A pessoa física conta com o fator social, que reduz a remuneração conforme a área, e com o fator de ajuste, que pode zerar a aferição de quem declarou a mão de obra durante a obra." },
      { q: "Construí com pedreiro autônomo. Preciso recolher INSS?", a: "Sim. A remuneração paga a autônomos e a MEI na obra deve ser declarada, e a contribuição patronal de 20% sobre essa remuneração entra como crédito na aferição (IN RFB 2.021/2021, art. 31). Sem declaração, vale a mão de obra presumida pela área." },
      { q: "O INSS de obra prescreve?", a: "O que ocorre é a decadência: a Receita tem 5 anos para constituir o crédito, contados do primeiro dia do ano seguinte (CTN, art. 173). Obra concluída em período decadente, com prova aceita, tem a aferição zerada. A aferição e a certidão continuam necessárias para averbar." },
      { q: "Posso parcelar o INSS de obra?", a: "Sim. O débito da aferição pode ser parcelado em até 60 vezes, com as parcelas corrigidas pela Selic. Nesse caso a Receita emite a CPEND, certidão positiva com efeitos de negativa, que o cartório aceita para a averbação." },
      { q: "Reforma paga INSS de obra?", a: "Paga, mas com base menor: na reforma a remuneração considerada é de 35% da calculada para obra nova (IN RFB 2.021/2021, art. 26). A demolição considera 10%." },
      { q: "Qual o prazo para inscrever a obra no CNO?", a: "A inscrição deve ser feita em até 30 dias contados do início da obra (IN RFB 2.061/2021, art. 18). O atraso sujeita o responsável a multa, e dados errados de área e de datas distorcem o cálculo do INSS." },
      { q: "Qual a validade da CND de obra?", a: "A certidão vale 180 dias e traz a categoria, a destinação e a área aferida. O ideal é levar ao cartório logo depois da emissão." }
    ]
  }
];
