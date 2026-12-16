# Pesquisa 2027 — quizzes de pesquisa de público (veterinários × donos de clínica)

Dois quizzes para decidir **que produto criar, para quem, em que formato, a que preço e em que ordem** na esteira de
direct response de 2027. Cada quiz troca uma isca por cerca de 4 a 5 minutos de respostas. Distribuição: comunidade dos
compradores, Grupos VIP e Instagram/TikTok da Maria e da Belle.

| | Veterinários e estudantes | Donos e sócios de clínica |
|---|---|---|
| Página | `black.amarsaber.com.br/pesquisa-vet/` | `black.amarsaber.com.br/pesquisa-clinica/` |
| Isca | Termo de autorização cirúrgica (Word + PDF) | Planilha de fluxo de caixa da clínica (Google Planilhas / Excel) |
| Abertura (a dor que a isca resolve) | "Tutor dizendo que ninguém avisou do risco?" | "Sua clínica fatura, mas no fim do mês não sobra?" |
| Telas | 18 (+2 para quem quer abrir clínica) | 17 (ramo "vou abrir" substitui 2–10 e 16) |
| Perguntas (fonte da verdade) | `assets/js/pesquisa-vet.js` | `assets/js/pesquisa-clinica.js` |
| Aba da planilha | **Vets** | **Donos** |

