// Pesquisa 2027 (quizzes /pesquisa-vet/ e /pesquisa-clinica/): motor único. As perguntas, os textos e o
// diagnóstico de cada quiz ficam em pesquisa-vet.js e pesquisa-clinica.js (window.PQ_CONFIG).
//
// Nada se perde se a pessoa parar no meio: cada resposta vai na hora ao n8n (webhook as-pesquisa-2027), com TODAS
// as respostas até ali, o ID da pessoa e um seq crescente. O n8n só grava se o seq for maior que o guardado
// (um envio atrasado não apaga dado novo) e o status nunca regride: parcial < respondeu < enviado.
//   - parcial: respondeu pelo menos uma pergunta (e a cada resposta nova);
//   - respondeu: chegou ao fim das perguntas (vê o diagnóstico);
//   - enviado: tocou num botão da isca.
// Ao esconder a aba (trocar de app, fechar), sendBeacon manda o estado atual. Se a rede falhar, o último envio fica
// guardado no navegador e sai de novo na próxima resposta ou na próxima visita.
// Quem volta ao link continua de onde parou (estado no localStorage). ?refazer=1 começa do zero.
//
// Meta (2 pixels, o mesmo event_id do servidor, que deduplica): PesquisaContato (evento próprio, content_name
// "Pesquisa 2027") quando a pessoa deixa o WhatsApp; PesquisaVet / PesquisaClinica no fim, só com ids de segmento
// (nunca renda, faturamento ou texto). Sem Lead padrão (decisão de 16/12): não mexe nas campanhas que otimizam em Lead.
// PostHog: eventos lp_pq_* e a super propriedade pq_etapa. Clarity: tag etapa_max e campos de texto mascarados.
// Dicionário: RASTREAMENTO.md, seção "Pesquisa 2027". Perguntas e regras de decisão: PESQUISA-2027.md.
(function () {
  'use strict';

  var C = window.PQ_CONFIG;
  if (!C) return;

  var WEBHOOK = 'https://n8n.automato.pro/webhook/as-pesquisa-2027';
  var TIMEOUT_MS = 8000;
  var KEY = 'as_pq_' + C.publico;          // estado deste quiz neste navegador
  var KEY_PENDENTE = KEY + '_pendente';    // último envio que não chegou
  var CONSENT_VERSAO = 'gate-2026-12-16';  // versão do texto de consentimento do gate (mudou o texto, muda aqui)
  var noop = function () {};
  var T = window.asTracking || { interno: false, capture: noop, metaTrack: noop, reachStage: noop, origem: {} };
  var live = !!window.asTracking && !T.interno;
  var params = new URLSearchParams(location.search);
  var PLANILHA = 'https://docs.google.com/spreadsheets/d/1rDfOChXAyP8AATqEimb38D7GvrpnFp2tqMD5RyFqdFk';

  // ---------- Helpers ----------
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function cookie(name) { var m = document.cookie.match('(?:^|; )' + name + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }
  function uid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function $(id) { return document.getElementById(id); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nationalDigits(v) { var d = String(v || '').replace(/\D/g, ''); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); return d; }
  var DDDS = ('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 ' +
    '51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99').split(' ');
  function whatsappError(v) {
    var d = nationalDigits(v);
    if (!d) return 'Informe seu WhatsApp com DDD.';
    if (d.length < 10) return 'Faltam números. Use DDD + número, ex.: (31) 99999-9999.';
    if (DDDS.indexOf(d.slice(0, 2)) === -1) return 'Esse DDD não existe. Confira os 2 primeiros números.';
    if (d.length === 11 && d[2] !== '9') return 'Celular com 11 números começa com 9 depois do DDD.';
    if (d.length > 11) return 'Número longo demais. Use DDD + número.';
    return null;
  }
  function nameError(v) { return String(v || '').trim().length < 2 ? 'Informe seu nome.' : null; }

  // ---------- Estado (sobrevive a recarregar e a voltar ao link) ----------
  var Q = C.questions;
  var RANK = { parcial: 1, respondeu: 2, enviado: 3 };
  function fresh() {
    return {
      v: 1, id: uid(), seq: 0, status: '', answers: {}, history: [], current: -1, screen: 'intro',
      gateDone: false, nome: '', whatsapp: '', preco: 0, ordem: {}, tela: {}, isca: [],
      redirDe: '', redirDeId: '', redirPara: '', inicio: 0, metaLead: false, metaPesquisa: false,
      leadEventId: 'PesquisaContato_' + uid().slice(0, 12), pesquisaEventId: C.eventoMeta + '_' + uid().slice(0, 12)
    };
  }
  var S = load(KEY);
  if (params.get('refazer') === '1' || !S || S.v !== 1 || S.redirPara) S = fresh();
  // Chegou redirecionado do outro quiz (?de=vet|clinica&rid=ID): marca a origem e já responde a 1ª pergunta
  var de = params.get('de'), rid = params.get('rid');
  if (de && /^(vet|clinica)$/.test(de) && de !== C.publico && !S.history.length && !S.redirDe) {
    S.redirDe = de;
    S.redirDeId = /^[a-z0-9_-]{8,64}$/i.test(rid || '') ? rid : '';
    Object.keys(C.preResposta || {}).forEach(function (qid) {
      var q = byId(qid), op = q && optionById(q, C.preResposta[qid]);
      if (op) S.answers[qid] = { ids: [op.id], textos: [op.texto], outro: '' };
    });
  }
  if (de || rid) {
    try {
      var limpa = new URLSearchParams(location.search);
      limpa.delete('de'); limpa.delete('rid');
      var qs = limpa.toString();
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    } catch (e) {}
  }
  function persist() { save(KEY, S); }

  // ---------- Elementos ----------
  var screens = { intro: $('pq-intro'), q: $('pq-perguntas'), gate: $('pq-gate'), montando: $('pq-montando'), resultado: $('pq-resultado') };
  var card = $('pq-card');
  var title = $('pq-pergunta');
  var hint = card.querySelector('.pq-dica');
  var warn = card.querySelector('.pq-aviso');
  var optionsBox = card.querySelector('.teste__opcoes');
  var partsBox = card.querySelector('.pq-partes');
  var textBox = card.querySelector('.pq-texto');
  var textLabel = textBox.querySelector('.pq-texto__rotulo');
  var textArea = textBox.querySelector('textarea');
  var actions = card.querySelector('.pq-acoes');
  var actionMsg = actions.querySelector('.pq-acoes__msg');
  var nextBtn = actions.querySelector('.pq-acoes__seguir');
  var counter = card.querySelector('.teste__contador');
  var bar = card.querySelector('.teste__barra span');
  var back = card.querySelector('.teste__voltar');
  var form = $('pq-form');
  var nome = $('pq-nome');
  var phone = $('pq-whatsapp');

  // ---------- Perguntas ----------
  function byId(id) { for (var i = 0; i < Q.length; i++) if (Q[i].id === id) return Q[i]; return null; }
  function optionById(q, id) { var l = q.opcoes || []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function skipped(q) { return !!(q.pular && q.pular(S.answers)); }
  function answered(q) {
    if (q.tipo === 'composta') return q.partes.every(function (p) { return p.tipo === 'textoCurto' || has(S.answers[p.id]); });
    return has(S.answers[q.id]) || (q.tipo === 'texto' && S.answers[q.id] !== undefined);
  }
  function has(a) { return !!(a && ((a.ids && a.ids.length) || a.texto)); }
  function nextIndex(from) {
    for (var i = from + 1; i < Q.length; i++) if (!skipped(Q[i]) && !(S.history.indexOf(i) === -1 && isPre(Q[i]))) return i;
    return -1;
  }
  // Pergunta já respondida pelo redirecionamento: não aparece
  function isPre(q) { return !!(S.redirDe && C.preResposta && C.preResposta[q.id] && has(S.answers[q.id])); }
  function visibleList() { return Q.filter(function (q) { return !skipped(q) && !isPre(q); }); }
  function questionText(q) { return typeof q.texto === 'function' ? q.texto(S.answers, S.preco) : q.texto; }
  function answeredCount(semPre) {
    var n = 0;
    Q.forEach(function (q) {
      if (skipped(q) || (semPre && isPre(q))) return;
      if (q.tipo === 'composta') q.partes.forEach(function (p) { if (has(S.answers[p.id])) n++; });
      else if (has(S.answers[q.id])) n++;
    });
    return n;
  }
  // Respostas que valem: só as das perguntas que a pessoa vê hoje. Quem voltou e trocou de ramo
  // (ex.: "abrir clínica" → "concurso") não leva as respostas do ramo abandonado para a planilha.
  function ativas() {
    var out = {};
    Q.forEach(function (q) {
      if (skipped(q)) return;
      var chaves = q.tipo === 'composta' ? q.partes.map(function (p) { return p.id; }) : [q.id];
      (q.opcoes || []).forEach(function (op) { if (op.abreId) chaves.push(op.abreId); });
      chaves.forEach(function (k) { if (S.answers[k] !== undefined) out[k] = S.answers[k]; });
    });
    return out;
  }

  // Ordem das opções: embaralhada uma vez por pessoa (fica igual se ela voltar) e gravada para a análise.
  // "Outro", "Nenhum", "Não sei"… (fixa) ficam no fim.
  function optionsFor(q) {
    var list = q.opcoes.slice();
    if (q.semDe) { var x = S.answers[q.semDe]; list = list.filter(function (op) { return !(x && x.ids && x.ids[0] === op.id && op.id !== 'outro'); }); }
    if (!q.embaralhar) return list;
    if (!S.ordem[q.id]) {
      var mov = list.filter(function (op) { return !op.fixa; }), fix = list.filter(function (op) { return op.fixa; });
      S.ordem[q.id] = shuffle(mov).concat(fix).map(function (op) { return op.id; });
    }
    return S.ordem[q.id].map(function (id) { return optionById(q, id); }).filter(function (op) { return op && list.indexOf(op) !== -1; });
  }

  // ---------- Tempo por tela (exclui quem respondeu rápido demais na análise) ----------
  var screenKey = '', screenStart = 0;
  function startTimer(key) { stopTimer(); screenKey = key; screenStart = Date.now(); }
  function stopTimer() {
    if (!screenKey || !screenStart) return;
    var s = (Date.now() - screenStart) / 1000;
    if (s > 0) S.tela[screenKey] = Math.min(3600, Math.round(((S.tela[screenKey] || 0) + s) * 10) / 10);
    screenStart = 0;
  }
  function totalSeconds() { return Math.round(Object.keys(S.tela).reduce(function (t, k) { return t + S.tela[k]; }, 0)); }

  // ---------- Telas ----------
  function show(name) {
    S.screen = name;
    Object.keys(screens).forEach(function (k) { if (screens[k]) screens[k].hidden = k !== name; });
    window.scrollTo(0, 0);
    persist();
  }
  function register(etapa) { if (live && window.posthog && posthog.register) posthog.register({ pq_etapa: etapa, pq_publico: C.publico }); }

  var pending = null; // seleção da tela atual antes do CONTINUAR (múltipla, composta, texto do "Outro")

  function render(index) {
    S.current = index;
    var q = Q[index];
    if (q.precos && !S.preco) S.preco = q.precos[Math.floor(Math.random() * q.precos.length)];
    var list = visibleList();
    var pos = list.indexOf(q) + 1;
    counter.textContent = 'Pergunta ' + pos + ' de ' + list.length;
    bar.style.width = Math.round(((pos - 1) / list.length) * 100) + '%';
    back.hidden = S.history.length === 0;
    title.textContent = questionText(q);
    if (q.precos) S.precoTexto = title.textContent;
    hint.textContent = q.dica || '';
    hint.hidden = !q.dica;
    warn.textContent = q.aviso || '';
    warn.hidden = !q.aviso;
    optionsBox.innerHTML = '';
    partsBox.innerHTML = '';
    optionsBox.hidden = partsBox.hidden = textBox.hidden = actions.hidden = true;
    actionMsg.textContent = '';
    pending = null;

    if (q.tipo === 'texto') renderText(q);
    else if (q.tipo === 'composta') renderComposite(q);
    else renderChoices(q);

    show('q');
    startTimer(q.id);
    register(q.id);
    T.capture('lp_pq_pergunta_vista', { pergunta_id: q.id, numero: pos, publico: C.publico, etapa: 'engajamento' });
    title.focus({ preventScroll: true });
  }

  function choiceButton(q, op, selected, multi) {
    var b = el('button', 'teste__opcao' + (multi ? ' is-multi' : ''), op.texto);
    b.type = 'button';
    b.dataset.opcao = op.id;
    if (multi) b.setAttribute('aria-pressed', selected ? 'true' : 'false');
    if (selected) b.classList.add('is-selected');
    return b;
  }

  function renderChoices(q) {
    var multi = q.tipo === 'multipla';
    var prev = S.answers[q.id];
    pending = { ids: prev && prev.ids ? prev.ids.slice() : [], outro: prev ? prev.outro || '' : '' };
    optionsFor(q).forEach(function (op) {
      var b = choiceButton(q, op, pending.ids.indexOf(op.id) !== -1, multi);
      b.addEventListener('click', function () { multi ? toggle(q, op) : pick(q, op, b); });
      optionsBox.appendChild(b);
    });
    optionsBox.hidden = false;
    if (multi) actions.hidden = false;
    var open = pending.ids.map(function (id) { return optionById(q, id); }).filter(function (op) { return op && op.abre; })[0];
    if (open) openText(open.abre, open.abreId ? textOf(open.abreId) : pending.outro, true);
  }
  function textOf(id) { return S.answers[id] && S.answers[id].texto || ''; }

  function openText(label, value, withButton) {
    textLabel.textContent = label;
    textArea.value = value || '';
    textArea.maxLength = 500;
    textBox.hidden = false;
    if (withButton) actions.hidden = false;
  }

  function pick(q, op, button) {
    [].forEach.call(optionsBox.children, function (e) { e.classList.toggle('is-selected', e === button); });
    pending = { ids: [op.id], outro: pending && pending.ids[0] === op.id ? pending.outro : '' };
    if (op.vai) { commit(q); redirect(op.vai); return; }
    if (op.abre) { openText(op.abre, op.abreId ? textOf(op.abreId) : pending.outro, true); textArea.focus(); return; }
    textBox.hidden = true;
    commit(q);
    setTimeout(advance, 180);
  }

  function toggle(q, op) {
    var a = pending.ids, i = a.indexOf(op.id);
    if (i !== -1) a.splice(i, 1);
    else {
      if (op.exclusiva) a.length = 0;
      else for (var j = a.length - 1; j >= 0; j--) { var o2 = optionById(q, a[j]); if (o2 && o2.exclusiva) a.splice(j, 1); }
      if (q.max && a.length >= q.max) { actionMsg.textContent = 'Escolha no máximo ' + q.max + '. Desmarque uma para trocar.'; return; }
      a.push(op.id);
    }
    actionMsg.textContent = '';
    [].forEach.call(optionsBox.children, function (e) {
      var on = a.indexOf(e.dataset.opcao) !== -1;
      e.classList.toggle('is-selected', on);
      e.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var open = a.map(function (id) { return optionById(q, id); }).filter(function (o3) { return o3 && o3.abre; })[0];
    if (open) { if (textBox.hidden) { openText(open.abre, pending.outro, true); if (op === open) textArea.focus(); } }
    else { textBox.hidden = true; pending.outro = ''; }
  }

  function renderText(q) {
    var prev = S.answers[q.id];
    openText('', prev ? prev.texto : '', true);
    if (q.opcional) textLabel.appendChild(el('span', 'live-opcional', 'Opcional'));
    textArea.placeholder = q.placeholder || 'Escreva aqui';
    textArea.rows = q.curto ? 2 : 4;
    nextBtn.textContent = 'CONTINUAR';
  }

  // Tela com mais de uma pergunta (ex.: cartão + quem paga; renda + estado)
  function renderComposite(q) {
    pending = { partes: {} };
    q.partes.forEach(function (p) {
      var box = el('div', 'pq-parte');
      var lab = el('p', 'pq-parte__titulo', p.texto);
      lab.id = 'pq-parte-' + p.id;
      box.appendChild(lab);
      var prev = S.answers[p.id];
      if (p.tipo === 'escolha') {
        var group = el('div', 'pq-chips');
        group.setAttribute('role', 'group');
        group.setAttribute('aria-labelledby', lab.id);
        if (prev && prev.ids) pending.partes[p.id] = prev.ids[0];
        p.opcoes.forEach(function (op) {
          var b = el('button', 'pq-chip', op.texto);
          b.type = 'button';
          b.setAttribute('aria-pressed', pending.partes[p.id] === op.id ? 'true' : 'false');
          if (pending.partes[p.id] === op.id) b.classList.add('is-selected');
          b.addEventListener('click', function () {
            pending.partes[p.id] = op.id;
            [].forEach.call(group.children, function (c) { var on = c === b; c.classList.toggle('is-selected', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
            actionMsg.textContent = '';
          });
          group.appendChild(b);
        });
        box.appendChild(group);
      } else if (p.tipo === 'lista') {
        var sel = el('select', 'pq-select');
        sel.setAttribute('aria-labelledby', lab.id);
        sel.appendChild(new Option('Escolha', ''));
        p.opcoes.forEach(function (op) { sel.appendChild(new Option(op.texto, op.id)); });
        if (prev && prev.ids) { sel.value = prev.ids[0]; pending.partes[p.id] = prev.ids[0]; }
        sel.addEventListener('change', function () { pending.partes[p.id] = sel.value; actionMsg.textContent = ''; });
        box.appendChild(sel);
      } else {
        var inp = el('input', 'pq-input');
        inp.type = 'text'; inp.maxLength = 80; inp.placeholder = p.placeholder || '';
        inp.setAttribute('aria-labelledby', lab.id);
        inp.setAttribute('data-clarity-mask', 'True');
        inp.value = prev ? prev.texto || '' : '';
        inp.addEventListener('input', function () { pending.partes[p.id] = inp.value; });
        pending.partes[p.id] = inp.value;
        box.appendChild(inp);
      }
      partsBox.appendChild(box);
    });
    partsBox.hidden = false;
    actions.hidden = false;
  }

  // Grava a resposta da tela atual
  function commit(q) {
    if (q.tipo === 'texto') {
      S.answers[q.id] = { texto: textArea.value.trim().slice(0, 1500) };
    } else if (q.tipo === 'composta') {
      q.partes.forEach(function (p) {
        var v = pending.partes[p.id];
        if (p.tipo === 'textoCurto') { S.answers[p.id] = { texto: String(v || '').trim().slice(0, 80) }; return; }
        var op = v && optionById(p, v);
        if (op) S.answers[p.id] = { ids: [op.id], textos: [op.texto], outro: '' };
      });
    } else {
      // Na ordem em que a pessoa tocou: em "escolha até 2" a primeira é a principal
      var ops = pending.ids.map(function (id) { return optionById(q, id); }).filter(Boolean);
      var outro = '';
      ops.forEach(function (op) {
        if (!op.abre) return;
        var typed = textBox.hidden ? (op.abreId ? textOf(op.abreId) : pending.outro) : textArea.value.trim().slice(0, 500);
        if (op.abreId) S.answers[op.abreId] = { texto: typed };
        else outro = typed;
      });
      // Desmarcou a opção que abria texto com id próprio (ex.: sistema): limpa
      q.opcoes.forEach(function (op) { if (op.abreId && pending.ids.indexOf(op.id) === -1) delete S.answers[op.abreId]; });
      S.answers[q.id] = { ids: ops.map(function (op) { return op.id; }), textos: ops.map(function (op) { return op.texto; }), outro: outro };
    }
    stopTimer();
    startTimer(q.id);
    begin();
    if (!S.status) S.status = 'parcial';
    persist();
    var a = S.answers[q.id];
    T.capture('lp_pq_resposta', {
      pergunta_id: q.id, publico: C.publico,
      // Renda e faturamento (sensivel) ficam só na planilha: nunca vão ao PostHog nem à Meta
      resposta_id: q.sensivel ? 'oculto' : (a && a.ids ? a.ids.join(',') : (q.tipo === 'composta' ? q.partes.map(function (p) { var x = S.answers[p.id]; return x && x.ids ? x.ids[0] : ''; }).join(',') : (a && a.texto ? 'texto' : 'vazio'))),
      com_texto: !!(a && (a.outro || (q.tipo === 'texto' && a.texto))),
      segundos_tela: S.tela[q.id] || 0,
      preco_teste: q.precos ? S.preco : undefined,
      etapa: 'engajamento'
    });
    send('parcial');
  }

  nextBtn.addEventListener('click', function () {
    var q = Q[S.current];
    if (!q || S.screen !== 'q') return;
    if (q.tipo === 'multipla' && !pending.ids.length) { actionMsg.textContent = 'Marque pelo menos uma opção.'; return; }
    if (q.tipo === 'escolha' && !pending.ids.length) return;
    if (q.tipo === 'composta') {
      var falta = q.partes.filter(function (p) { return p.tipo !== 'textoCurto' && !pending.partes[p.id]; })[0];
      if (falta) { actionMsg.textContent = 'Responda: ' + falta.texto.toLowerCase() + '.'; return; }
    }
    if (q.tipo === 'escolha' || q.tipo === 'multipla') pending.outro = textBox.hidden ? pending.outro : textArea.value.trim().slice(0, 500);
    commit(q);
    advance();
  });

  back.addEventListener('click', function () {
    if (!S.history.length) return;
    stopTimer();
    render(S.history.pop());
  });

  var started = false;
  function begin() {
    if (started) return;
    started = true;
    if (!S.inicio) S.inicio = Date.now();
  }

  function advance() {
    if (S.history[S.history.length - 1] !== S.current) S.history.push(S.current);
    if (!S.gateDone && answeredCount(true) >= C.gateApos) { showGate(); return; }
    var n = nextIndex(S.current);
    if (n === -1) { finish(); return; }
    render(n);
  }

  // ---------- Gate: nome + WhatsApp depois da 3ª resposta ----------
  function showGate() {
    stopTimer();
    show('gate');
    startTimer('gate');
    register('gate');
    T.capture('lp_pq_gate_vista', { publico: C.publico, etapa: 'engajamento' });
    if (S.nome) nome.value = S.nome;
    if (S.whatsapp) phone.value = S.whatsapp;
  }
  function fieldMessage(input, text) {
    var box = input.closest('.cap-field');
    box.classList.toggle('is-invalid', !!text);
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
    box.querySelector('.cap-field__msg').textContent = text || '';
  }
  phone.addEventListener('blur', function () { if (phone.value) fieldMessage(phone, whatsappError(phone.value)); });
  [nome, phone].forEach(function (input) {
    input.addEventListener('input', function () {
      if (input.closest('.cap-field').classList.contains('is-invalid')) fieldMessage(input, input === phone ? whatsappError(phone.value) : nameError(nome.value));
    });
  });
  $('pq-gate-voltar').addEventListener('click', function () { stopTimer(); render(S.history.pop()); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var en = nameError(nome.value), ew = whatsappError(phone.value);
    fieldMessage(nome, en); fieldMessage(phone, ew);
    if (en) { nome.focus(); return; }
    if (ew) { phone.focus(); return; }
    if (form.elements.pq_hp && form.elements.pq_hp.value) { S.robo = true; }
    S.nome = nome.value.trim().replace(/\s+/g, ' ').slice(0, 80);
    S.whatsapp = nationalDigits(phone.value);
    S.gateDone = true;
    S.consentEm = S.consentEm || new Date().toISOString();
    stopTimer();
    persist();
    if (!S.metaLead) {
      S.metaLead = true;
      T.metaTrack('PesquisaContato', { content_name: 'Pesquisa 2027', content_category: C.publico }, true, S.leadEventId);
    }
    if (live && window.posthog && posthog.identify) posthog.identify('wa_55' + S.whatsapp, { nome: S.nome });
    T.capture('lp_pq_lead', { publico: C.publico, respondidas: answeredCount(true), etapa: 'conversao' }, { send_instantly: true });
    T.reachStage('deu_whatsapp');
    send('parcial');
    var n = nextIndex(S.history[S.history.length - 1]);
    if (n === -1) finish(); else render(n);
  });

  // ---------- Fim: "montando seu diagnóstico" e resultado ----------
  var D = null;
  function finish() {
    stopTimer();
    D = C.diagnostico(ativas());
    // Voltou ao link depois de terminar: mostra o resultado de novo, sem contar outra vez
    if (S.viuResultado) { showResult(); return; }
    if (RANK[S.status || 'parcial'] < 2) S.status = 'respondeu';
    persist();
    send('respondeu');
    if (!S.metaPesquisa) {
      S.metaPesquisa = true;
      var p = { content_name: 'Pesquisa 2027', publico: C.publico, frente: D.frente };
      var AT = ativas();
      Object.keys(C.perguntasMeta || {}).forEach(function (k) { var a = AT[C.perguntasMeta[k]]; p[k] = a && a.ids ? a.ids[0] : ''; });
      T.metaTrack(C.eventoMeta, p, true, S.pesquisaEventId);
      persist();
    }
    var lista = S.answers.v_lista;
    if (lista && lista.ids && lista.ids[0] === 'sim') T.capture('lp_pq_lista_espera', { conceito: S.answers.v_conceito && S.answers.v_conceito.ids ? S.answers.v_conceito.ids[0] : '', etapa: 'conversao' });
    T.capture('lp_pq_resultado', { publico: C.publico, frente: D.frente, respondidas: answeredCount(), segundos: totalSeconds(), etapa: 'conversao' });
    T.reachStage('terminou_pesquisa');
    register('resultado');
    show('montando');
    setTimeout(showResult, 2200);
  }

  function showResult() {
    D = D || C.diagnostico(ativas());
    S.viuResultado = true;
    persist();
    var r = screens.resultado;
    r.querySelector('[data-r="eyebrow"]').textContent = D.eyebrow;
    r.querySelector('[data-r="titulo"]').textContent = D.titulo;
    var txt = r.querySelector('[data-r="texto"]');
    txt.innerHTML = '';
    D.paragrafos.forEach(function (p) { txt.appendChild(el('p', null, p)); });
    var dest = r.querySelector('[data-r="destaque"]');
    dest.textContent = D.destaque || '';
    dest.hidden = !D.destaque;
    var bars = r.querySelector('[data-r="barras"]');
    bars.innerHTML = '';
    bars.hidden = !D.barras;
    (D.barras || []).forEach(function (b) {
      var row = el('div', 'pq-barra');
      row.appendChild(el('span', 'pq-barra__nome', b.nome));
      var track = el('span', 'pq-barra__trilha'); var fill = el('span', 'pq-barra__valor'); fill.style.width = b.valor + '%';
      track.appendChild(fill); row.appendChild(track);
      row.appendChild(el('span', 'pq-barra__num', String(b.valor)));
      bars.appendChild(row);
    });
    // Iscas: a do quiz e, para quem foi redirecionado, a do outro quiz também
    var mostrar = {}; mostrar[C.isca] = true;
    if (S.redirDe) mostrar[C.isca === 'termo' ? 'planilha' : 'termo'] = true;
    ['termo', 'planilha'].forEach(function (k) { var b = $('pq-isca-' + k); if (b) b.hidden = !mostrar[k]; });
    // Confirma o que a pessoa pediu no fim: conversa com a equipe (donos) ou lista de espera (vets)
    var AT = ativas(), obs = $('pq-contato');
    var sim = function (k) { return !!(AT[k] && AT[k].ids && AT[k].ids[0] === 'sim'); };
    if (obs) {
      if (sim('c_contato')) obs.textContent = 'Combinado: a equipe da Amar Saber vai te chamar no WhatsApp para conversar.';
      else if (sim('v_lista')) obs.textContent = 'Combinado: você está na lista de espera e fica sabendo primeiro, no WhatsApp, quando o material sair.';
      obs.hidden = !(sim('c_contato') || sim('v_lista'));
    }
    show('resultado');
  }

  // Navegador do Instagram / WhatsApp / Facebook: o Google pede login e trava. Mostra o aviso e o .xlsx primeiro.
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\//i.test(navigator.userAgent || '');
  Array.prototype.forEach.call(document.querySelectorAll('.pq-inapp'), function (aviso) { aviso.hidden = !inApp; });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-isca]');
    if (!a) return;
    var qual = a.dataset.isca;
    if (qual === 'planilha_link') {
      e.preventDefault();
      var url = PLANILHA + '/copy';
      var ok = function () { a.textContent = 'Link copiado. Cole no Chrome ou Safari.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copie o link:', url); });
      else prompt('Copie o link:', url);
    }
    if (S.isca.indexOf(qual) === -1) S.isca.push(qual);
    S.status = 'enviado';
    persist();
    T.capture('lp_pq_isca', { isca: qual, publico: C.publico, no_app: inApp, etapa: 'conversao' }, { send_instantly: true });
    T.reachStage('baixou_isca');
    send('enviado', true);
  });

  // ---------- Redirecionamento entre os quizzes ----------
  function redirect(alvo) {
    S.redirPara = alvo;
    stopTimer();
    persist();
    T.capture('lp_pq_redirecionado', { de: C.publico, para: alvo, etapa: 'engajamento' }, { send_instantly: true });
    var q = new URLSearchParams(location.search);
    q.delete('de'); q.delete('rid'); q.delete('refazer');
    q.set('de', C.publico); q.set('rid', S.id);
    var url = C.outro.url + '?' + q.toString();
    // Espera o envio da resposta terminar (até 1,2 s) para os dois não chegarem juntos ao n8n; depois o marcador de
    // redirecionamento vai por sendBeacon, que sai na hora e sobrevive à troca de página
    var timeout = new Promise(function (r) { setTimeout(r, 1200); });
    Promise.race([queue.then(noop, noop), timeout]).then(function () {
      beacon(payload(S.status || 'parcial'));
      setTimeout(function () { location.href = url; }, 120);
    });
  }

  // ---------- Envio ----------
  function origem() {
    if (T.origem && Object.keys(T.origem).length) return T.origem;
    // Com ?interno=1 o tracking.js fica mudo e não lê a origem: pega as UTMs do link (teste da equipe sai igual)
    var o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (params.get(k)) o[k] = params.get(k); });
    var s = (o.utm_source || '').toLowerCase();
    o.canal = s === 'ig' ? 'instagram' : /^(fb|facebook|meta)$/.test(s) ? 'meta_ads' : (s || (params.get('fbclid') ? 'meta_sem_utm' : 'direto'));
    o.campanha = o.utm_campaign;
    return o;
  }
  function payload(status) {
    var R = {}, I = {}, A = ativas();
    Object.keys(A).forEach(function (k) {
      var a = A[k];
      if (!a) return;
      if (a.ids) { R[k] = a.textos.join('; ') + (a.outro ? ': ' + a.outro : ''); I[k] = a.ids.join(','); }
      else R[k] = a.texto || '';
    });
    var fbclid = params.get('fbclid') || '';
    var q = Q[S.current];
    var d = (S.status === 'respondeu' || S.status === 'enviado') ? (D || C.diagnostico(A)) : null;
    return Object.assign({}, origem(), {
      id: S.id,
      publico: C.publico,
      seq: ++S.seq,
      status: status,
      etapa: S.screen === 'q' && q ? q.id : S.screen,
      respondidas: answeredCount(),
      nome: S.nome,
      whatsapp: S.whatsapp,
      consentimento: !!S.gateDone,
      consentimento_em: S.consentEm || '',
      consentimento_texto: S.gateDone ? CONSENT_VERSAO : '',
      preco_texto: S.precoTexto || '',
      respostas: R,
      respostas_ids: I,
      preco_teste: S.preco || '',
      isca: S.isca.join(','),
      diagnostico: d ? d.resumo : '',
      frente: d ? d.frente : '',
      redirecionado_de: S.redirDe,
      redirecionado_de_id: S.redirDeId,
      redirecionado_para: S.redirPara,
      segundos: totalSeconds(),
      segundos_tela: S.tela,
      ordem: S.ordem,
      interno: !!T.interno,
      website: S.robo ? 'robo' : undefined,
      posthog_distinct_id: (window.posthog && posthog.get_distinct_id && posthog.get_distinct_id()) || '',
      fbclid: fbclid,
      fbp: cookie('_fbp'),
      fbc: cookie('_fbc') || (fbclid ? 'fb.1.' + Date.now() + '.' + fbclid : ''),
      lead_event_id: S.leadEventId,
      pesquisa_event_id: S.pesquisaEventId,
      test_event_code: params.get('test_event_code') || '',
      pagina: location.href.split('#')[0],
      referrer: document.referrer
    });
  }
  function signature(p) { return [p.status, p.nome, p.whatsapp, p.isca, p.redirecionado_para, JSON.stringify(p.respostas)].join('|'); }

  var lastSig = '';   // último envio posto na fila (evita mandar o mesmo duas vezes)
  var okSig = '';     // último envio que o n8n confirmou (ou que o navegador aceitou por sendBeacon)
  var queue = Promise.resolve();
  var retryTimer = null;
  // Envio que falhou fica guardado e sai de novo: 10 s, 30 s, 90 s, quando a rede voltar e na próxima visita
  function flushPending(espera) {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(function () {
      var body = load(KEY_PENDENTE);
      if (!body) return;
      queue = queue.then(function () { return post(body); }).then(function () {
        if (load(KEY_PENDENTE) === body) drop(KEY_PENDENTE);
      }, function () { if (espera < 90000) flushPending(espera * 3); });
    }, espera);
  }
  window.addEventListener('online', function () { flushPending(500); });
  function post(body) {
    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = controller && setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
    // text/plain: requisição "simples", sem preflight de CORS. O n8n lê o JSON do corpo.
    return fetch(WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: body, keepalive: body.length < 60000, signal: controller ? controller.signal : undefined })
      .then(function (res) { clearTimeout(timer); if (!res.ok) throw new Error('http_' + res.status); }, function (err) { clearTimeout(timer); throw err; });
  }
  function send(status, force) {
    var st = RANK[S.status] > RANK[status] ? S.status : status; // nunca manda status menor que o já alcançado
    var p = payload(st);
    var sig = signature(p);
    if (!force && sig === lastSig) { S.seq--; return queue; }
    lastSig = sig;
    persist();
    var body = JSON.stringify(p);
    save(KEY_PENDENTE, body);
    var ok = function () { okSig = sig; if (load(KEY_PENDENTE) === body) drop(KEY_PENDENTE); };
    queue = queue.then(function () { return post(body); }).then(ok, function () {
      return post(body).then(ok, function (err) {
        T.capture('lp_pq_falha_envio', { motivo: String(err && err.message || err), publico: C.publico, etapa: 'engajamento' });
        flushPending(10000);
      });
    });
    return queue;
  }
  function beacon(p) {
    lastSig = signature(p);
    var sigB = lastSig;
    persist();
    var body = JSON.stringify(p);
    save(KEY_PENDENTE, body);
    var ok = false;
    try { ok = navigator.sendBeacon && navigator.sendBeacon(WEBHOOK, new Blob([body], { type: 'text/plain;charset=UTF-8' })); } catch (e) {}
    if (ok) { drop(KEY_PENDENTE); okSig = sigB; }
    else { try { fetch(WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: body, keepalive: true }); } catch (e) {} }
  }
  // Saiu da página: sendBeacon chega mesmo com a página indo embora
  function sendOnExit() {
    if (!S.status) return;
    stopTimer();
    // Texto digitado e ainda não confirmado também vale
    var q = Q[S.current];
    if (S.screen === 'q' && q && !textBox.hidden && textArea.value.trim()) {
      if (q.tipo === 'texto') S.answers[q.id] = { texto: textArea.value.trim().slice(0, 1500) };
    }
    var p = payload(S.status);
    var sig = signature(p);
    // Só pula se o último estado já chegou e não há envio pendente; senão manda tudo de novo (o n8n fica com o seq maior)
    if (sig === okSig && !load(KEY_PENDENTE)) { S.seq--; persist(); if (S.screen === 'q' && q) startTimer(q.id); return; }
    beacon(p);
    if (S.status === 'parcial') T.capture('lp_pq_parcial', { publico: C.publico, ultima_pergunta: q ? q.id : '', respondidas: answeredCount(true), etapa: 'engajamento' }, { transport: 'sendBeacon' });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') sendOnExit();
    else if (S.screen === 'q' && Q[S.current]) startTimer(Q[S.current].id);
  });
  window.addEventListener('pagehide', sendOnExit);

  // ---------- Início ----------
  // Envio que não chegou na visita anterior sai agora (o n8n descarta se já tiver um seq maior)
  var pend = load(KEY_PENDENTE);
  if (pend) post(pend).then(function () { if (load(KEY_PENDENTE) === pend) drop(KEY_PENDENTE); }, function () { flushPending(10000); });

  $('pq-comecar').addEventListener('click', function () {
    T.capture('lp_pq_inicio', { publico: C.publico, redirecionado: !!S.redirDe, etapa: 'engajamento' });
    T.reachStage('iniciou_pesquisa');
    var n = nextIndex(-1);
    render(n);
  });

  // Textareas com texto livre ficam mascaradas no Clarity
  textArea.setAttribute('data-clarity-mask', 'True');
  nome.setAttribute('data-clarity-mask', 'True');
  phone.setAttribute('data-clarity-mask', 'True');

  if (S.viuResultado || S.screen === 'resultado' || S.screen === 'montando') { finish(); return; }
  if (S.screen === 'gate') { showGate(); return; }
  if (S.screen === 'q' && S.current >= 0 && Q[S.current]) {
    T.capture('lp_pq_retomou', { publico: C.publico, pergunta_id: Q[S.current].id, etapa: 'engajamento' });
    render(S.current);
    return;
  }
  // Redirecionado: pula a abertura (a pessoa já começou no outro quiz)
  if (S.redirDe) { $('pq-comecar').click(); return; }
  show('intro');
})();
