// Lista de espera do Guia (página inicial desde 03/12/2026, depois que o lote da Black esgotou).
// Nome, e-mail e WhatsApp → n8n "AS · Lista de espera Guia → Google Sheets + CAPI" → aba "Lista de espera · Guia"
// da planilha Leads · Black – Amar Saber, com a origem (perfil, bio/story, anúncio) e o Lead na API de Conversões.
// O Lead do navegador usa o mesmo event_id do servidor, para a Meta deduplicar. Eventos: RASTREAMENTO.md.
(function () {
  'use strict';

  var CONFIG = {
    webhook: 'https://n8n.automato.pro/webhook/as-guia-lista-espera',
    timeoutMs: 8000,
    contentName: 'Lista de espera Guia'
  };

  var form = document.getElementById('form-espera');
  if (!form) return;

  var noop = function () {};
  var T = window.asTracking || { capture: noop, metaTrack: noop, reachStage: noop, origem: {}, pixels: [],
    eventId: function (n) { return n + '_' + Date.now().toString(36); } };

  var fields = { nome: form.elements.nome, email: form.elements.email, whatsapp: form.elements.whatsapp };
  var button = form.querySelector('button[type="submit"]');
  var buttonText = button.textContent;
  var sucesso = document.getElementById('espera-ok');

  // ---------- Helpers ----------
  function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function digits(v) { return String(v || '').replace(/\D/g, ''); }
  function cookie(name) {
    var m = document.cookie.match('(?:^|; )' + name + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : '';
  }

  // ---------- WhatsApp: máscara (31) 99999-9999 ----------
  function nationalDigits(v) {
    var d = digits(v);
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); // colou com +55
    return d.slice(0, 11);
  }
  function maskPhone(v) {
    var d = nationalDigits(v);
    if (d.length <= 2) return d.length ? '(' + d : '';
    var rest = d.slice(2);
    var split = d.length === 11 ? 5 : 4;
    return '(' + d.slice(0, 2) + ') ' + (rest.length > split ? rest.slice(0, split) + '-' + rest.slice(split) : rest);
  }
  fields.whatsapp.addEventListener('input', function () { fields.whatsapp.value = maskPhone(fields.whatsapp.value); });

  // ---------- Validação ----------
  var DDDS = ('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 ' +
    '51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99').split(' ');
  // Erros comuns de digitação no domínio: sugere a correção, sem bloquear
  var DOMINIOS = { 'gmal.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gmail.com.br': 'gmail.com', 'gmai.com': 'gmail.com',
    'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com',
    'hotmail.co': 'hotmail.com', 'outlok.com': 'outlook.com', 'yaho.com': 'yahoo.com', 'icloud.co': 'icloud.com' };

  var RULES = {
    nome: function (v) {
      v = v.trim();
      if (!v) return ['vazio', 'Digite seu nome.'];
      if ((v.match(/\p{L}/gu) || []).length < 2) return ['curto', 'Digite seu nome completo.'];
      return null;
    },
    email: function (v) {
      v = v.trim().toLowerCase();
      if (!v) return ['vazio', 'Digite seu e-mail.'];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return ['formato', 'Confira o e-mail, ex.: nome@gmail.com.'];
      return null;
    },
    whatsapp: function (v) {
      var d = nationalDigits(v);
      if (!d) return ['vazio', 'Digite seu WhatsApp com DDD.'];
      if (d.length < 10) return ['curto', 'Faltam números. Use DDD + número, ex.: (31) 99999-9999.'];
      if (DDDS.indexOf(d.slice(0, 2)) === -1) return ['ddd', 'Esse DDD não existe. Confira os 2 primeiros números.'];
      if (d.length === 11 && d[2] !== '9') return ['formato', 'Celular com 11 números começa com 9 depois do DDD.'];
      return null;
    }
  };

  function fieldBox(input) { return input.closest('.cap-field'); }
  function setMessage(input, text, hint) {
    var box = fieldBox(input);
    var msg = box.querySelector('.cap-field__msg');
    box.classList.toggle('is-invalid', !!text && !hint);
    msg.classList.toggle('cap-field__msg--hint', !!hint);
    input.setAttribute('aria-invalid', text && !hint ? 'true' : 'false');
    msg.textContent = text || '';
  }
  function emailHint() {
    var v = fields.email.value.trim().toLowerCase();
    var dom = v.split('@')[1];
    if (!dom || !DOMINIOS[dom]) return;
    var certo = v.split('@')[0] + '@' + DOMINIOS[dom];
    setMessage(fields.email, 'Você quis dizer ', true);
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = certo + '?';
    b.addEventListener('click', function () {
      fields.email.value = certo;
      setMessage(fields.email, '');
      T.capture('lp_form_email_corrigido', { dominio: dom, etapa: 'intencao' });
    });
    fieldBox(fields.email).querySelector('.cap-field__msg').appendChild(b);
  }

  function check(name) {
    var error = RULES[name](fields[name].value);
    setMessage(fields[name], error ? error[1] : '');
    if (!error && name === 'email') emailHint();
    return error;
  }

  Object.keys(fields).forEach(function (name) {
    var input = fields[name];
    input.addEventListener('blur', function () { if (input.value.trim()) check(name); });
    input.addEventListener('input', function () { if (fieldBox(input).classList.contains('is-invalid')) check(name); });
  });

  // ---------- Início do formulário (primeira tecla) e onde a pessoa parou ----------
  var started = false;
  var startedAt = 0;
  var tocados = {};
  form.addEventListener('input', function (e) {
    if (e.target && e.target.name) tocados[e.target.name] = true;
    if (started) return;
    started = true;
    startedAt = Date.now();
    T.capture('lp_form_inicio', { campo: e.target && e.target.name, etapa: 'intencao' });
    T.reachStage('iniciou_form');
  });
  // Saiu da página depois de começar e sem enviar: quais campos chegou a preencher
  window.addEventListener('pagehide', function () {
    if (!started || form.dataset.enviado) return;
    T.capture('lp_form_abandono', {
      campos: Object.keys(tocados).join(','),
      segundos: Math.round((Date.now() - startedAt) / 1000),
      etapa: 'intencao'
    }, { transport: 'sendBeacon' });
  });

  // ---------- Envio ----------
  function post(payload) {
    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = controller && setTimeout(function () { controller.abort(); }, CONFIG.timeoutMs);
    // text/plain: requisição "simples", sem preflight de CORS. O n8n lê o JSON do corpo.
    return fetch(CONFIG.webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(payload),
      keepalive: true,
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error('http_' + res.status);
    }, function (err) {
      clearTimeout(timer);
      throw new Error(err && err.name === 'AbortError' ? 'timeout' : 'rede');
    });
  }
  function postWithRetry(payload) { return post(payload).catch(function () { return post(payload); }); }

  function mostrarSucesso(nome) {
    form.hidden = true;
    var nota = document.querySelector('[data-espera-nota]');
    if (nota) nota.hidden = true;
    sucesso.querySelector('[data-nome]').textContent = nome.split(' ')[0];
    sucesso.hidden = false;
    sucesso.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (button.disabled) return;

    var errors = [];
    Object.keys(fields).forEach(function (name) {
      var error = RULES[name](fields[name].value);
      setMessage(fields[name], error ? error[1] : '');
      if (error) errors.push({ campo: name, motivo: error[0] });
    });
    if (errors.length) {
      fields[errors[0].campo].focus();
      errors.forEach(function (err) { T.capture('lp_form_erro', { campo: err.campo, motivo: err.motivo, etapa: 'intencao' }); });
      return;
    }

    var nome = fields.nome.value.trim().replace(/\s+/g, ' ');
    // Robô preencheu o campo escondido: finge sucesso e não envia nada.
    if (form.elements.website.value) { mostrarSucesso(nome); return; }
    form.dataset.enviado = '1';

    var email = fields.email.value.trim().toLowerCase();
    var whatsapp = nationalDigits(fields.whatsapp.value);
    var eventId = T.eventId('Lead');
    var distinctId = (window.posthog && posthog.get_distinct_id && posthog.get_distinct_id()) || '';
    var sent = load('as_espera') || [];
    var repeated = sent.indexOf(whatsapp) !== -1;

    var params = new URLSearchParams(location.search);
    var fbclid = params.get('fbclid') || '';
    var fbc = cookie('_fbc') || (fbclid ? 'fb.1.' + Date.now() + '.' + fbclid : '');

    // T.origem: utm_*, canal, campanha/conjunto/anúncio (nome e ID) e posicionamento, lidos pelo tracking.js
    // (com o último toque não direto dos últimos 7 dias, igual à UTMify).
    // Com ?interno=1 o tracking.js fica mudo e não lê a origem: pega as UTMs do link para o teste da equipe sair igual.
    var origem = T.origem && Object.keys(T.origem).length ? T.origem : (function () {
      var o = {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (params.get(k)) o[k] = params.get(k); });
      var s = (o.utm_source || '').toLowerCase();
      o.canal = s === 'ig' ? 'instagram' : /^(fb|facebook|meta)$/.test(s) ? 'meta_ads' : (s || (fbclid ? 'meta_sem_utm' : 'direto'));
      o.campanha = o.utm_campaign;
      return o;
    })();

    var payload = Object.assign({}, origem, {
      nome: nome,
      email: email,
      whatsapp: whatsapp,
      consentimento: true, // o texto de aceite está junto do botão
      event_id: eventId,
      repetido: repeated,
      interno: !!T.interno,
      fbclid: fbclid,
      fbp: cookie('_fbp'),
      fbc: fbc,
      posthog_distinct_id: distinctId,
      pagina: location.href.split('#')[0],
      referrer: document.referrer,
      test_event_code: params.get('test_event_code') || ''
    });

    button.disabled = true;
    button.textContent = 'ENVIANDO...';

    postWithRetry(payload).then(function () {
      if (!repeated) {
        // Advanced matching: a Meta faz o hash no navegador.
        var userData = { ph: '55' + whatsapp, em: email, fn: nome.split(' ')[0].toLowerCase() };
        if (distinctId) userData.external_id = distinctId;
        T.pixels.forEach(function (id) { if (window.fbq) fbq('init', id, userData); });
        T.metaTrack('Lead', { content_name: CONFIG.contentName }, false, eventId);
        sent.push(whatsapp);
        save('as_espera', sent);
      }
      // Mesmo id da captura e do teste: a pessoa é a mesma no PostHog por todas as entradas.
      if (window.posthog && posthog.identify) posthog.identify('wa_55' + whatsapp, { nome: nome, whatsapp: whatsapp, email: email, lista_espera_guia: true });
      T.capture('lp_lead', { lista: 'espera_guia', repetido: repeated, etapa: 'conversao' }, { send_instantly: true });
      T.reachStage('virou_lead');
      if (window.clarity) clarity('upgrade', 'virou_lead');
      mostrarSucesso(nome);
    }, function (err) {
      // n8n fora do ar: o cadastro fica no PostHog (lp_lead_falha, com os dados) para lançar na planilha depois.
      T.capture('lp_lead_falha', { lista: 'espera_guia', motivo: err.message, nome: nome, email: email, whatsapp: whatsapp, etapa: 'conversao' }, { send_instantly: true });
      mostrarSucesso(nome);
    }).then(function () {
      button.disabled = false;
      button.textContent = buttonText;
    });
  });
})();
