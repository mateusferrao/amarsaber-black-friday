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

  // Frases curtas para o teste de preço e o diagnóstico (por id da resposta)
  var DOR_FRASE = {
    plantao: 'o plantão sozinho(a)',
    consulta: 'a consulta e a conversa com o tutor',
    sozinho: 'decidir sem ter com quem conferir',
    protocolo: 'protocolo e dose',
    exames: 'a interpretação de exames',
    cirurgia: 'cirurgia e anestesia',
    felinos: 'o atendimento de felinos',
    medo_errar: 'o medo de errar no atendimento',
    medo_processo: 'o medo de processo ou reclamação',
    emprego: 'conseguir emprego ou plantões',
    clientes: 'conseguir clientes',
    ganhar_pouco: 'ganhar pouco',
    estudar: 'saber o que estudar'
  };
  var FORMATO_FRASE = {
    guia: 'guia de consulta rápida',
    curso: 'curso curto gravado',
    caso: 'caso ao vivo',
    comunidade: 'comunidade para tirar dúvidas',
    assinatura: 'assinatura com conteúdo novo todo mês',
    mentoria: 'mentoria em grupo',
    imersao: 'imersão presencial prática',
    especializacao: 'especialização com certificado'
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
      o('est_ate6', 'Estudante até o 6º período'),
      o('est_7mais', 'Estudante do 7º período em diante'),
      o('estagio', 'Estágio ou residência'),
      o('menos_1', 'Formado(a) há menos de 1 ano'),
      o('1_3', 'Formado(a) de 1 a menos de 3 anos'),
      o('3_6', 'Formado(a) de 3 a menos de 6 anos'),
      o('6_mais', 'Formado(a) há 6 anos ou mais')
    ] },
    { id: 'v_atende', tipo: 'multipla', embaralhar: true, texto: 'Onde você atende hoje?', dica: 'Pode marcar mais de uma.', opcoes: [
      o('clinica', 'Clínica de pequenos animais'),
      o('plantao', 'Plantão / emergência 24h'),
      o('domiciliar', 'Domiciliar / volante'),
      o('hospital', 'Hospital'),
      o('grandes', 'Grandes animais'),
      o('nao_atendo', 'Ainda não atendo', { fixa: true, exclusiva: true }),
      OUTRO('Onde?')
    ] },
    // Gate (nome + WhatsApp) entra aqui: depois da 3ª resposta
    { id: 'v_dor', tipo: 'escolha', embaralhar: true,
      texto: function (A) { return naoAtende(A) ? 'O que mais te preocupa para quando começar a atender?' : 'O que mais pesa hoje no seu dia a dia?'; },
      // As 3 primeiras têm o mesmo sentido das do /teste/ e da pesquisa da live (comparação com os dados antigos)
      opcoes: [
        o('plantao', 'Plantão / emergência sozinho(a)'),
        o('consulta', 'Consulta e conversa com o tutor'),
        o('sozinho', 'Decidir sozinho(a), sem ter com quem conferir'),
        o('protocolo', 'Protocolo e dose'),
        o('exames', 'Interpretar exames'),
        o('cirurgia', 'Cirurgia e anestesia'),
        o('felinos', 'Felinos'),
        o('medo_errar', 'Medo de errar no atendimento'),
        o('medo_processo', 'Medo de processo ou reclamação'),
        o('emprego', 'Conseguir emprego ou plantões'),
        o('clientes', 'Conseguir clientes / divulgar meu trabalho'),
        o('ganhar_pouco', 'Ganhar pouco'),
        o('estudar', 'Não sei o que estudar'),
        OUTRO('O quê?')
      ] },
    { id: 'v_inseguro', tipo: 'texto', opcional: true,
      texto: function (A) { return naoAtende(A) ? 'Conte a última vez que você se sentiu inseguro(a) num estágio ou aula prática.' : 'Conte a última vez que você se sentiu inseguro(a) num atendimento.'; },
      aviso: 'Não cite nomes de tutores ou pacientes.' },
    { id: 'v_conceito', tipo: 'escolha', embaralhar: true, texto: 'Qual destes você usaria já na próxima semana?', opcoes: [
      o('termos', 'Kit de termos e documentos prontos'),
      o('calculadora', 'Calculadora de doses'),
      o('orcamento', 'Roteiro de orçamento para o tutor'),
      o('checklist', 'Checklist de plantão'),
      o('aula', 'Aula ao vivo mensal de casos'),
      OUTRO('Qual?')
    ] },
    { id: 'v_formato', tipo: 'multipla', max: 2, embaralhar: true, texto: 'Que formato mais te ajuda a aprender?', dica: 'Escolha até 2.', opcoes: [
      o('guia', 'Guia de consulta rápida / app'),
      o('curso', 'Curso curto gravado'),
      o('caso', 'Caso ao vivo'),
      o('comunidade', 'Comunidade para tirar dúvidas'),
      o('assinatura', 'Assinatura com conteúdo novo todo mês'),
      o('mentoria', 'Mentoria em grupo'),
      o('imersao', 'Imersão presencial prática'),
      o('especializacao', 'Especialização com certificado')
    ] },
    // Teste de preço monádico: cada pessoa vê UM preço, sorteado e gravado (Preço testado)
    { id: 'v_preco', tipo: 'escolha', precos: [47, 97, 197, 297],
      texto: function (A, preco) {
        var f = FORMATO_FRASE[um(A, 'v_formato')];
        var d = DOR_FRASE[um(A, 'v_dor')];
        var oque = f ? 'Um ' + f : 'Um material';
        var dor = d ? 'resolva ' + d : 'resolva o que mais pesa para você hoje';
        return oque + ' que ' + dor + ', por R$ ' + preco + '. Você compraria hoje?';
      },
      opcoes: [o('sim', 'Sim'), o('talvez', 'Talvez'), o('nao', 'Não')] },
    { id: 'v_horas', tipo: 'escolha', texto: 'Quantas horas por semana você consegue estudar?', opcoes: [
      o('menos_1', 'Menos de 1 hora'),
      o('1_3', 'De 1 a 3 horas'),
      o('3_6', 'De 3 a 6 horas'),
      o('mais_6', 'Mais de 6 horas')
    ] },
    { id: 'v_objetivo', tipo: 'escolha', embaralhar: true, texto: 'Onde você quer estar daqui a 2 anos?', opcoes: [
      o('especializacao', 'Fazendo especialização ou residência'),
      o('plantao', 'Referência em plantão'),
      o('abrir', 'Com clínica ou consultório próprio'),
      o('domiciliar', 'Com atendimento domiciliar próprio'),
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
      o('ate_200', 'Até R$ 200'),
      o('201_500', 'De R$ 201 a R$ 500'),
      o('501_1000', 'De R$ 501 a R$ 1.000'),
      o('1001_3000', 'De R$ 1.001 a R$ 3.000'),
      o('3001_10000', 'De R$ 3.001 a R$ 10.000'),
      o('mais_10000', 'Mais de R$ 10.000')
    ] },
    { id: 'v_comprou', tipo: 'multipla', embaralhar: true, texto: 'O que você já comprou para sua formação?', dica: 'Pode marcar mais de uma.', opcoes: [
      o('curso_online', 'Curso online gravado'),
      o('pos', 'Pós / especialização'),
      o('evento', 'Congresso / evento'),
      o('mentoria', 'Mentoria'),
      o('guia', 'Guia, livro ou app'),
      o('nunca', 'Nunca comprei', { fixa: true, exclusiva: true })
    ] },
    { id: 'v_de_quem', tipo: 'texto', opcional: true, curto: true, texto: 'De quem você já comprou curso de veterinária?',
      pular: function (A) { return tem(A, 'v_comprou', 'nunca'); }, placeholder: 'Nomes de professores, escolas ou perfis' },
    { id: 'v_desiste', tipo: 'escolha', embaralhar: true, texto: 'O que mais te faz desistir de comprar um curso?', opcoes: [
      o('preco', 'Preço'),
      o('tempo', 'Falta de tempo'),
      o('nao_usei', 'Já comprei e não usei'),
      o('confianca', 'Não confio no resultado'),
      o('escolher', 'Não sei qual escolher'),
      o('momento', 'Não sei se serve para o meu momento'),
      o('cartao', 'Não tenho cartão ou limite'),
      o('nada', 'Nada me faz desistir', { fixa: true })
    ] },
    { id: 'v_pagamento', tipo: 'composta', texto: 'Sobre como você paga seus cursos', partes: [
      { id: 'v_cartao', tipo: 'escolha', texto: 'Você tem cartão de crédito com limite para cursos?', opcoes: [
        o('proprio', 'Sim, próprio'), o('familiar', 'Uso o de um familiar'), o('nao', 'Não')
      ] },
      { id: 'v_quem_paga', tipo: 'escolha', texto: 'Quem paga seus cursos?', opcoes: [
        o('eu', 'Eu'), o('familia', 'Família'), o('empregador', 'Empregador')
      ] }
    ] },
    { id: 'v_perfil', tipo: 'composta', texto: 'Para fechar o seu perfil', partes: [
      { id: 'v_renda', tipo: 'escolha', texto: 'Sua renda mensal total', opcoes: [
        o('sem_renda', 'Ainda não tenho renda'),
        o('ate_2', 'Até R$ 2 mil'),
        o('2_4', 'De R$ 2 mil a R$ 4 mil'),
        o('4_7', 'De R$ 4 mil a R$ 7 mil'),
        o('7_12', 'De R$ 7 mil a R$ 12 mil'),
        o('mais_12', 'Acima de R$ 12 mil'),
        o('prefiro_nao', 'Prefiro não dizer')
      ] },
      { id: 'v_uf', tipo: 'lista', texto: 'Estado onde você mora', opcoes: UFS }
    ] },
    { id: 'v_1hora', tipo: 'texto', opcional: true, texto: 'Se você tivesse 1 hora com a Maria e a Belle, o que perguntaria?',
      aviso: 'Não cite nomes de tutores ou pacientes.' },
    // Teste seco: demanda real por conceito (quem marca Sim entra na lista daquele material)
    { id: 'v_lista', tipo: 'escolha',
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
    protocolo: 'Protocolo e dose: ter as doses e condutas mais usadas organizadas e revisadas.',
    exames: 'Exames: ler hemograma, bioquímico e imagem no contexto do caso, e não só pelo valor de referência.',
    cirurgia: 'Cirurgia e anestesia: protocolo anestésico seguro e checklist antes de entrar no centro cirúrgico.',
    felinos: 'Felinos: manejo e doses próprios da espécie, que mudam bastante em relação aos cães.',
    medo_errar: 'Medo de errar: rotina de checagem (dose, alergia, consentimento) que tira a decisão da memória.',
    medo_processo: 'Medo de processo: documentar bem. Termo assinado, orientação registrada e prontuário completo.',
    emprego: 'Conseguir plantões: ser lembrado(a) por quem contrata, com segurança técnica para assumir sozinho(a).',
    clientes: 'Conseguir clientes: transformar cada atendimento em indicação e ter presença onde o tutor procura.',
    ganhar_pouco: 'Ganhar pouco: precificar o seu atendimento e escolher onde investir o seu tempo.',
    estudar: 'Saber o que estudar: um roteiro do que cai no dia a dia da clínica, na ordem certa.'
  };

  function diagnostico(A) {
    var m = um(A, 'v_momento');
    var fase = (m === 'est_ate6' || m === 'est_7mais') ? 'base'
      : (m === 'estagio' || m === 'menos_1') ? 'primeiros'
      : (m === '1_3') ? 'consolidacao' : 'construcao';
    var f = FASES[fase];
    var dor = um(A, 'v_dor');
    var paragrafos = [f.texto];
    if (fase === 'construcao' && um(A, 'v_objetivo') === 'abrir') paragrafos.push('Você marcou que quer ter clínica ou consultório próprio. Nessa hora, gestão e caixa pesam tanto quanto a técnica.');
    return {
      eyebrow: 'Seu diagnóstico',
      titulo: 'Fase: ' + f.nome,
      paragrafos: paragrafos,
      destaque: PRIORIDADE[dor] ? 'Sua prioridade agora: ' + PRIORIDADE[dor].replace(/: (.)/, function (m, c) { return '. ' + c.toUpperCase(); }) : 'Sua prioridade agora: o que você descreveu. Vamos usar sua resposta para montar os próximos conteúdos.',
      resumo: f.nome + (PRIORIDADE[dor] ? ' · ' + dor : ''),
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
