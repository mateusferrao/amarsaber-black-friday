// Pesquisa 2027 · quiz dos veterinários (/pesquisa-vet/). Só as perguntas, os textos e o diagnóstico:
// o motor (telas, envio a cada resposta, rastreamento) é assets/js/pesquisa.js.
// Perguntas, regras de decisão e links: PESQUISA-2027.md. Colunas da planilha: aba "Vets".
// ids das perguntas (v_*) = chaves que o n8n aceita e que viram colunas da planilha. Não renomear sem mudar o n8n.
(function () {
  'use strict';

  function o(id, texto, extra) { return Object.assign({ id: id, texto: texto }, extra || {}); }
  var OUTRO = function (abre) { return o('outro', 'Outro', { fixa: true, abre: abre || 'Qual?' }); };
  function tem(A, q, id) { return !!(A[q] && A[q].ids && A[q].ids.indexOf(id) !== -1); }
  function um(A, q) { return A[q] && A[q].ids ? A[q].ids[0] : ''; }
  function naoAtende(A) { return tem(A, 'v_atende', 'nao_atendo'); }

  var UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ')
    .map(function (uf) { return o(uf, uf); }).concat([o('fora', 'Fora do Brasil')]);

  // Tema do produto do teste de preço, pela dor marcada (o formato é fixo: guia digital)
  var DOR_TEMA = {
    plantao: 'plantão e emergência',
    consulta: 'consulta e conversa com o tutor',
    sozinho: 'como decidir a conduta sem ter com quem conferir',
    tecnica: 'protocolos, doses e exames',
    medo: 'como evitar erros e reclamações no atendimento',
    carreira: 'como conseguir plantões, emprego e clientes',
    ganhar_pouco: 'como precificar e aumentar sua renda na veterinária'
  };
  var CONCEITO_FRASE = {
    termos: 'Kit de termos e documentos prontos',
    calculadora: 'Calculadora de doses',
    orcamento: 'Roteiro de orçamento para o tutor',
    checklist: 'Checklist de plantão',
    aula: 'Aula ao vivo mensal de casos'
  };

  var QUESTIONS = [
    { id: 'v_dono', tipo: 'escolha', texto: 'Você é dono(a) ou sócio(a) de clínica, consultório ou hospital veterinário?', opcoes: [
      o('sim', 'Sim', { vai: 'clinica' }),
      o('nao', 'Não')
    ] },
    { id: 'v_momento', tipo: 'escolha', texto: 'Qual é o seu momento hoje?', opcoes: [
      o('estudante', 'Estudante'),
      o('menos_1', 'Formado(a) há menos de 1 ano'),
      o('1_3', 'Formado(a) de 1 a menos de 3 anos'),
      o('3_6', 'Formado(a) de 3 a menos de 6 anos'),
      o('6_mais', 'Formado(a) há 6 anos ou mais')
    ] },
    { id: 'v_atende', tipo: 'multipla', embaralhar: true, texto: 'Onde você atende hoje?', dica: 'Pode marcar mais de uma.', opcoes: [
      o('clinica', 'Clínica ou hospital de pequenos'),
      o('plantao', 'Plantão / emergência 24h'),
      o('domiciliar', 'Domiciliar / volante'),
      o('grandes', 'Grandes animais'),
      o('nao_atendo', 'Ainda não atendo', { fixa: true, exclusiva: true }),
      OUTRO('Onde?')
    ] },
    // Gate (nome + WhatsApp) entra aqui: depois da 3ª resposta
    // Até 2: a 1ª tocada é a principal (tema do teste de preço, prioridade do diagnóstico e evento da Meta)
    { id: 'v_dor', tipo: 'multipla', max: 2, embaralhar: true, dica: 'Escolha até 2, começando pelo que pesa mais.',
      texto: function (A) { return naoAtende(A) ? 'O que mais te preocupa para quando começar a atender?' : 'O que mais pesa hoje no seu dia a dia?'; },
      // As 3 primeiras têm o mesmo sentido das do /teste/ e da pesquisa da live (comparação com os dados antigos)
      opcoes: [
        o('plantao', 'Plantão / emergência sozinho(a)'),
        o('consulta', 'Consulta e conversa com o tutor'),
        o('sozinho', 'Decidir sozinho(a), sem ter com quem conferir'),
        o('tecnica', 'Protocolos, doses e exames'),
        o('medo', 'Medo de errar ou de reclamação'),
        o('carreira', 'Conseguir plantões, emprego ou clientes'),
        o('ganhar_pouco', 'Ganhar pouco'),
        OUTRO('O quê?')
      ] },
    { id: 'v_inseguro', tipo: 'texto', opcional: true,
      texto: function (A) { return naoAtende(A) ? 'Conte a última vez que você se sentiu inseguro(a) num estágio ou aula prática.' : 'Conte a última vez que você se sentiu inseguro(a) num atendimento.'; },
      aviso: 'Não cite nomes de tutores ou pacientes.' },
    // O que falta para resolver a dor (VTurb: conhecimento, prática, recursos ou suporte). Diz o formato do front e do
    // upsell melhor do que perguntar "que formato você prefere" (preferência declarada é sinal fraco).
    { id: 'v_falta', tipo: 'escolha', embaralhar: true,
      texto: function (A) {
        var t = DOR_TEMA[um(A, 'v_dor')];
        if (naoAtende(A)) return t ? 'Para se preparar para ' + t + ', o que mais te falta hoje?' : 'Para se preparar para começar a atender, o que mais te falta hoje?';
        return t ? 'Para resolver ' + t + ', o que mais te falta hoje?' : 'Para resolver o que mais pesa hoje, o que mais te falta?';
      },
      opcoes: [
        o('saber', 'Saber o que fazer (conteúdo)'),
        o('pratica', 'Saber fazer na prática (ver casos, treinar)'),
        o('material', 'Material pronto para usar (protocolos, calculadora, modelos)'),
        o('suporte', 'Alguém para conferir comigo (comunidade, mentoria)')
      ] },
    // Crenças que o público já tem (base do mecanismo do front) e o "culpado". Frases indiretas, sem resposta certa.
    { id: 'v_crencas', tipo: 'multipla', embaralhar: true, texto: 'Com quais destas frases você concorda?', dica: 'Pode marcar mais de uma.', opcoes: [
      o('faculdade', 'A faculdade não prepara para o plantão de verdade'),
      o('protocolo', 'Com um protocolo pronto, a maioria dos casos do dia a dia se resolve'),
      o('conferir', 'Quem tem com quem conferir erra bem menos'),
      o('explica', 'O tutor confia mais em quem explica bem do que em quem sabe mais'),
      o('sem_espec', 'Dá para ganhar bem sem fazer especialização'),
      o('nenhuma', 'Nenhuma delas', { fixa: true, exclusiva: true })
    ] },
    { id: 'v_conceito', tipo: 'escolha', embaralhar: true, texto: 'Qual destes você usaria já na próxima semana?', opcoes: [
      o('termos', 'Kit de termos e documentos prontos'),
      o('calculadora', 'Calculadora de doses'),
      o('orcamento', 'Roteiro de orçamento para o tutor'),
      o('checklist', 'Checklist de plantão'),
      o('aula', 'Aula ao vivo mensal de casos'),
      o('nenhum', 'Nenhum destes me ajudaria agora', { fixa: true })
    ] },
    // Teste de preço monádico: cada pessoa vê UM preço (3 braços, ~50 respostas cada em 150), sorteado e gravado (Preço testado). O produto é fixo
    // (guia digital, o formato de front de consumo rápido); só o tema acompanha a dor. O texto exato vai para a planilha.
    { id: 'v_preco', tipo: 'escolha', precos: [37, 97, 197],
      texto: function (A, preco) {
        var t = DOR_TEMA[um(A, 'v_dor')] || 'o que mais pesa para você hoje';
        return 'Um guia digital prático, direto ao ponto, sobre ' + t + ', por R$ ' + preco + '. Você compraria hoje?';
      },
      opcoes: [o('sim', 'Sim, compraria'), o('nao', 'Não')] },
    // Separa "caro" de "não quero": sem isso o teste de preço não se lê
    { id: 'v_preco_por_que', tipo: 'escolha', embaralhar: true, pular: function (A) { return um(A, 'v_preco') !== 'nao'; },
      texto: 'O que pesou mais para dizer não?', opcoes: [
        o('preco', 'O preço'),
        o('prioridade', 'O tema não é prioridade para mim agora'),
        o('formato', 'Prefiro outro formato'),
        o('confianca', 'Não confio que resolveria'),
        OUTRO('O quê?')
      ] },
    { id: 'v_horas', tipo: 'escolha', texto: 'Quantas horas por semana você consegue estudar?', opcoes: [
      o('menos_1', 'Menos de 1 hora'),
      o('1_3', 'De 1 a 3 horas'),
      o('3_6', 'De 3 a 6 horas'),
      o('mais_6', 'Mais de 6 horas')
    ] },
    { id: 'v_objetivo', tipo: 'escolha', embaralhar: true, texto: 'Onde você quer estar daqui a 2 anos?', opcoes: [
      o('especializacao', 'Fazendo especialização ou residência'),
      o('plantao', 'Referência em plantão'),
      o('abrir', 'Com negócio próprio (clínica, consultório ou domiciliar)'),
      o('concurso', 'Aprovado(a) em concurso'),
      o('mudar', 'Em outra área'),
      o('nao_sei', 'Não sei', { fixa: true })
    ] },
    // Mesmas perguntas do ramo "vou abrir" do quiz de donos: o segmento-ponte não fica dividido
    { id: 'v_abrir_quando', tipo: 'escolha', pular: function (A) { return um(A, 'v_objetivo') !== 'abrir'; },
      texto: 'Quando você pretende abrir?', opcoes: [
        o('ate_1', 'Em até 1 ano'), o('1_2', 'Em 1 a 2 anos'), o('sem_data', 'Ainda sem data')
      ] },
    { id: 'v_abrir_tem', tipo: 'multipla', pular: function (A) { return um(A, 'v_objetivo') !== 'abrir'; },
      texto: 'Para abrir, você já tem:', dica: 'Pode marcar mais de uma.', opcoes: [
        o('ponto', 'Ponto / local'), o('socio', 'Sócio(a)'), o('capital', 'Capital para investir'), o('plano', 'Plano de negócio'),
        o('nenhum', 'Nenhum ainda', { fixa: true, exclusiva: true })
      ] },
    { id: 'v_investiu', tipo: 'escolha', texto: 'Quanto você investiu em cursos e formação nos últimos 12 meses?', opcoes: [
      o('nada', 'Nada'),
      o('ate_500', 'Até R$ 500'),
      o('501_2000', 'De R$ 501 a R$ 2.000'),
      o('2001_5000', 'De R$ 2.001 a R$ 5.000'),
      o('mais_5000', 'Mais de R$ 5.000')
    ] },
    { id: 'v_comprou', tipo: 'multipla', embaralhar: true, texto: 'O que você já comprou para sua formação?', dica: 'Pode marcar mais de uma.', opcoes: [
      o('curso_online', 'Curso online gravado'),
      o('pos', 'Pós / especialização'),
      o('evento', 'Congresso / evento'),
      o('mentoria', 'Mentoria'),
      o('guia', 'Guia, livro ou app'),
      o('nunca', 'Nunca comprei', { fixa: true, exclusiva: true })
    ] },
    // O que já tentou e o que faltou: mostra o concorrente e o buraco da oferta num campo só (id antigo mantido)
    { id: 'v_de_quem', tipo: 'texto', opcional: true, texto: 'Qual foi o último curso de veterinária que você comprou e o que faltou nele?',
      pular: function (A) { return tem(A, 'v_comprou', 'nunca'); }, placeholder: 'Ex.: curso de tal professor. Faltou mais caso prático.' },
    { id: 'v_desiste', tipo: 'escolha', embaralhar: true, texto: 'O que mais te faz desistir de comprar um curso?', opcoes: [
      o('preco', 'Preço'),
      o('tempo', 'Falta de tempo'),
      o('nao_usei', 'Já comprei e não usei'),
      o('confianca', 'Não confio no resultado'),
      o('escolher', 'Não sei qual serve para o meu momento'),
      o('nada', 'Nada me faz desistir', { fixa: true })
    ] },
    { id: 'v_cartao', tipo: 'escolha', texto: 'Você tem cartão de crédito com limite para cursos?', opcoes: [
      o('proprio', 'Sim, próprio'), o('familiar', 'Uso o de um familiar'), o('nao', 'Não')
    ] },
    { id: 'v_perfil', tipo: 'composta', sensivel: true, texto: 'Para fechar o seu perfil', partes: [
      { id: 'v_renda', tipo: 'escolha', texto: 'Sua renda mensal total', opcoes: [
        o('sem_renda', 'Ainda não tenho renda'),
        o('ate_3', 'Menos de R$ 3 mil'),
        o('3_6', 'De R$ 3 mil a menos de R$ 6 mil'),
        o('6_10', 'De R$ 6 mil a menos de R$ 10 mil'),
        o('mais_10', 'R$ 10 mil ou mais'),
        o('prefiro_nao', 'Prefiro não dizer')
      ] },
      { id: 'v_uf', tipo: 'lista', texto: 'Estado onde você mora', opcoes: UFS }
    ] },
    { id: 'v_1hora', tipo: 'texto', opcional: true, texto: 'Se você tivesse 1 hora com a Maria e a Belle, o que perguntaria?',
      aviso: 'Não cite nomes de tutores ou pacientes.' },
    // Lista de espera por conceito: sinal fraco (não custa nada), lido junto com o teste de preço
    { id: 'v_lista', tipo: 'escolha', pular: function (A) { return um(A, 'v_conceito') === 'nenhum'; },
      texto: function (A) {
        var c = CONCEITO_FRASE[um(A, 'v_conceito')];
        return c ? 'Quer entrar na lista de espera do "' + c + '"? Você fica sabendo primeiro quando sair.'
          : 'Quer entrar na lista de espera do material que você descreveu? Você fica sabendo primeiro quando sair.';
      },
      opcoes: [o('sim', 'Sim, quero entrar'), o('agora_nao', 'Agora não')] }
  ];

  // ---------- Diagnóstico (só com as respostas; nada de promessa) ----------
  var FASES = {
    base: { nome: 'Base', texto: 'Você está montando a base. O que mais rende agora é chegar no estágio e no primeiro plantão sabendo o raciocínio da conduta, e não só decorando dose.' },
    primeiros: { nome: 'Primeiros plantões', texto: 'É a fase em que o caso chega e você precisa decidir rápido, muitas vezes sem ninguém para conferir. Ter roteiro e protocolo à mão faz mais diferença do que estudar mais um tema solto.' },
    consolidacao: { nome: 'Consolidação', texto: 'Você já atende e já viu muita coisa. O ganho agora vem de padronizar o que faz bem e fechar os buracos que ainda tiram o sono, inclusive a conversa com o tutor.' },
    construcao: { nome: 'Construção', texto: 'Com essa experiência, o próximo passo costuma ser construir algo seu: especialidade, carteira de clientes ou o próprio negócio.' }
  };
  var PRIORIDADE = {
    plantao: 'Plantão sozinho(a): ter um roteiro de primeiro atendimento e as doses de emergência conferidas antes de precisar.',
    consulta: 'Conversa com o tutor: explicar o caso, o risco e o orçamento de um jeito que ele entenda e autorize.',
    sozinho: 'Decidir sem ter com quem conferir: um passo a passo de raciocínio e alguém de confiança para discutir caso.',
    tecnica: 'Protocolos, doses e exames: ter as condutas e doses mais usadas organizadas e ler os exames no contexto do caso.',
    medo: 'Medo de errar ou de reclamação: rotina de checagem (dose, alergia, consentimento) e documentação completa, com termo assinado e orientação registrada.',
    carreira: 'Conseguir plantões e clientes: ser lembrado(a) por quem contrata e transformar cada atendimento em indicação.',
    ganhar_pouco: 'Ganhar pouco: precificar o seu atendimento e escolher onde investir o seu tempo.'
  };
  // Quem ainda não atende: as prioridades de carreira mudam de sentido
  var PRIORIDADE_ANTES = {
    carreira: 'Conseguir os primeiros plantões e clientes: chegar ao primeiro plantão com segurança técnica e, desde já, construir relacionamento com quem vai te indicar.',
    ganhar_pouco: 'Ganhar bem quando começar: entender como o mercado paga e onde vale investir o seu tempo de formação.',
    medo: 'Medo de errar ou de reclamação: aprender desde o estágio uma rotina de checagem e a documentar bem (termo assinado, orientação registrada, prontuário completo).'
  };

  function diagnostico(A) {
    var m = um(A, 'v_momento');
    var fase = m === 'estudante' ? 'base'
      : m === 'menos_1' ? 'primeiros'
      : (m === '1_3') ? 'consolidacao' : 'construcao';
    var f = FASES[fase];
    var dor = um(A, 'v_dor');
    var prio = (naoAtende(A) && PRIORIDADE_ANTES[dor]) || PRIORIDADE[dor];
    var paragrafos = [f.texto];
    if (fase === 'construcao' && um(A, 'v_objetivo') === 'abrir') paragrafos.push('Você marcou que quer ter o seu próprio negócio. Nessa hora, gestão e caixa pesam tanto quanto a técnica.');
    return {
      eyebrow: 'Seu diagnóstico',
      titulo: 'Fase: ' + f.nome,
      paragrafos: paragrafos,
      destaque: prio ? 'Sua prioridade agora: ' + prio.replace(/: (.)/, function (m, c) { return '. ' + c.toUpperCase(); }) : 'Sua prioridade agora: o que você descreveu. Comece por aí: é o que mais pesa no seu dia a dia hoje.',
      resumo: f.nome + (prio ? ' · ' + dor : ''),
      frente: fase
    };
  }

  window.PQ_CONFIG = {
    publico: 'vet',
    outro: { publico: 'clinica', url: '/pesquisa-clinica/' },
    // Quem chega redirecionado do quiz de donos já respondeu a 1ª pergunta ("Não sou dono")
    preResposta: { v_dono: 'nao' },
    gateApos: 3,
    isca: 'termo',
    iscaNome: 'termo',
    eventoMeta: 'PesquisaVet',
    perguntasMeta: { momento: 'v_momento', dor: 'v_dor' },
    questions: QUESTIONS,
    diagnostico: diagnostico
  };
})();
