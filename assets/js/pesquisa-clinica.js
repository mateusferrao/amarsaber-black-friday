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
    o('equipe', 'Equipe e sair do operacional'),
    o('clientes', 'Captar e fidelizar clientes'),
    o('processos', 'Processos e atendimento'),
    o('outro', 'Outro', { fixa: true, abre: 'Qual?' })
  ];
  var DOR_FRASE = {
    caixa: 'caixa e lucro', preco: 'o preço dos serviços', equipe: 'a equipe e sair do operacional',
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
      o('estrutura', 'Ponto, estrutura e equipamentos'),
      o('legal', 'Parte legal, CRMV e alvarás'),
      o('preco', 'Como precificar'),
      o('clientes', 'Como conseguir os primeiros clientes'),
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
      o('1', 'Só eu'), o('2_3', '2 a 3'), o('4_6', '4 a 6'), o('7_15', '7 a 15'), o('mais_15', 'Mais de 15')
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
      o('clientes', 'Quantos clientes voltaram nos últimos 3 meses'),
      o('nenhum', 'Nenhum desses', { fixa: true, exclusiva: true })
    ] },
    // "Clientes que voltaram" virou opção do c_sabe (16/12): uma tela a menos
    { id: 'c_controle', tipo: 'escolha', pular: soDono, texto: 'Onde você controla o financeiro?', opcoes: [
      o('sistema', 'Sistema veterinário', { abre: 'Qual sistema?', abreId: 'c_sistema' }),
      o('planilha', 'Planilha'),
      o('caderno', 'Caderno'),
      o('contador', 'Só o contador'),
      o('nao', 'Não controlo')
    ] },
    { id: 'c_dor1', tipo: 'escolha', pular: soDono, embaralhar: true, texto: 'Se fosse resolvido, o que mais mudaria a sua clínica em 2027?', opcoes: DORES },
    { id: 'c_dor2', tipo: 'escolha', pular: soDono, embaralhar: true, texto: 'E em segundo lugar?', semDe: 'c_dor1', opcoes: DORES },
    // Urgência: com o c_contato, é o que o comercial usa para priorizar (o ramo "vou abrir" já tem c_abrir_quando)
    { id: 'c_quando', tipo: 'escolha', pular: soDono,
      texto: function (A) { var d = DOR_FRASE[um(A, 'c_dor1')]; return d ? 'Quando você quer resolver ' + d + '?' : 'Quando você quer resolver o que mais trava a sua clínica?'; },
      opcoes: [o('agora', 'Agora, ainda este mês'), o('3_meses', 'Nos próximos 3 meses'), o('este_ano', 'Ainda em 2027'), o('sem_pressa', 'Sem pressa')] },
    // Crenças do dono (base do mecanismo da mentoria) e o "culpado". Frases indiretas, sem resposta certa.
    { id: 'c_crencas', tipo: 'multipla', embaralhar: true, texto: 'Com quais destas frases você concorda?', dica: 'Pode marcar mais de uma.', opcoes: [
      o('barato', 'O que segura a clínica é cobrar barato'),
      o('pequena', 'Em clínica pequena, o dono não consegue sair do atendimento'),
      o('marketing', 'Marketing não funciona bem para clínica veterinária'),
      o('contador', 'Quem cuida do financeiro é o contador'),
      o('tecnica', 'Clínica boa é a que tem a melhor técnica'),
      o('nenhuma', 'Nenhuma delas', { fixa: true, exclusiva: true })
    ] },

    // ---------- Todos ----------
    { id: 'c_investiu', tipo: 'multipla', embaralhar: true, texto: 'Em gestão, você já investiu em:', dica: 'Pode marcar mais de uma.', opcoes: [
      o('curso', 'Curso online'), o('consultoria', 'Consultoria'), o('mentoria', 'Mentoria'), o('pos', 'Pós / MBA'), o('evento', 'Evento'),
      o('nunca', 'Nunca investi', { fixa: true, exclusiva: true })
    ] },
    // O que já tentou e o que faltou (VTurb: "a única coisa que faltou" é o buraco da oferta)
    { id: 'c_faltou', tipo: 'texto', opcional: true, pular: function (A) { return ids(A, 'c_investiu').indexOf('nunca') !== -1; },
      texto: 'O que faltou na última consultoria, mentoria ou curso de gestão que você fez?',
      aviso: 'Não cite nomes de clientes, pacientes ou funcionários.' },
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
    // Nível de entrega (ensina × faz com × faz por), que é o que multiplica o preço. Ids mantidos para a planilha.
    { id: 'c_formato', tipo: 'multipla', max: 2, embaralhar: true, texto: 'Que tipo de ajuda faria mais sentido para você?', dica: 'Escolha até 2.', opcoes: [
      o('curso', 'Curso para eu aplicar sozinho(a)'),
      o('imersao', 'Workshop ou imersão de 1 a 2 dias'),
      o('mentoria', 'Acompanhamento em grupo para implementar'),
      o('mastermind', 'Grupo de donos com encontros mensais'),
      o('consultoria', 'Alguém implementando comigo na clínica'),
      o('ferramenta', 'Ferramentas prontas (planilhas, modelos)')
    ] },
    { id: 'c_decide', tipo: 'escolha', texto: 'Quem decide um investimento desses?', opcoes: [
      o('eu', 'Eu sozinho(a)'), o('socios', 'Com sócio(s)'), o('conjuge', 'Com cônjuge'), o('outro', 'Outro', { fixa: true, abre: 'Quem?' })
    ] },
    { id: 'c_negocio', tipo: 'composta', sensivel: true, pular: soDono, texto: 'Para fechar o perfil da clínica', partes: [
      { id: 'c_faturamento', tipo: 'escolha', texto: 'Faturamento mensal médio', opcoes: [
        o('ate_20', 'Menos de R$ 20 mil'), o('20_50', 'De R$ 20 mil a menos de R$ 50 mil'), o('50_100', 'De R$ 50 mil a menos de R$ 100 mil'),
        o('100_200', 'De R$ 100 mil a menos de R$ 200 mil'), o('mais_200', 'R$ 200 mil ou mais'),
        o('nao_sei', 'Não sei ou prefiro não dizer')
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
    var marcados = ids(A, 'c_sabe');
    var sabe = marcados.filter(function (i) { return i !== 'nenhum' && i !== 'clientes'; }).length; // 0 a 5
    var controle = { sistema: 100, planilha: 70, caderno: 30, contador: 20, nao: 0 }[um(A, 'c_controle')];
    var dinheiro = Math.round((sabe / 5) * 100 * 0.6 + (controle == null ? 0 : controle) * 0.4);
    var atende = { nao: 100, ate_10: 75, '10_30': 40, mais_30: 15 }[um(A, 'c_atende')];
    if (atende == null) atende = 50;
    var pequena = ['1', '2_3'].indexOf(um(A, 'c_equipe')) !== -1;
    var equipe = pequena ? Math.max(atende, 50) : atende; // em clínica pequena, o dono atender é esperado
    // Desde 16/12 vem do c_sabe ("Quantos clientes voltaram"): sabe = 100; não marcou = 40 (meio-termo entre o antigo
    // "tenho uma ideia" = 60 e "não sei" = 20, que já não se distinguem)
    var clientes = marcados.indexOf('clientes') !== -1 ? 100 : 40;
    return { dinheiro: dinheiro, equipe: equipe, clientes: clientes, pequena: pequena };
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
