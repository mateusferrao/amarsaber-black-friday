// Pesquisa 2027 · quiz dos donos de clínica (/pesquisa-clinica/). Só as perguntas, os textos e o diagnóstico:
// o motor (telas, envio a cada resposta, rastreamento) é assets/js/pesquisa.js.
// Perguntas, regras de decisão e links: PESQUISA-2027.md. Colunas da planilha: aba "Donos".
// ids das perguntas (c_*) = chaves que o n8n aceita e que viram colunas da planilha. Não renomear sem mudar o n8n.
(function () {
  'use strict';

  function o(id, texto, extra) { return Object.assign({ id: id, texto: texto }, extra || {}); }
  function um(A, q) { return A[q] && A[q].ids ? A[q].ids[0] : ''; }
  function ids(A, q) { return A[q] && A[q].ids ? A[q].ids : []; }
  function vaiAbrir(A) { return um(A, 'c_dono') === 'vou_abrir'; }
  function soDono(A) { return vaiAbrir(A); }    // pular: perguntas só de quem já tem clínica
  function soAbrir(A) { return !vaiAbrir(A); }  // pular: perguntas só do ramo "vou abrir"

  var DORES = [
    o('caixa', 'Caixa e lucro'),
    o('preco', 'Preço dos serviços'),
    o('equipe', 'Equipe (contratar, treinar, manter)'),
    o('delegar', 'Delegar e sair do operacional'),
    o('clientes', 'Captar e fidelizar clientes'),
    o('processos', 'Processos e atendimento'),
    o('outro', 'Outro', { fixa: true, abre: 'Qual?' })
  ];
  var DOR_FRASE = {
    caixa: 'caixa e lucro', preco: 'o preço dos serviços', equipe: 'a equipe', delegar: 'sair do operacional',
    clientes: 'captar e fidelizar clientes', processos: 'processos e atendimento'
  };
  // Faixas sem sobreposição: quem pagou R$ 7 mil (a mentoria de 6 meses) cai só em "7 a menos de 20"
  var FAIXAS = [
    o('ate_2k', 'Menos de R$ 2 mil'), o('2_7k', 'De R$ 2 mil a menos de R$ 7 mil'), o('7_20k', 'De R$ 7 mil a menos de R$ 20 mil'), o('mais_20k', 'R$ 20 mil ou mais')
  ];

  var QUESTIONS = [
    { id: 'c_dono', tipo: 'escolha', texto: 'Você é dono(a) ou sócio(a) de clínica, consultório ou hospital veterinário?', opcoes: [
      o('sim', 'Sim'),
      o('vou_abrir', 'Ainda não, mas vou abrir'),
      o('nao', 'Não', { vai: 'vet' })
    ] },

    // ---------- Ramo "vou abrir" (substitui as perguntas de quem já tem clínica) ----------
    { id: 'c_abrir_quando', tipo: 'escolha', pular: soAbrir, texto: 'Quando você pretende abrir?', opcoes: [
      o('ate_1', 'Em até 1 ano'), o('1_2', 'Em 1 a 2 anos'), o('sem_data', 'Ainda sem data')
    ] },
    { id: 'c_abrir_tem', tipo: 'multipla', pular: soAbrir, texto: 'Para abrir, você já tem:', dica: 'Pode marcar mais de uma.', opcoes: [
      o('ponto', 'Ponto / local'), o('socio', 'Sócio(a)'), o('capital', 'Capital para investir'), o('plano', 'Plano de negócio'),
      o('nenhum', 'Nenhum ainda', { fixa: true, exclusiva: true })
    ] },
    // Gate (nome + WhatsApp) entra aqui: depois da 3ª resposta
    { id: 'c_abrir_duvida', tipo: 'escolha', pular: soAbrir, embaralhar: true, texto: 'Qual é a sua maior dúvida para abrir?', opcoes: [
      o('quanto', 'Quanto preciso investir'),
      o('onde', 'Onde abrir / escolher o ponto'),
      o('estrutura', 'Que estrutura e equipamentos montar'),
      o('legal', 'Parte legal, CRMV e alvarás'),
      o('preco', 'Como precificar'),
      o('clientes', 'Como conseguir os primeiros clientes'),
      o('equipe', 'Como montar a equipe'),
      o('outro', 'Outro', { fixa: true, abre: 'Qual?' })
    ] },

    // ---------- Quem já tem clínica ----------
    { id: 'c_tipo', tipo: 'escolha', pular: soDono, texto: 'Qual é o tipo do seu negócio?', opcoes: [
      o('consultorio', 'Consultório'),
      o('clinica', 'Clínica'),
      o('hospital', 'Hospital 24h'),
      o('petshop', 'Clínica com petshop / banho e tosa'),
      o('domiciliar', 'Domiciliar estruturado')
    ] },
    { id: 'c_tempo', tipo: 'escolha', pular: soDono, texto: 'Há quanto tempo ele existe?', opcoes: [
      o('menos_1', 'Menos de 1 ano'), o('1_3', 'De 1 a 3 anos'), o('3_5', 'De 3 a 5 anos'), o('5_10', 'De 5 a 10 anos'), o('mais_10', 'Mais de 10 anos')
    ] },
    // Gate entra aqui para quem já tem clínica
    { id: 'c_equipe', tipo: 'escolha', pular: soDono, texto: 'Contando com você, quantas pessoas trabalham na clínica?', opcoes: [
      o('1', 'Só eu'), o('2_3', '2 a 3'), o('4_6', '4 a 6'), o('7_10', '7 a 10'), o('11_20', '11 a 20'), o('mais_20', 'Mais de 20')
    ] },
    { id: 'c_atende', tipo: 'escolha', pular: soDono, texto: 'Você ainda atende?', opcoes: [
      o('nao', 'Não, só faço a gestão'), o('ate_10', 'Sim, até 10 horas por semana'), o('10_30', 'Sim, de 10 a 30 horas por semana'), o('mais_30', 'Sim, mais de 30 horas por semana')
    ] },
    { id: 'c_sabe', tipo: 'multipla', pular: soDono, embaralhar: true, texto: 'Hoje, você sabe:', dica: 'Marque tudo o que você sabe de cabeça ou tem anotado.', opcoes: [
      o('lucro', 'O lucro do mês passado'),
      o('equilibrio', 'O seu ponto de equilíbrio'),
      o('margem', 'A margem de cada serviço'),
      o('prolabore', 'Quanto é o seu pró-labore (tem um valor definido)'),
      o('conta', 'A conta da clínica é separada da sua'),
      o('nenhum', 'Nenhum desses', { fixa: true, exclusiva: true })
    ] },
    { id: 'c_clientes', tipo: 'escolha', pular: soDono, texto: 'Você sabe quantos clientes voltaram nos últimos 3 meses?', opcoes: [
      o('sei', 'Sei o número'), o('ideia', 'Tenho uma ideia'), o('nao_sei', 'Não sei')
    ] },
    { id: 'c_controle', tipo: 'escolha', pular: soDono, texto: 'Onde você controla o financeiro?', opcoes: [
      o('sistema', 'Sistema veterinário', { abre: 'Qual sistema?', abreId: 'c_sistema' }),
      o('planilha', 'Planilha'),
      o('caderno', 'Caderno'),
      o('contador', 'Só o contador'),
      o('nao', 'Não controlo')
    ] },
    { id: 'c_dor1', tipo: 'escolha', pular: soDono, embaralhar: true, texto: 'Se fosse resolvido, o que mais mudaria a sua clínica em 2027?', opcoes: DORES },
    { id: 'c_dor2', tipo: 'escolha', pular: soDono, embaralhar: true, texto: 'E em segundo lugar?', semDe: 'c_dor1', opcoes: DORES },

    // ---------- Todos ----------
    { id: 'c_investiu', tipo: 'multipla', embaralhar: true, texto: 'Em gestão, você já investiu em:', dica: 'Pode marcar mais de uma.', opcoes: [
      o('curso', 'Curso online'), o('consultoria', 'Consultoria'), o('mentoria', 'Mentoria'), o('pos', 'Pós / MBA'), o('evento', 'Evento'),
      o('nunca', 'Nunca investi', { fixa: true, exclusiva: true })
    ] },
    // Comportamento passado: sinal mais forte que intenção para as mentorias de R$ 7 mil e R$ 20 mil
    { id: 'c_maior_valor', tipo: 'escolha', texto: 'Qual foi o maior valor que você já pagou numa única formação, consultoria ou mentoria de gestão?', opcoes: [
      o('nunca', 'Nunca paguei')
    ].concat(FAIXAS) },
    { id: 'c_investiria', tipo: 'escolha',
      texto: function (A) {
        if (vaiAbrir(A)) return 'Para abrir e estruturar a sua clínica nos próximos 12 meses, quanto você investiria em formação ou acompanhamento?';
        var d = DOR_FRASE[um(A, 'c_dor1')];
        return d ? 'Para resolver ' + d + ' nos próximos 12 meses, quanto você investiria em formação ou acompanhamento?'
          : 'Para resolver o que mais trava a sua clínica nos próximos 12 meses, quanto você investiria em formação ou acompanhamento?';
      },
      opcoes: [o('nao', 'Não investiria')].concat(FAIXAS) },
    { id: 'c_formato', tipo: 'escolha', embaralhar: true, texto: 'Qual formato você prefere?', opcoes: [
      o('curso', 'Curso gravado'),
      o('workshop', 'Workshop ao vivo de 1 dia'),
      o('mentoria', 'Mentoria em grupo'),
      o('mastermind', 'Grupo de donos (mastermind) com encontros mensais'),
      o('consultoria', 'Consultoria individual'),
      o('imersao', 'Imersão presencial'),
      o('ferramenta', 'Ferramenta, planilha ou software')
    ] },
    { id: 'c_decide', tipo: 'escolha', texto: 'Quem decide um investimento desses?', opcoes: [
      o('eu', 'Eu sozinho(a)'), o('socios', 'Com sócio(s)'), o('conjuge', 'Com cônjuge'), o('outro', 'Outro', { fixa: true, abre: 'Quem?' })
    ] },
    { id: 'c_negocio', tipo: 'composta', sensivel: true, pular: soDono, texto: 'Para fechar o perfil da clínica', partes: [
      { id: 'c_faturamento', tipo: 'escolha', texto: 'Faturamento mensal médio', opcoes: [
        o('ate_15', 'Menos de R$ 15 mil'), o('15_30', 'De R$ 15 mil a menos de R$ 30 mil'), o('30_60', 'De R$ 30 mil a menos de R$ 60 mil'),
        o('60_100', 'De R$ 60 mil a menos de R$ 100 mil'), o('100_200', 'De R$ 100 mil a menos de R$ 200 mil'), o('200_500', 'De R$ 200 mil a menos de R$ 500 mil'),
        o('mais_500', 'R$ 500 mil ou mais'), o('nao_sei', 'Não sei'), o('prefiro_nao', 'Prefiro não dizer')
      ] },
      { id: 'c_cidade', tipo: 'textoCurto', texto: 'Cidade / UF da clínica', placeholder: 'Ex.: Belo Horizonte / MG' }
    ] },
    { id: 'c_sono', tipo: 'texto', opcional: true,
      texto: function (A) { return vaiAbrir(A) ? 'Qual decisão sobre abrir a clínica mais te tira o sono hoje?' : 'Qual decisão da clínica mais te tira o sono hoje?'; },
      aviso: 'Não cite nomes de clientes, pacientes ou funcionários.' },
    { id: 'c_contato', tipo: 'escolha',
      texto: function (A) { return vaiAbrir(A) ? 'Quer conversar com a equipe da Amar Saber sobre como abrir e estruturar a sua clínica?' : 'Quer conversar com a equipe da Amar Saber sobre a mentoria para donos de clínica?'; },
      opcoes: [
      o('sim', 'Sim, podem me chamar no WhatsApp'), o('agora_nao', 'Agora não')
    ] }
  ];

  // ---------- Diagnóstico: 3 frentes, de 0 a 100, só com as respostas (faturamento não entra) ----------
  function pontos(A) {
    var sabe = ids(A, 'c_sabe').filter(function (i) { return i !== 'nenhum'; }).length; // 0 a 5
    var controle = { sistema: 100, planilha: 70, caderno: 30, contador: 20, nao: 0 }[um(A, 'c_controle')];
    var dinheiro = Math.round((sabe / 5) * 100 * 0.6 + (controle == null ? 0 : controle) * 0.4);
    var atende = { nao: 100, ate_10: 75, '10_30': 40, mais_30: 15 }[um(A, 'c_atende')];
    if (atende == null) atende = 50;
    var pequena = ['1', '2_3'].indexOf(um(A, 'c_equipe')) !== -1;
    var equipe = pequena ? Math.max(atende, 50) : atende; // em clínica pequena, o dono atender é esperado
    var clientes = { sei: 100, ideia: 60, nao_sei: 20 }[um(A, 'c_clientes')];
    return { dinheiro: dinheiro, equipe: equipe, clientes: clientes == null ? 0 : clientes, pequena: pequena };
  }
  var FRENTES = {
    dinheiro: { nome: 'Dinheiro', texto: 'Sem número claro de lucro, margem e ponto de equilíbrio, toda decisão (contratar, dar desconto, investir em equipamento) vira aposta. A planilha abaixo é o primeiro passo: lançar tudo por 1 mês já mostra para onde o dinheiro vai.' },
    equipe: { nome: 'Equipe e tempo', texto: 'Boa parte das horas da clínica ainda depende de você atendendo. Enquanto for assim, o faturamento tem teto na sua agenda. O caminho é padronizar o atendimento para a equipe resolver sem você.' },
    clientes: { nome: 'Clientes', texto: 'Você não acompanha quantos clientes voltam. Cliente que volta custa muito menos do que cliente novo, e é o primeiro número que mostra se o atendimento está segurando a clientela.' }
  };

  function diagnostico(A) {
    if (vaiAbrir(A)) {
      var tem = ids(A, 'c_abrir_tem').filter(function (i) { return i !== 'nenhum'; }).length; // 0 a 4
      var prazo = { ate_1: 'em até 1 ano', '1_2': 'em 1 a 2 anos', sem_data: 'ainda sem data' }[um(A, 'c_abrir_quando')] || '';
      var nota = Math.round(tem / 4 * 100);
      return {
        eyebrow: 'Sua prontidão para abrir',
        titulo: 'Prontidão: ' + nota + ' de 100',
        paragrafos: [
          'Você quer abrir ' + prazo + ' e já tem ' + tem + ' de 4 peças (ponto, sócio, capital e plano de negócio).',
          'Antes do ponto e do equipamento, vale fechar a conta: quanto a clínica precisa faturar por mês para se pagar. A planilha abaixo já tem as categorias de uma clínica veterinária; dá para simular o primeiro ano.'
        ],
        barras: null,
        resumo: 'Vou abrir · prontidão ' + nota,
        frente: 'abrir'
      };
    }
    var p = pontos(A);
    // Frente mais fraca. Em clínica de até 3 pessoas, "equipe" não disputa (o dono atender é esperado).
    // Dinheiro vence quando fica a até 10 pontos da mais fraca: é a base das outras duas e o tema da planilha.
    var disputa = p.pequena ? ['dinheiro', 'clientes'] : ['dinheiro', 'equipe', 'clientes'];
    var menor = Math.min.apply(null, disputa.map(function (k) { return p[k]; }));
    var fraca = p.dinheiro - menor <= 10 ? 'dinheiro' : disputa.filter(function (k) { return p[k] === menor; })[0];
    return {
      eyebrow: 'Seu diagnóstico',
      titulo: 'Frente mais fraca: ' + FRENTES[fraca].nome,
      paragrafos: [FRENTES[fraca].texto],
      barras: [
        { nome: 'Dinheiro', valor: p.dinheiro },
        { nome: 'Equipe e tempo', valor: p.equipe },
        { nome: 'Clientes', valor: p.clientes }
      ],
      resumo: 'Dinheiro ' + p.dinheiro + ' · Equipe ' + p.equipe + ' · Clientes ' + p.clientes,
      frente: fraca
    };
  }

  window.PQ_CONFIG = {
    publico: 'clinica',
    outro: { publico: 'vet', url: '/pesquisa-vet/' },
    // Quem chega redirecionado do quiz vet disse que é dono(a)
    preResposta: { c_dono: 'sim' },
    gateApos: 3,
    isca: 'planilha',
    iscaNome: 'planilha',
    eventoMeta: 'PesquisaClinica',
    perguntasMeta: { dor: 'c_dor1' },
    questions: QUESTIONS,
    diagnostico: diagnostico
  };
})();