Motor comum: `assets/js/pesquisa.js` (telas, envio a cada resposta, rastreamento). Visual: `assets/css/pesquisa.css`
(sobre `teste.css` e `live.css`). Eventos: [RASTREAMENTO.md](RASTREAMENTO.md#pesquisa-2027-pesquisa-vet-e-pesquisa-clinica).

## Links para divulgar

Use sempre os links curtos (cada um é uma pasta que redireciona com as UTMs; parâmetros extras, como o `fbclid` do
Instagram, seguem junto). Todos com `utm_campaign=pesquisa_2027`.

| Onde | Quiz vet (termo) | Quiz donos (planilha) |
|---|---|---|
| Maria · bio do Instagram | `black.amarsaber.com.br/pv-maria-bio` | `black.amarsaber.com.br/pc-maria-bio` |
| Maria · story do Instagram | `black.amarsaber.com.br/pv-maria-story` | `black.amarsaber.com.br/pc-maria-story` |
| Maria · bio do TikTok | `black.amarsaber.com.br/pv-maria-tiktok` | `black.amarsaber.com.br/pc-maria-tiktok` |
| Belle · bio do Instagram | `black.amarsaber.com.br/pv-belle-bio` | `black.amarsaber.com.br/pc-belle-bio` |
| Belle · story do Instagram | `black.amarsaber.com.br/pv-belle-story` | `black.amarsaber.com.br/pc-belle-story` |
| Belle · bio do TikTok | `black.amarsaber.com.br/pv-belle-tiktok` | `black.amarsaber.com.br/pc-belle-tiktok` |
| Comunidade dos compradores (WhatsApp) | `black.amarsaber.com.br/pv-comunidade` | `black.amarsaber.com.br/pc-comunidade` |
| Grupos VIP (WhatsApp) | `black.amarsaber.com.br/pv-vip` | `black.amarsaber.com.br/pc-vip` |
| Convite 1 a 1 (Ana / Heid) para donos e mentorados | — | `black.amarsaber.com.br/pc-ana`, `black.amarsaber.com.br/pc-heid` |

- UTMs: Instagram `utm_source=instagram&utm_medium=bio|story`; TikTok `utm_source=tiktok&utm_medium=bio`; comunidade
  `utm_source=whatsapp&utm_medium=comunidade_compradores`; VIP `utm_source=whatsapp&utm_medium=grupo_vip`; Ana/Heid
  `utm_source=vendedor&utm_medium=whatsapp_1a1`. `utm_content=<perfil>-<vet|clinica>`.
- **Story no singular** (`story`): `stories` aciona o aviso "veio da live" na LP (regra do repositório).
- Para separar um story de outro, acrescente a data no `utm_content` do link completo: `utm_content=maria-vet-2026-12-18`.
  A planilha continua mostrando "Maria · Instagram story".
- Quem marca no quiz vet que é dono(a) vai para o quiz de donos (e vice-versa) levando as UTMs e o ID de origem; quem foi
  redirecionado recebe **as duas iscas**.

## Iscas

- **Termo:** `assets/iscas/termo-autorizacao-cirurgica.docx` e `.pdf` (anonimizado: sem CPF, nomes, códigos, endereço,
  logo e razão social; cessionários do Anexo II viraram [NOME DA CLÍNICA]; campo do veterinário responsável/CRMV).
  Rodapé de modelo de referência (adapte com a assessoria jurídica e confira as normas do CFMV). A abertura não promete
  proteção jurídica: o termo mantém cláusulas de exoneração ampla, que o CDC (art. 51) pode considerar abusivas.
- **Planilha:** Google Planilhas "Fluxo de caixa da clínica veterinária · Amar Saber"
  (`1rDfOChXAyP8AATqEimb38D7GvrpnFp2tqMD5RyFqdFk`, leitor com o link). Abas Como usar, Lançamentos, Resumo mensal (DRE,
  indicadores, 2 gráficos), Por categoria, Categorias (34, com tipo e classificação), Configurações. Entregue de 3 jeitos,
  porque o Google pede login no navegador do Instagram/WhatsApp: **.xlsx** (`/export?format=xlsx`), **cópia no Google**
  (`/copy`) e **copiar o link** (com o aviso "abra no Chrome ou Safari", que só aparece no navegador dos apps).
  Para mudar a planilha, edite a original: os links continuam iguais.

## Para onde vão as respostas

```
página ──(cada resposta, text/plain)──▶ n8n "AS · Pesquisa 2027 · Entrada" ──▶ Data Table "AS · Pesquisa 2027"
                                                     │                                   │ (a cada 2 min)
                                                     └─▶ API de Conversões (2 pixels)     ▼
                                                                         n8n "AS · Pesquisa 2027 · Planilha"
                                                                                         │
                                                         Google Sheets "Pesquisa 2027 – Amar Saber (respostas dos quizzes)"
                                                                         abas Vets · Donos · Resumo
```

- **Entrada** (`QbUdWv4Nm3eoK851`, webhook `POST /webhook/as-pesquisa-2027`, CORS só para black.amarsaber.com.br,
  robôs por user agent bloqueados): descarta robôs (campo escondido `website`) e envios vazios, normaliza o WhatsApp
  (DDD válido), monta a origem legível e grava. Cada envio traz **todas** as respostas até ali e um `seq` crescente:
  - envio com `seq` menor ou igual ao guardado é ignorado (um envio atrasado nunca apaga dado novo);
  - linha existente é atualizada **só onde `seq` < este seq** (condicional no banco: dois envios simultâneos não se atropelam);
  - status nunca regride (`parcial` < `respondeu` < `enviado`);
  - o webhook responde ao navegador **depois** de gravar, então a fila do navegador manda um envio de cada vez;
  - 1,5 s depois, uma reconferência regrava a versão mais nova se um envio antigo tiver chegado junto.
- **Planilha** (`fItQQqnLPyvwsQyG`, a cada 2 min, **único gravador** do Sheets, que teve disputa de linha na Black):
  linhas com `sincronizado = false` → aba Vets ou Donos ("append or update" pela coluna **ID**), em RAW (texto que começa
  com "=" não vira fórmula). Para reescrever tudo, marque `sincronizado = false` na Data Table.
- **Planilha de respostas:** `17loMCB7_pq3ergq7BYtMzTeAuTnncpVB5N88zt01Kss` (privada, no Drive da conta; editora: a conta
  de serviço do n8n). Aba **Resumo** com fórmulas: visão geral (começaram, deixaram WhatsApp, terminaram, % que terminou,
  mediana de minutos, redirecionados), contagem por resposta de cada pergunta fechada e **teste de preço** (viram / Sim /
  Talvez / Não / % Sim por preço). Linhas internas (`Interno = sim`) ficam fora do Resumo.
- **Status:** `parcial` = respondeu pelo menos uma pergunta; `respondeu` = chegou ao fim (viu o diagnóstico);
  `enviado` = tocou num botão da isca. **Isca** lista os botões tocados (`termo_docx`, `termo_pdf`, `planilha_xlsx`,
  `planilha_copia`, `planilha_link`).
- **Quem volta ao link** continua de onde parou (estado no navegador). Quem terminou vê o resultado e as iscas de novo.
  `?refazer=1` começa do zero.

## Regras de decisão (fechadas antes de divulgar)

- **Amostra mínima:** 150 respostas **completas** de vets (Status `respondeu` ou `enviado`). Donos: o que vier; os canais
  são sobretudo de estudantes, então o quiz de donos deve ficar abaixo de 50. Para compensar: convites 1 a 1 pelos links
  da Ana e da Heid e 8 a 10 conversas de 20 min com quem marcar "Sim" em "Quer conversar com a equipe".
- **Front (tráfego frio):** dor (pergunta 4) com **≥ 25%** de citação entre formados há menos de 3 anos **e** **≥ 30%** de
  "Sim" no teste de preço em algum dos 4 tickets **e** conceito (pergunta 6) entre os 2 mais votados. A validação final é
  por anúncio (teste de criativo com página de captura), não pela pesquisa.
- **Upsell / order bump:** a 2ª dor e o conceito; formato (7 vet / 14 donos); forma de pagamento real (proporção Pix ×
  cartão das vendas da Black na Yampi/Kiwify) cruzada com a pergunta do cartão. Pix mata o upsell de 1 clique.
- **Backend:** vets com "Abrir clínica" + prazo + capital = ponte para a mentoria de 6 meses (R$ 7 mil); donos: maior valor
  já pago (12) + faturamento + formato + quem decide = 6 × 12 meses (R$ 20 mil) / mastermind; "Sim" para conversar = comercial.
- **Qualidade:** exclua quem respondeu rápido demais (coluna "Segundos por tela": menos de ~2 s nas perguntas de lista);
  linhas com "Foi para o quiz…" não contam no público de origem; comprador × não comprador sai do cruzamento do WhatsApp
  com a base de vendas e da UTM da comunidade. "Ordem das opções" permite checar viés de posição.
- **Lista de espera (pergunta 18 vet):** quem marca "Sim" é demanda real por conceito (teste seco).
- **Teste de preço é monádico:** cada pessoa vê **um** preço sorteado entre R$ 47, 97, 197 e 297 (coluna "Preço testado").
  Compare % de "Sim" entre os preços, nunca o "Sim" absoluto (disposição declarada é sinal fraco; o comportamento passado,
  "Investiu em 12 meses" e "Maior valor já pago", é sinal forte).

## Diagnóstico mostrado no fim (calculado só pelas respostas)

- **Vet:** fase pela pergunta 2 (estudante = Base; estágio/residência ou < 1 ano = Primeiros plantões; 1–3 anos =
  Consolidação; 3 anos ou mais = Construção) + prioridade pela dor (pergunta 4).
- **Donos:** 3 frentes de 0 a 100. Dinheiro = 60% do que sabe hoje (pergunta 6) + 40% de onde controla (8); Equipe e
  tempo = quanto ainda atende (5), com piso de 50 em clínica de até 3 pessoas (4); Clientes = sabe quantos voltaram (7).
  Mostra a frente mais fraca. Faturamento não entra. Ramo "vou abrir": prontidão = peças que já tem (ponto, sócio,
  capital, plano) de 4.
- Vai para a planilha na coluna Diagnóstico e, como `frente`, no evento da Meta.

## Antes de divulgar

1. **Campanhas que otimizam em `Lead`:** o quiz manda `Lead` (com `content_name = Pesquisa 2027`) nos pixels
   1393732806282634 e 1701576724241276. Se alguma campanha ativa otimiza em `Lead` genérico, troque por conversão
   personalizada que exclua `content_name = Pesquisa 2027` (ou peça para tirar o Lead do quiz). Anote as datas da
   divulgação para descontar na leitura do custo por lead.
2. **Apagar as linhas de teste:** na Data Table "AS · Pesquisa 2027", linhas com `pid` começando com `teste-` e as de
   `interno = true`; nas abas Vets e Donos, as linhas com Interno = sim.
3. Testar no celular com `?interno=1` nos dois quizzes, inclusive dentro do navegador do Instagram (baixar o .xlsx e o
   .docx).
4. Meta: `?test_event_code=CÓDIGO` (aba Testar eventos) vai também no envio do servidor.

## Testar

- `/pesquisa-vet/?interno=1` e `/pesquisa-clinica/?interno=1`: grava com Interno = sim (fica fora do Resumo) e não manda
  nada à Meta nem ao PostHog. `?refazer=1` zera o estado do navegador.
- No computador o webhook só aceita a origem black.amarsaber.com.br (CORS): teste no site publicado.
