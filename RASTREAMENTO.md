# Plano de rastreamento — LP Black Friday (black.amarsaber.com.br)

Tudo que a página mede, onde cada dado cai e como usar. O código fica em `assets/js/tracking.js`.

## Quem faz o quê

| Ferramenta | Conta | Papel | Não usar para |
|---|---|---|---|
| **Meta Pixel** `1393732806282634` (novo) + `1701576724241276` (antigo) | cliente | Otimizar anúncios e criar públicos | Medir venda real (PIX gerado conta como Purchase) |
| **Yampi** (checkout) | cliente | InitiateCheckout, AddPaymentInfo, Purchase — navegador + API de Conversões | — |
| **UTMify** (dashboard "Amar Saber") | Automato | **Venda paga e ROAS real** por campanha/anúncio (webhook Yampi) | Comportamento na página |
| **PostHog** (projeto 685982, plano grátis) | cliente | Funil da página, origem, engajamento | Gravações, cliques, heatmap |
| **Clarity** `z2xmncb9r0` | Automato | Gravações, heatmap, rage/dead clicks, performance | Contagem e funil |

Regra de ouro: **decidir verba pela UTMify** (venda paga); usar Meta para otimização; PostHog e Clarity
para entender *por que* a página converte ou não.

## Eventos (categorizados por etapa)

Todo evento do PostHog leva a propriedade `etapa` e todas as propriedades de origem (abaixo).

| Etapa | Evento PostHog / Clarity | Quando | Propriedades | Meta (os 2 pixels) |
|---|---|---|---|---|
| chegada | `$pageview` (automático) | abriu a página | — | `PageView` |
| chegada | `$pageleave` (automático) | saiu | tempo e % máx. de rolagem | — |
| engajamento | `lp_secao_vista` | seção ficou 1 s no meio da tela | `secao` (hero, dores, metodo, identidade, o-que-e, provas, autoras, oferta, faq, fechamento), `ordem` 1–10 (metodo e identidade entraram em 09/11: antes, `ordem` ia de 1 a 8) | — |
| engajamento | `lp_engajado` | 30 s com a aba visível | `segundos` | `EngagedVisit` (personalizado) |
| engajamento | `lp_video_play` | clicou na capa do vídeo | — | `VideoPlay` (personalizado) |
| engajamento | `lp_video_progresso` | assistiu 25/50/75/95% (vídeo de 13 min) | `percentual` | `VideoProgress` {percentual} |
| engajamento | `lp_faq_aberto` | abriu pergunta do FAQ | `pergunta` | — |
| intenção | `lp_cta_clique` | botão que rola até a oferta | `posicao` (hero, metodo, provas, barra = barra fixa do celular; até 09/11 também dores e fechamento) | — |
| intenção | `lp_oferta_vista` | 30% da seção de preço na tela | `valor`, `segundos_ate_oferta` | `ViewContent` (R$ 497) |
| intenção | `whatsapp_clique` | link do WhatsApp | — | `Contact` |
| intenção | `lp_checkout` | botão de compra (vai pra Yampi) | `valor`, `segundos_na_pagina`, `posicao` (desde 09/11: oferta ou fechamento; no teste, oferta ou final; vazio no downsell) | `ClickCheckout` (personalizado) |
| checkout | — (Yampi) | entrou no checkout | — | `InitiateCheckout` |
| checkout | — (Yampi) | escolheu pagamento (repete a cada troca) | — | `AddPaymentInfo` |
| compra | — (Yampi) | **pedido criado** (PIX gerado conta) | — | `Purchase`, `Purchase - pix`, `Purchase - New client` |
| compra | — (UTMify) | **pedido pago** | — | — |

Todo evento da Meta leva `eventID` (deduplica se o mesmo evento chegar também por servidor).

**Quem veio da live ou do grupo:** com `utm_medium=grupo_vip` ou `stories`, ou `utm_campaign` com `live`, o
`venda.js` muda a pílula do hero ("Você veio da live…" com `stories` ou campanha `live`; "Você veio do Grupo VIP…"
nos outros links do grupo) e registra `origem_live: true` na sessão do PostHog: vai em todo evento daquela visita. Filtre `lp_checkout` por `origem_live` para comparar a conversão de quem veio da live.

**Reta final (`assets/js/venda.js`):** até 26/11 a LP mostra o selo "lote limitado"; de 27/11, 00h, os contadores
até 30/11, 23h59. Para ver outra data: `?previa=1&data=2026-11-28&interno=1` (sem `previa=1`, `data` é ignorado).

## Origem do visitante (propriedades em todo evento do PostHog e tags no Clarity)

O último toque com UTM/fbclid fica guardado 7 dias (mesmo prazo da UTMify). Visita direta não apaga
uma origem recente; voltar do checkout também não conta como nova origem.

| Propriedade | De onde vem | Exemplo |
|---|---|---|
| `canal` | `utm_source` / fbclid / referrer | `meta_ads`, `instagram`, `whatsapp`, `email`, `meta_sem_utm`, `busca_organica`, `social_organico`, `referencia`, `direto`, `teste` |
| `campanha`, `campanha_id` | `utm_campaign` = `nome\|id` | `BF Guia`, `1202…` |
| `conjunto`, `conjunto_id` | `utm_medium` = `nome\|id` | `Publico Frio`, `1202…` |
| `anuncio`, `anuncio_id` | `utm_content` = `nome\|id` | `Video1`, `1202…` |
| `posicionamento` | `utm_term` | `Instagram_Reels` |
| `tem_fbclid` | fbclid na URL | `true` |
| `meta_auto_utm` | clique com os parâmetros automáticos da Meta no Instagram (abaixo) | `true` / `false` |
| `utm_*` | brutos, como vieram | — |

**Parâmetros automáticos da Meta no Instagram:** parte dos cliques dos anúncios chega com
`utm_source=ig&utm_medium=paid&utm_campaign=<id da campanha>&utm_term=<id do conjunto>&utm_content=<id do anúncio>`,
sem o modelo de UTMs. O `tracking.js` trata esse clique como `canal = meta_ads`, preenche `campanha_id`,
`conjunto_id` e `anuncio_id` e busca o nome da campanha e do anúncio em `CONFIG.metaNomes` (anúncio novo: inclua
o ID lá; sem isso ele aparece só pelo ID). `posicionamento = instagram_auto` e `meta_auto_utm = true`.
Nomes com `+` no lugar do espaço viram espaço, e macro sem substituir (`{{ad.name}}`) fica vazia.

**Robôs da Meta:** a revisão de anúncios abre a página com a URL codificada duas vezes (`%255B`), de data centers
fora do Brasil. O filtro de contas de teste do PostHog exclui `$current_url` com `%255B`.

Clarity recebe ainda a tag `etapa_max` (`engajou` → `viu_oferta` → `clicou_checkout`) e o
**Custom user ID = distinct_id do PostHog** (achar no Clarity a gravação de quem aparece no PostHog).

## Lista de espera do Guia (página inicial desde 03/12/2026)

O lote da Black esgotou em 30/11 e a página inicial (`index.html`) virou a lista de espera do próximo lote: nome,
e-mail e WhatsApp. O cadastro vai para o n8n **AS · Lista de espera Guia → Google Sheets + CAPI** (webhook
`as-guia-lista-espera`), que grava na aba **Lista de espera · Guia** da planilha **Leads · Black – Amar Saber** e envia
o `Lead` aos 2 pixels pela API de Conversões, com o mesmo `event_id` do navegador. Formulário: `assets/js/espera.js`.

### Links de cada perfil (bio e story)

| Perfil | Onde | Link |
|---|---|---|
| Maria | Bio do Instagram | `https://black.amarsaber.com.br/?utm_source=instagram&utm_medium=bio&utm_campaign=lista_espera&utm_content=maria` |
| Maria | Story do Instagram | `https://black.amarsaber.com.br/?utm_source=instagram&utm_medium=story&utm_campaign=lista_espera&utm_content=maria` |
| Maria | Bio do TikTok | `https://black.amarsaber.com.br/?utm_source=tiktok&utm_medium=bio&utm_campaign=lista_espera&utm_content=maria` |
| Belle | Bio do Instagram | `https://black.amarsaber.com.br/?utm_source=instagram&utm_medium=bio&utm_campaign=lista_espera&utm_content=belle` |
| Belle | Story do Instagram | `https://black.amarsaber.com.br/?utm_source=instagram&utm_medium=story&utm_campaign=lista_espera&utm_content=belle` |
| Belle | Bio do TikTok | `https://black.amarsaber.com.br/?utm_source=tiktok&utm_medium=bio&utm_campaign=lista_espera&utm_content=belle` |

- **Links curtos (03/12)**, para quando o Instagram recusa o link longo na bio: `black.amarsaber.com.br/maria-bio`,
  `/maria-story`, `/maria-tiktok`, `/belle-bio`, `/belle-story`, `/belle-tiktok`. Cada um é uma pasta com um
  `index.html` que redireciona para a página inicial com as UTMs da tabela acima: o resultado na planilha é o mesmo.
- **Vendedoras (04/12), para mandar no WhatsApp 1:1:** `black.amarsaber.com.br/ana` e `black.amarsaber.com.br/heid`
  (`utm_source=vendedor&utm_medium=whatsapp_1a1&utm_campaign=lista_espera&utm_content=ana|heid`). Para a coluna
  Origem mostrar "Ana · WhatsApp 1:1", falta incluir `ana` e `heid` em `PERFIS` no n8n; até lá a linha sai com canal
  `vendedor` e o nome no `utm_content`.
- **Formação para a Mariana (18/12):** `black.amarsaber.com.br/mariana-formacao` leva direto ao checkout da Kiwify da
  Formação Completa (`pay.kiwify.com.br/6Es6K3u`, R$ 397), com `utm_source=vendedor&utm_medium=whatsapp_1a1&utm_campaign=formacao&utm_content=mariana`.
- Para separar um story de outro, acrescente a data no `utm_content`: `maria-2026-12-05`. A planilha continua mostrando
  "Maria · Instagram story" e o `utm_content` guarda a data.
- Perfil novo: use o nome dele no `utm_content` e acrescente-o em `PERFIS` no nó **Preparar dados** do n8n (hoje:
  maria, belle, milena, amarsaber). Sem isso, a linha cai pelo canal (ex.: "Instagram").
- Anúncio da Meta para a lista: use o padrão de UTMs abaixo. A linha sai como "Anúncio Meta · nome da campanha", com
  conjunto, anúncio, IDs e posicionamento.

### O que cada linha da planilha mostra

| Coluna | O que é |
|---|---|
| Origem | Resumo legível: "Maria · Instagram bio", "Belle · Instagram story", "Anúncio Meta · campanha", "Direto (sem link rastreado)"… |
| Perfil / Formato | De quem é o link (Maria, Belle) e onde estava (Bio, Story) |
| Canal | `instagram`, `tiktok`, `meta_ads`, `whatsapp`, `direto`… (mesma regra do PostHog) |
| Campanha, Conjunto, Anúncio (+ IDs), Posicionamento | Só nos anúncios da Meta |
| utm_* e fbclid | O link exato que a pessoa usou |
| Referrer | Site de onde veio o clique (ex.: `l.instagram.com`) |
| Dispositivo | celular, computador ou tablet |
| Repetido / Interno | Mesmo navegador e WhatsApp já cadastrados / equipe com `?interno=1` |
| distinct_id / event_id | Ligam a linha à pessoa no PostHog e no Clarity e ao Lead da Meta |

A origem segue a regra do resto do site: último toque não direto dos últimos 7 dias (igual à UTMify). Quem clicou no
link da bio e voltou digitando o endereço continua como "bio".

### Eventos (PostHog e Clarity)

| Evento | Quando |
|---|---|
| `$pageview` / PageView (Meta) | Abriu a página |
| `lp_secao_vista` | Ficou 1 s numa seção (`hero`, `guia`) |
| `lp_form_inicio` | Primeira tecla no formulário (`campo` = onde começou) |
| `lp_form_erro` | Tentou enviar com erro (`campo`, `motivo`) |
| `lp_form_email_corrigido` | Aceitou a sugestão de e-mail (ex.: gmal.com → gmail.com) |
| `lp_form_abandono` | Começou e saiu sem enviar (`campos` preenchidos, `segundos`) |
| `lp_lead` (`lista: espera_guia`) + Lead (Meta) | Cadastro enviado. A pessoa vira `wa_55DDDNUMERO` no PostHog |
| `lp_lead_falha` | O n8n não respondeu: nome, e-mail e WhatsApp ficam no evento para lançar na planilha |

Etapas no Clarity (`etapa_max`): `engajou` → `iniciou_form` → `virou_lead`.

## Links dos perfis na Black (10/11, mandados à Maria, à Belle e à Milena)

A LP repassa as UTMs ao botão do checkout (testado em 09/11). `utm_content` separa o perfil.

| Perfil | Onde | Link |
|---|---|---|
| Maria | Bio do Instagram (10/11 até 30/11) | `https://black.amarsaber.com.br/?utm_source=instagram&utm_medium=bio&utm_campaign=bf&utm_content=maria` |
| Maria | Story na noite da live (10/11) | `https://black.amarsaber.com.br/?utm_source=instagram&utm_medium=stories&utm_campaign=live_1011&utm_content=maria` |
| Maria | Stories dos outros dias | `https://black.amarsaber.com.br/?utm_source=instagram&utm_medium=story&utm_campaign=bf&utm_content=maria-AAAA-MM-DD` |
| Maria | Bio do TikTok | `https://black.amarsaber.com.br/?utm_source=tiktok&utm_medium=bio&utm_campaign=bf&utm_content=maria` |
| Belle | os mesmos 4 links acima | trocar `maria` por `belle` |
| Milena (influenciadora) | Bio do Instagram, bio do TikTok e stories | `https://black.amarsaber.com.br/?utm_source=vendedor&utm_medium=influencer_bio&utm_campaign=black_vendas&utm_content=milena` |

- **Stories depois da live: `story`, sem o "s".** Com `utm_medium=stories` (ou campanha com `live`), a LP mostra
  "Você veio da live". O singular evita esse aviso nos stories dos outros dias.
- **Contagem das vendas:**
  - perfis da Maria e da Belle: canal `instagram` ou `tiktok`, fora da aba "Vendas · Vendedores" e do bônus;
  - Milena: `vendedor`, entra na aba de vendas como ela.
- **TikTok:** só a bio tem link clicável.

## Padrão de links (UTMs) — use sempre

| Origem | Parâmetros |
|---|---|
| Anúncio Meta (nível anúncio → Parâmetros de URL) | `utm_source=FB&utm_campaign={{campaign.name}}\|{{campaign.id}}&utm_medium={{adset.name}}\|{{adset.id}}&utm_content={{ad.name}}\|{{ad.id}}&utm_term={{placement}}` |
| Instagram — bio | `?utm_source=instagram&utm_medium=bio&utm_campaign=bf` |
| Instagram — stories | `?utm_source=instagram&utm_medium=stories&utm_campaign=bf&utm_content=AAAA-MM-DD` |
| WhatsApp — lista/grupo | `?utm_source=whatsapp&utm_medium=lista&utm_campaign=bf&utm_content=disparo-1` |
| Indicação (botão da compra confirmada) | `?utm_source=indicacao&utm_medium=whatsapp&utm_campaign=compra_confirmada` |
| E-mail | `?utm_source=email&utm_medium=newsletter&utm_campaign=bf&utm_content=email-1` |
| Teste (não entra nos relatórios) | `?utm_source=teste-qualquer-coisa` |

Sem UTM, venda orgânica cai na UTMify como "sem origem" e no PostHog como `direto`.

## Tráfego interno

Abra uma vez `https://black.amarsaber.com.br/?interno=1` no navegador da equipe e do cliente: aquele
navegador para de enviar **qualquer** dado (Meta, PostHog, Clarity). `?interno=0` religa. Use em todo
celular/computador que vai ficar abrindo a página, para não sujar públicos e funis.

## Dashboards PostHog

- **AS · Funil da LP Black Friday** — funil geral, por campanha e por canal; tendência diária; WhatsApp.
- **AS · Aquisição (UTMs)** — visitantes por canal; tabela por campanha; cliques e conversão por anúncio; funil por posicionamento; dispositivo.
- **AS · Engajamento da LP** — seções vistas, retenção do vídeo, visitas engajadas, FAQ, CTAs.

## Como usar na Meta

Públicos personalizados (Site, pixel 1393…), para remarketing de Black Friday:

| Público | Regra |
|---|---|
| Viu a oferta e não comprou (7 d) | `ViewContent` **excluindo** `Purchase` |
| Clicou em comprar e não comprou (3 d) | `ClickCheckout` ou `InitiateCheckout` **excluindo** `Purchase` |
| Assistiu metade do vídeo (14 d) | `VideoProgress` com `percentual` igual a 50, 75 ou 95 |
| Visitante engajado (14 d) | `EngagedVisit` |
| Gerou PIX e não pagou | não dá pelo pixel (Purchase já dispara no PIX gerado) — usar a lista de pedidos pendentes da Yampi |

Otimização: campanha de vendas otimizando em `Purchase` (sinal forte, EMQ 8/10). Os eventos
personalizados servem para públicos e diagnóstico, não para otimizar.

## Segmentos Clarity (criar depois do 1º tráfego)

`etapa_max = clicou_checkout` · `etapa_max = viu_oferta` (viu e não clicou) · `canal = meta_ads` ·
heatmap da página separado desktop × mobile.

## Captura "Acesso antecipado" (`/acesso-antecipado/`)

Mesmos pixels, PostHog, Clarity e UTMify da LP, e o mesmo `tracking.js`. Como é o mesmo domínio, a origem
guardada (`as_origem`), o `?interno=1` e o `distinct_id` do PostHog valem nas duas páginas: dá para seguir
a pessoa da captura até o clique no checkout.

| Etapa | Evento PostHog / Clarity | Quando | Propriedades | Meta (os 2 pixels) |
|---|---|---|---|---|
| chegada | `$pageview` | abriu a captura ou o obrigado | — | `PageView` |
| engajamento | `lp_secao_vista` | seção 1 s no meio da tela | `secao` (hero, presentes, provas, como-participar, para-quem, dra, sumario, perguntas, fechamento) | — |
| engajamento | `lp_engajado` | 30 s com a aba visível | `segundos` | `EngagedVisit` |
| engajamento | `lp_presente_espiar` | passou o mouse ou tocou numa caixa de presente (1 vez por caixa) | `presente` (1, 2, 3) | — |
| intenção | `lp_cta_clique` | botão que abre o formulário | `posicao` (hero, presentes, provas, passos, dra, sumario, fechamento, barra) | — |
| intenção | `lp_form_aberto` | a gaveta do formulário abriu | `posicao` (o mesmo do botão; `url` se chegou com `#form-guia`) | — |
| intenção | `lp_form_inicio` | 1º texto num campo, uma vez por página (desde 30/10; antes era o foco, que a gaveta dá sozinha ao abrir). O preenchimento automático do navegador também conta | — | — |
| intenção | `lp_form_fechado` | fechou a gaveta sem enviar (X, fundo, Esc ou voltar) | `segundos` (aberta), `digitou` (teclou nesta abertura, desde 02/11), `preenchido` (algum campo com texto, de qualquer origem), `abertura` (1ª, 2ª…) | — |
| intenção | `lp_form_erro` | tentou enviar com erro (1 evento por campo) | `campo` (nome, whatsapp), `motivo` (vazio, curto, formato, ddd) | — |
| conversão | `lp_lead` + identify (`wa_55` + WhatsApp, o mesmo id do /teste/) | o n8n confirmou o recebimento | `repetido` | `Lead` (navegador + servidor, mesmo `eventID`) |
| conversão | `lp_lead_falha` | n8n fora do ar (2 tentativas) | `motivo`, `nome`, `whatsapp` | — |
| conversão | `lp_grupo_clique` | botão do grupo no obrigado | — | `GroupClick` (personalizado) |

- **Formulário:** só nome e WhatsApp (desde 28/10), dentro de uma gaveta que abre em todos os botões
  (`href="#form-guia"`). O funil fica `lp_cta_clique` → `lp_form_aberto` → `lp_form_inicio` → `lp_lead`.
- **`digitou` antes de 02/11 não vale:** marcava só se algum campo tinha texto, e o texto fica lá ao reabrir a
  gaveta, ao voltar para a página e no preenchimento automático. De 30/10 a 02/11, 66 fechamentos saíram com
  `digitou = true`, inclusive 41 de quem nunca teve `lp_form_inicio`.
- **Teste A/B do hero (30/10 a 02/11, encerrado):** `a` 33,0% × `b` 32,5% de visitante → lead (Meta, 550 pessoas),
  empate; ficou a `b`. A variante `dor` (anúncio de cinomose) foi desligada: 4,8% contra 31% antes dela.
- **Teste da página (02/11 a 06/11, encerrado): página de 29/10 (`antiga`) × página atual (`nova`).** Sorteio 50/50
  no `<head>`, guardado no navegador.
  - `antiga` = a página como estava até 29/10, 21h: hero `a`, sem selo, sem "Quem já tem o Guia", presentes sem
    pistas e o formulário "Pegue a sua chave".
  - `nova` = a página com o hero `b`, o selo +1.500, a seção "Quem já tem o Guia", as pistas dos presentes e o
    formulário "Falta só o seu WhatsApp".
  - **Resultado** (PostHog, tráfego pago, de 02/11 14h21 a 06/11 17h):

    | Versão | Visitantes | Abriram o formulário | Leads | Visitante → lead | Formulário → lead |
    |---|---|---|---|---|---|
    | `antiga` | 413 | 160 | 134 | **32,4%** | 84% |
    | `nova` | 390 | 148 | 114 | **29,2%** | 77% |

    Por dia, a antiga ganhou 3 de 5 dias. A diferença não é significativa (p ≈ 0,33).
  - **Decisão pela regra fixada antes do teste:** ganha a que converter mais, e com menos de 3 pontos fica a
    `antiga`. As duas condições dão a `antiga`, que desde 06/11 à noite vale para 100% do tráfego.
  - **No código:**
    - a `nova` saiu do `index.html`;
    - o `<head>` fixa `data-pagina = antiga`, então `pagina_versao` e `Variante_hero` continuam gravando `antiga`;
    - o `?pagina=` não muda mais nada.
- **Lead na Meta:** só depois do OK do n8n, nunca no clique. Vai com advanced matching (telefone, nome,
  `external_id` = distinct_id do PostHog) e, pelo n8n, também pela API de Conversões, com o mesmo
  `event_id` (a Meta deduplica). O mesmo WhatsApp no mesmo navegador não gera um segundo `Lead`.
- **Testar a API de Conversões:** abrir `/acesso-antecipado/?test_event_code=TESTxxxx` (código da aba
  "Testar eventos" do Gerenciador de Eventos) e enviar o formulário.
- **Clarity:** `etapa_max` = `engajou` → `iniciou_form` → `virou_lead` (captura) e `clicou_grupo` (obrigado).
- **Planilha:** uma linha por envio, com Canal, Campanha/Conjunto/Anúncio (nome e ID), utm_* brutos,
  fbclid, Repetido, Interno (`?interno=1`), Página, distinct_id, event_id e Variante_hero (`a`/`b`/`dor` até 02/11;
  `antiga`/`nova` desde 02/11).
- **Otimizar campanha de captura:** em `Lead`. Públicos: `Lead` nos últimos 30 dias (excluir de captura,
  incluir no remarketing da Black); `GroupClick` = clicou para entrar no grupo; captura vista sem `Lead` = remarketing
  de captura.

## Popup de objeção (LP, teste e downsell)

**Downsell (`/oferta-especial/`, desde 09/11):** mesmo cartão e mesmos gatilhos (a oferta é a página inteira,
`.ds-oferta`), com texto próprio ("São 12x de R$ 19,03, e o curso e a comunidade liberam no mesmo dia da confirmação do
pagamento. E tem 7 dias de garantia.") e mensagem pronta própria. A frequência é separada (`as_popup_downsell` e
`as_popup_fechado_downsell`): quem viu ou fechou o popup na LP também vê no downsell. Tudo vem dos atributos
`data-popup-*` do `<body>`; o estilo fica em `assets/css/popup.css`, carregado nas 3 páginas.


`assets/js/popup.js`. Cartão pequeno no canto inferior direito (no celular, acima da barra fixa), sem fundo escurecido:
"Ficou com alguma dúvida?" + a quebra da objeção de valor (12x de R$ 50,57, menos de R$ 1,69 por dia, e 7 dias de
garantia depois de receber) + botão **Tirar dúvida no WhatsApp** (atendimento, (31) 9 5349-5052, mensagem pronta).
Sem cupom. O voltar continua indo ao downsell (`voltar.js`).

**Quando abre** (o primeiro que acontecer):
| `gatilho` | Regra |
|---|---|
| `oferta_parada` | `#secao-oferta` 15 s seguidos na tela (30% visível) sem clique em comprar |
| `saida_mouse` | computador: o mouse sai pelo topo da janela, depois de 8 s na página |
| `rolagem_subida` | celular: depois de ver a oferta, subiu 500 px ou mais em até 600 ms (a rolagem dos botões "ver a condição" não conta) |
| `teste` | `?popup=1` na URL (equipe; use junto com `?interno=1`) |

**Não abre se:** já abriu nesta aba (`sessionStorage` `as_popup`), foi fechado sem clicar no WhatsApp nas últimas 24 h
(`localStorage` `as_popup_fechado`), a pessoa clicou em comprar nesta visita, o lightbox está aberto ou a página está
indo para o downsell. No teste, só depois do resultado (`<body data-popup="manual">` + `asPopup.arm()` no `teste.js`).

| Etapa | Evento PostHog | Quando | Propriedades | Meta (os 2 pixels) |
|---|---|---|---|---|
| engajamento | `lp_popup_vista` | abriu | `gatilho` | — (Clarity: tag `popup` = gatilho) |
| intenção | `whatsapp_clique` | botão do WhatsApp do popup | `posicao` = `popup_whats` (fora do popup: vazio) | `Contact` |
| engajamento | `lp_popup_fechado` | fechou (X ou Esc) | `gatilho`, `clicou_whats` | — |

**Quanto o popup ajuda:** funil `lp_popup_vista` → `whatsapp_clique` (`posicao` = popup_whats); as vendas que saem
dessas conversas aparecem pelo atendimento (vendedora no Kommo).

## Downsell e obrigado da compra

### Quando o downsell aparece (`assets/js/voltar.js`, na LP e no teste)

Uma vez por aba (`sessionStorage`, chave `as_downsell`), na primeira destas situações:

1. **Voltar na LP:** depois do primeiro toque, clique ou tecla na página, o botão voltar leva a
   `/oferta-especial/?…&de=voltar`. O Chrome ignora o histórico criado sem gesto do usuário, então quem só
   rolou a página e voltou sai normalmente.
2. **Volta do checkout:** clicou no link da Yampi pela LP e voltou em até 60 min → `/oferta-especial/?…&de=checkout`.

A troca é por `location.replace`: o voltar a partir do downsell sai do site, sem cair na LP de novo.
Na volta do checkout, se o navegador recarregar a LP, ela vai direto ao downsell sem enviar eventos
(sem PageView nem ViewContent repetidos); se restaurar da memória, não há envio novo de qualquer forma.
As `utm_*` e o `fbclid` seguem na URL, então UTMify, origem (`as_origem`) e `distinct_id` continuam os mesmos.
Sem `sessionStorage` (navegador que bloqueia), a LP não intercepta nada. `?interno=1` não envia eventos,
mas o redirecionamento funciona igual, para a equipe testar.

**Não funciona:** no Instagram do iPhone (não há voltar, o X fecha o navegador) e para quem abre o link da
Yampi direto, sem passar pela LP. Todo link de divulgação deve apontar para a LP.

### Eventos

| Página | Etapa | Evento PostHog / Clarity | Quando | Propriedades | Meta (os 2 pixels) |
|---|---|---|---|---|---|
| downsell | chegada | `$pageview` | abriu `/oferta-especial/` | — | `PageView` |
| downsell | intenção | `lp_downsell_vista` | ao abrir | `de` (voltar, checkout, direto), `origem` (lp, teste), `valor` 187 | `DownsellView` (personalizado, R$ 187) |
| downsell | engajamento | `lp_secao_vista` | oferta 1 s no meio da tela | `secao` = downsell | — |
| downsell | intenção | `lp_downsell_checkout` | botão do checkout do downsell | `valor`, `segundos_na_pagina` | `DownsellCheckout` (personalizado, R$ 187) |
| downsell | intenção | `lp_downsell_recusa` | "Não, quero perder essa oportunidade" (volta à oferta de onde veio: LP ou teste) | `de`, `origem` | — |
| obrigado | compra | `lp_compra_confirmada` | abriu `/compra-confirmada/` (redirect da Yampi) | parâmetros que a Yampi mandar na URL, como `yampi_<nome>`, sem e-mail, nome, telefone, CPF ou endereço | só `PageView` |
| obrigado | intenção | `whatsapp_clique` | botão do WhatsApp | — | `Contact` |
| obrigado | indicação | `lp_indicacao_clique` | "Mandar para um colega no WhatsApp" (mensagem pronta com o link de indicação, sem cupom) | — | — (não conta como `Contact`) |

- **Produto por página:** o `<body>` do downsell declara `data-produto-id`, `data-produto-nome`,
  `data-produto-valor` e os nomes do evento de checkout. O `tracking.js` usa esses valores no lugar do
  `CONFIG` (R$ 497) só naquela página.
- **Purchase:** continua só pela Yampi (navegador + API de Conversões), para a oferta principal, o upsell e
  o downsell. O obrigado não dispara `Purchase` para não contar em dobro.
- **CompraPaga (venda real):** o `Purchase` da Yampi conta PIX gerado. Quando a Yampi avisa o pagamento
  (`order.paid`, no webhook `as-black-yampi` do fluxo n8n **AS · Recuperação Black**), o n8n manda o evento
  personalizado `CompraPaga` aos 2 pixels pela API de Conversões, uma vez por pedido (`event_id` =
  `CompraPaga_<pedido>`). Vai com valor, pedido, e-mail, telefone, nome, cidade e CEP, mais o `external_id`
  (distinct_id) e o fbclid do cadastro do lead. Crie a conversão personalizada "Compra paga" a partir dele
  para otimizar e medir venda paga. Pedido com número `TESTE-…` vai só como evento de teste.
- **Aba Compras** (planilha de leads): uma linha por pedido pago, com as UTMs da compra e a **origem do lead**,
  que é o 1º cadastro (Grupo WhatsApp ou Quiz) achado pelo WhatsApp: campanha, conjunto, anúncio e UTMs do
  cadastro, e a dor do quiz. É onde a venda que saiu do grupo volta para o anúncio que trouxe a pessoa.
  As colunas `Compra_utm_*` vêm das UTMs do próprio pedido da Yampi (`resource.utm_*`). Até 09/11 o nó "Ler evento" da
  recuperação lia de `metadata` e elas ficavam vazias; corrigido e a venda daquele dia preenchida à mão.
- **Clarity:** `etapa_max` = `viu_downsell` → `clicou_downsell` (downsell) e `comprou` (obrigado), com `upgrade`
  da gravação nas duas.
- **Funil no PostHog:** `lp_checkout` → `lp_downsell_vista` (`de` = checkout) → `lp_downsell_checkout`
  mostra quantos desistentes do checkout o downsell recupera. A venda confirmada fica na UTMify.
- **Públicos na Meta:** `DownsellView` sem `Purchase` = viu as duas ofertas e não comprou.

## Teste (`/teste/`), alternativa à LP

Mesmos pixels, PostHog, Clarity e UTMify da LP (o mesmo `tracking.js`). 7 perguntas (2 de perfil e 5 situações),
liberação com nome + WhatsApp, resultado pela dor principal e a oferta da Black na mesma página. Tráfego
separado por campanha: a comparação teste × LP sai das UTMs (`utm_campaign`), pelo **custo por compra**.

### Jornada e onde a pessoa parou

| Etapa | Evento PostHog / Clarity | Quando | Propriedades | Meta (os 2 pixels) |
|---|---|---|---|---|
| chegada | `$pageview` | abriu `/teste/` | — | `PageView` |
| engajamento | `lp_teste_pergunta_vista` | cada pergunta na tela (1 a 7) | `pergunta`, `pergunta_id`, `revisita` (voltou nela), `respondidas`, `segundos_no_teste` | — |
| engajamento | `lp_teste_inicio` | 1ª resposta | — | `QuizStart` (personalizado) |
| engajamento | `lp_teste_resposta` | cada resposta | `pergunta`, `pergunta_id`, `resposta_id`, `resposta`, `pontos_plantao/consulta/sozinho`, `segundos_na_pergunta`, `segundos_no_teste` | — |
| engajamento | `lp_teste_voltar` | voltou uma pergunta (botão Voltar ou voltar do celular) | `de_pergunta`, `para_pergunta` | — |
| intenção | `lp_teste_gate_vista` | tela de nome + WhatsApp | `segundos_no_teste` | `QuizGate` (personalizado) |
| intenção | `lp_form_inicio` / `lp_form_erro` | 1º clique num campo / erro ao enviar | `origem` = teste; `campo`, `motivo` | — |
| conversão | `lp_lead` + identify (`wa_55…`) | o n8n confirmou o recebimento | `origem` = teste, `dor`, `repetido`, `segundos_no_teste` | `Lead` (navegador + servidor, mesmo `eventID`, `content_name` Teste Black Friday, `content_category` = dor) |
| conversão | `lp_lead_falha` | n8n fora do ar (2 tentativas); a pessoa vê o resultado mesmo assim | `motivo`, `nome`, `whatsapp`, `dor` | — |
| intenção | `lp_teste_resultado` | resultado na tela (também ao voltar com o resultado salvo) | `dor` (plantao, consulta, sozinho), `pontos_*`, `respostas` (ids), `salvo`, `teste_perfil_tempo`, `teste_perfil_local` | — |
| intenção | `lp_oferta_vista`, `lp_checkout`, `lp_secao_vista` | iguais aos da LP | — | `ViewContent` (497), `ClickCheckout` |
| engajamento | `lp_teste_refazer` | "Refazer o teste" | — | — |

- **Onde parou:** `teste_etapa` (`pergunta_1`…`pergunta_7`, `liberacao`, `resultado`, `oferta`, `checkout`) e
  `teste_respondidas` vão em **todo evento da sessão**, inclusive no `$pageleave` automático. No PostHog:
  `$pageleave` com `$pathname = /teste/`, quebrado por `teste_etapa`, mostra quantos saíram em cada tela.
- **Funil:** `lp_teste_pergunta_vista` (pergunta 1) → … (pergunta 7) → `lp_teste_gate_vista` → `lp_lead` →
  `lp_teste_resultado` → `lp_oferta_vista` → `lp_checkout`. `segundos_na_pergunta` alto indica pergunta confusa.
- **Dor e perfil depois do resultado:** `teste_dor`, `teste_perfil_tempo`, `teste_perfil_local` ficam registrados
  (super propriedades): oferta, checkout e downsell saem com a dor, para comparar conversão por resultado.
- **Clarity:** tags `teste_etapa`, `teste_dor`, `teste_perfil_*`; `etapa_max` = `iniciou_teste` → `metade_teste`
  → `virou_lead` → `viu_resultado` → `viu_oferta` → `clicou_checkout`.
- **Planilha:** n8n **AS · Teste Black → Google Sheets + CAPI** (webhook `as-black-teste`), aba
  **Leads - Quiz**: Data, Nome, WhatsApp, Link_WhatsApp, Dor, Pontos, Perfil, Respostas (texto das 7), origem
  (Canal, Campanha/Conjunto/Anúncio com IDs, utm_*, fbclid), Repetido, Interno, Página, distinct_id, event_id.
- **Lead uma vez:** o mesmo WhatsApp no mesmo navegador não gera um 2º `Lead` (refazer o teste grava outra linha
  com Repetido = sim). Quem volta ao `/teste/` vê o resultado salvo, sem pedir os dados de novo.
- **Oferta pela dor:** o título da oferta e os botões do checkout mudam com o resultado (plantão: "O Guia para o
  plantão" / GARANTIR O MEU GUIA; consulta: "O Guia + a consulta que o tutor aceita" / GARANTIR O GUIA + CURSO;
  sozinho: "O Guia + quem confere com você" / GARANTIR O GUIA + COMUNIDADE). Selo de lote, reta final e barra
  fixa são os da LP (`venda.js`); a barra só aparece depois do resultado (`lp_cta_clique` com `posicao` = barra).
- **Downsell:** só depois do resultado (voltar) ou na volta do checkout; a recusa volta à oferta do teste.
  Voltar durante as perguntas mostra a pergunta anterior.
- **Públicos na Meta:** `QuizStart` sem `QuizGate` = começou e desistiu; `QuizGate` sem `Lead` = respondeu tudo e
  não deixou contato; `Lead` (content_name Teste Black Friday) sem `Purchase` = remarketing por dor
  (`content_category`). Campanhas do teste otimizam em `Purchase`, não em `Lead`.
- **Testar a API de Conversões:** `/teste/?test_event_code=TESTxxxx`. A equipe usa `?interno=1`: a linha vai para a
  planilha com Interno = sim e nada vai para a Meta.

## Pesquisa da live (`/live/`)

Página do Grupo VIP (mensagem A4, 05/11) para montar os casos da live de 10/11, mapear objeções e conhecer o público.
Mesmos PostHog, Clarity e Meta Pixel da LP (`tracking.js`), mas **sem Lead**: quem responde já é lead, e um Lead novo
atrapalharia a otimização das campanhas de captação (que otimizam em Lead no pixel 1393…).

**Meta: evento personalizado `PesquisaLive`** (não é usado para otimizar; serve para públicos de remarketing por objeção):
- **navegador**, uma vez, quando a pessoa chega à última tela, nos 2 pixels; parâmetros só de escolha (ids): `tema`,
  `tem_guia`, `pesaria` (ids separados por vírgula, ex. `valor,momento`), `tempo`, `local`, `content_name` = Pesquisa da
  live. Nenhum texto livre;
- **servidor** (n8n, API de Conversões, 2 pixels), quando a pessoa toca em ENVIAR **com WhatsApp**: mesmo `event_id`
  (a Meta deduplica), com telefone e distinct_id em SHA-256, fbp/fbc, IP e user agent. Internos não vão;
- públicos sugeridos (Gerenciador de Eventos → Públicos → Site → evento `PesquisaLive` com o parâmetro `pesaria`
  contendo `valor`, `momento`, `anterior` ou `decidido`). Público de anúncio precisa de algumas centenas de pessoas
  reconhecidas pela Meta;
- teste: `/live/?test_event_code=CÓDIGO` (código da aba Testar eventos) vai também no envio do servidor.

| Etapa | Evento PostHog / Clarity | Quando | Propriedades |
|---|---|---|---|
| engajamento | `lp_pesquisa_inicio` | 1ª resposta | — |
| engajamento | `lp_pesquisa_resposta` | cada pergunta respondida | `pergunta_id` (tema, caso, tem_guia, pesaria, tempo, local), `numero`, `resposta_id`, `resposta`, `com_texto` |
| conversão | `lp_pesquisa_respondeu` | chegou à última tela (respondeu tudo, antes do botão) | ids das respostas, `respondidas`, `tem_caso`, `segundos_na_pesquisa` |
| engajamento | `lp_pesquisa_parcial` | saiu no meio (aba escondida ou fechada) | `ultima_pergunta`, `respondidas` e os ids já respondidos |
| conversão | `lp_pesquisa_enviada` + identify (`wa_55…`, só se deu o WhatsApp) | o n8n recebeu | ids de `tema`, `tem_guia`, `pesaria`, `tempo`, `local`; `tem_caso`, `deu_whatsapp`, `segundos_na_pesquisa` |
| conversão | `lp_pesquisa_falha` | n8n fora do ar (2 tentativas); a pessoa vê o fim mesmo assim | `motivo` e as respostas completas (para recuperar) |

- **Perguntas:** O que mais te trava na rotina? (3 opções da antiga enquete + Outro) · Qual caso ou dúvida você quer que
  eu resolva ao vivo? (texto opcional) · Você já tem o Guia? · Na Black, o que mais pesaria na sua decisão? (**múltipla
  escolha**, "Pode marcar mais de uma": O valor, O prazo de entrega, Se serve para o meu momento, Já tenho uma edição
  anterior, Nada, já vou levar, Outro; "Nada, já vou levar" desmarca as outras; na planilha as escolhas ficam separadas
  por "; ") · Há quanto
  tempo você atende? (as do `/teste/` + Não atendo) · Onde você mais atende hoje? (as do `/teste/` + Outro; não aparece
  para quem não atende). "Outro" e "Não atendo" abrem um campo de texto opcional.
- **Nada se perde sem o clique em enviar.** Cada pessoa tem um `ID` (sessionStorage `as_pesquisa_id`) e o n8n atualiza a
  mesma linha (Google Sheets "append or update" pela coluna ID). Coluna **Status**:
  - `parcial (saiu no meio)`: saiu antes do fim (fechou a aba, trocou de app); vai por `sendBeacon`, com o texto que
    estava digitado;
  - `respondeu, não clicou em enviar`: chegou à tela do WhatsApp; vai na hora, sem esperar o botão;
  - `enviado`: tocou em ENVIAR (com ou sem WhatsApp).
  A coluna **Data** é a da última atualização; **Respondidas** conta as perguntas respondidas.
- **Texto livre** (caso pedido e os "Outro") vai só para a planilha, não para o PostHog.
- **Clarity:** `etapa_max` = `engajou` → `iniciou_pesquisa` → `enviou_pesquisa`.
- **Planilha e API de Conversões:** n8n **AS · Pesquisa da live → Sheets** (`J3HEcFVLFnuQE6Cc`, webhook `as-black-live`,
  CORS só para black.amarsaber.com.br), aba **Pesquisa da live**: Data, Tema, Tema_outro, Caso_pedido, Tem_Guia, Pesaria,
  Pesaria_outro, Tempo, Tempo_outro, Local, Local_outro, WhatsApp, Link_WhatsApp, Canal, utm_*, Interno, Página,
  distinct_id, ID, Status, Respondidas. Robôs (campo escondido) e envios vazios são descartados.
- **Quem já respondeu** (localStorage `as_pesquisa_live`) vê direto a tela final. `?refazer=1` mostra as perguntas de novo.
- **Testar:** `/live/?interno=1` (a linha cai com Interno = sim; apague depois). Navegador automatizado (Playwright) não manda
  eventos ao PostHog nem nesta página nem na captura: confira os eventos com um celular de verdade.

## Pesquisa 2027 (`/pesquisa-vet/` e `/pesquisa-clinica/`)

Quizzes de pesquisa de público com isca (termo cirúrgico / planilha de fluxo de caixa). Perguntas, links, regras de
decisão e fluxo de dados: [PESQUISA-2027.md](PESQUISA-2027.md). Motor: `assets/js/pesquisa.js`; perguntas em
`pesquisa-vet.js` e `pesquisa-clinica.js`.

**Envio de cada resposta** (n8n **AS · Pesquisa 2027 · Entrada**, webhook `as-pesquisa-2027` → Data Table → planilha
**Pesquisa 2027 – Amar Saber**, abas Vets e Donos, a cada 2 min). Cada envio tem o ID da pessoa (localStorage
`as_pq_vet` / `as_pq_clinica`), um `seq` crescente e todas as respostas até ali. Saiu da aba: `sendBeacon`. Falhou a
rede: o último envio fica em `as_pq_<publico>_pendente` e sai de novo (10 s, 30 s, 90 s, quando a rede volta, ao
esconder a aba e na próxima visita). Só vão as respostas das perguntas que a pessoa vê (ramo abandonado não vai). Status `parcial` → `respondeu` (fim das
perguntas) → `enviado` (tocou num botão da isca).

**Meta (2 pixels, navegador + servidor com o mesmo `event_id`; internos não vão):**
- `PesquisaContato` (personalizado) quando a pessoa deixa nome + WhatsApp (depois da 3ª resposta), com
  `content_name = Pesquisa 2027` e `content_category` = `vet` ou `clinica`. **Sem `Lead` padrão desde 16/12:** o quiz não
  entra nas campanhas que otimizam em `Lead` nem nos públicos "Lead nos últimos X dias". Para público de quem deixou o
  contato, use `PesquisaContato`;
- `PesquisaVet` / `PesquisaClinica` (personalizado) no fim, só com ids de segmento: `publico`, `frente` (fase da carreira
  ou frente mais fraca), `momento` (vet) e `dor`. **Nunca renda, faturamento ou texto livre.**
- servidor: telefone, primeiro nome e distinct_id em SHA-256, fbp/fbc, IP e user agent; `?test_event_code=` vai junto.

| Etapa | Evento PostHog / Clarity | Quando | Propriedades |
|---|---|---|---|
| engajamento | `lp_pq_inicio` | tocou no botão da abertura | `publico`, `redirecionado` |
| engajamento | `lp_pq_pergunta_vista` | cada tela de pergunta | `pergunta_id` (v_* / c_*), `numero`, `publico` |
| engajamento | `lp_pq_resposta` | cada resposta confirmada | `pergunta_id`, `resposta_id` (ids, vírgula; `oculto` na tela de renda/UF e na de faturamento/cidade, que ficam só na planilha), `com_texto`, `segundos_tela`, `preco_teste` (no teste de preço) |
| engajamento | `lp_pq_gate_vista` | viu a tela de nome + WhatsApp | `publico` |
| conversão | `lp_pq_lead` + identify (`wa_55…`) | deixou nome + WhatsApp | `publico`, `respondidas` |
| engajamento | `lp_pq_redirecionado` | marcou que é (ou não é) dono e foi para o outro quiz | `de`, `para` |
| conversão | `lp_pq_resultado` | chegou ao fim (diagnóstico) | `publico`, `frente`, `respondidas`, `segundos` |
| conversão | `lp_pq_lista_espera` | marcou "Sim" na lista de espera do conceito (vet) | `conceito` |
| conversão | `lp_pq_isca` | tocou num botão da isca | `isca` (termo_docx, termo_pdf, planilha_xlsx, planilha_copia, planilha_link), `no_app` (navegador do Instagram/WhatsApp) |
| engajamento | `lp_pq_parcial` | saiu no meio (aba escondida ou fechada) | `ultima_pergunta`, `respondidas` |
| engajamento | `lp_pq_retomou` | voltou ao link e continuou de onde parou | `pergunta_id` |
| engajamento | `lp_pq_falha_envio` | o n8n não respondeu (2 tentativas) | `motivo` |

- **Super propriedades:** `pq_etapa` (id da pergunta em que a pessoa está, `gate`, `resultado`) e `pq_publico`: filtram
  qualquer evento por até onde a pessoa chegou.
- **Clarity:** `etapa_max` = `engajou` → `iniciou_pesquisa` → `deu_whatsapp` → `terminou_pesquisa` → `baixou_isca`.
  Nome, WhatsApp e textos livres ficam mascarados (`data-clarity-mask`).
- **Texto livre** vai só para a planilha, nunca para o PostHog nem para a Meta.
- **Origem na planilha:** "Maria · Instagram story", "Belle · TikTok bio", "Comunidade dos compradores", "Grupos VIP",
  "Ana · WhatsApp 1:1"… Quem volta digitando o endereço mantém a origem da primeira visita rastreada.
- **Testar:** `?interno=1` (grava com Interno = sim, fora do Resumo; sem Meta e sem PostHog). Navegador automatizado
  não manda eventos ao PostHog: confira com um celular de verdade.

## Grupos VIP (SendFlow)

- **Campanha:** "Black 2026 · Grupo VIP" no SendFlow (tipo lançamento com transbordo). Grupos "Grupo VIP Amar
  Saber · Black 2026 #1", #2…, com até 700 pessoas, só admins falam e 1 grupo por pessoa. Foto
  `assets/img/grupo-vip.jpg`; nome, foto, descrição e os 6 admins valem para todo grupo novo.
- **Número operador:** (31) 93618-8016, só para os grupos. O 93618-4795 caiu em 28/10, 17h19, logo depois de criar 4
  grupos em 15 min. Os grupos que só ele administrava (#2 a #5) saíram da campanha e ficaram vazios no WhatsApp.
- **Criação de grupos:** desligada de vez (`countStart` 3). Criar grupo pelo chip novo é o que derrubou o anterior,
  então o grupo novo é criado à mão. Em 29/10 estão na campanha o #1 (gid 120363398206198157) e o #2 (gid
  120363430862559950), que o Mateus criou no celular e importou; a descrição, a foto, "só admins falam" e "travado"
  foram aplicados pelo SendFlow. Limite de 700 por grupo (desde 29/10). Uma conferência diária às 7h43 manda a
  contagem de cada grupo; quando o último grupo com vaga passar de 550, criar o próximo do mesmo jeito: no celular,
  com os 6 admins (inclusive o 93618-8016), nome "Grupo VIP Amar Saber · Black 2026 #3", importar na campanha e
  aplicar descrição, foto e configurações só nele.
- **Link de rodízio:** `https://sndflw.com/i/amarsaber-black-vip`, no botão `data-grupo` do obrigado. Manda para o
  grupo **mais novo** da campanha que não está marcado como cheio (grupo importado vira o grupo da vez). Em 29/10 o #2
  foi marcado como cheio no SendFlow para o link voltar ao #1. **Em 01/11 o #2 (vazio) saiu da campanha** para não
  receber as mensagens agendadas, que vão para todos os grupos da campanha; o grupo continua no WhatsApp. **Em 03/11
  (10h) o #2 foi reimportado** (`import-groups-action`, jid 120363430862559950, sem padronizar), com o #1 em 620: é o
  grupo da vez do link e recebe as mensagens. O próximo (#3) é criado à mão quando o #2 passar de 550.
  **Em 04/11 o link voltou sozinho para o #1** (o #2 tinha recebido 26 pessoas no dia 03): a escolha do SendFlow não
  é confiável. O #1 foi marcado como cheio (`full: true`), o que não bloqueia as agendadas, e o link ficou no #2.
  Regra daqui em diante: o grupo que não deve receber gente fica marcado como cheio.
  **Em 04/11 o chip 93618-8016 caiu**; o SendFlow envia pelo (31) 93618-8152 (conta "BF 2026 Amar Saber #2"). Entraram
  na campanha os #3, #4 e #5, grupos da Black passada, marcados como cheios (só mensagens). O link segue no #2. O clique continua gerando `lp_grupo_clique` e `GroupClick`.
- **Convite do #2 redefinido (04/11, fim da tarde):** quem tocava no link caía em "link redefinido". O SendFlow só
  redireciona para o código de convite que ele guarda; se um admin redefine o link no WhatsApp, o SendFlow não fica
  sabendo e continua mandando para o código morto. Nenhuma ação do SendFlow redefiniu o convite (não há
  `updateGroupInviteCode` na campanha). Correção: #1 desmarcado como cheio e #2 marcado como cheio, e o link voltou ao
  #1. Na mesma noite o Mateus atualizou o convite do #2 no SendFlow (J3ycIdLRpS0Kkdix8LR6J0, conferido válido) e o
  link voltou ao #2, com o #1 de novo marcado como cheio. Como detectar: a página `chat.whatsapp.com/<código>` de um convite válido traz o nome do grupo em `og:title`;
  a de um convite redefinido vem vazia. A conferência diária checa isso.
- **Teste:** campanha separada "Teste BF", sem criação de grupos. O grupo de teste antigo se perdeu com o número que
  caiu; o novo é criado no celular do Mateus, com o 93618-8016 como admin, e importado na campanha. Toda mensagem
  vai primeiro para lá.
- **Mensagens:** roteiro, horários e UTMs em `GRUPO-VIP-MENSAGENS.md` (`utm_medium=grupo_vip`, `utm_campaign` por
  fase e `utm_content` por mensagem).
- **Métricas:** n8n **AS · Grupos SendFlow → Sheets**, todo dia às 7h05 (horário de Brasília), lendo a SendAPI
  (`https://sendapi.sendflow.pro`, credencial "SendFlow SendAPI" no n8n). Grava o dia anterior em 3 abas da
  planilha de leads:

  | Aba | O que tem |
  |---|---|
  | **Grupos** | uma linha por dia: cliques no link, entradas, saídas, saldo, mensagens enviadas, destinatários, receberam, leram, % leitura |
  | **Grupos · Mensagens** | uma linha por mensagem enviada: começo do texto, destinatários, receberam, leram, ouviram (áudio), % leitura |
  | **Grupos · Não entrou** | quem se cadastrou (aba Leads - Grupo WhatsApp) há mais de 2 h e não está em nenhum grupo, para a equipe chamar no privado. Colunas "Contato feito" e "Observação" são da equipe. Quando a pessoa entra depois, "Entrou no grupo" vira "sim" |

  O cruzamento é pelo WhatsApp (DDD + 8 últimos dígitos) e ignora quem tem Interno = sim. Entradas e cliques do
  SendFlow só contam a partir de 28/10, quando a campanha foi criada: as 236 pessoas importadas com o Grupo #1 não
  aparecem como entrada.

## Acessos da Black (curso e comunidade)

O n8n **AS · Acessos Black** grava cada pedido pago da Black na aba **Comunidade · Acessos** da planilha de leads
(pedido, prazos, se entrou no grupo, reembolso) e os pedidos de entrada no grupo sem compra achada em
**Comunidade · Pendentes**. Detalhes em [ACESSOS-BLACK.md](ACESSOS-BLACK.md).

## Limites conhecidos

- PostHog grátis: 1 milhão de eventos/mês e **para de gravar ao estourar**. Com autocapture desligado,
  cada visita gera ~6–15 eventos (≈ 70–150 mil visitas/mês).
- Bloqueadores de anúncio cortam Meta, PostHog e Clarity no navegador (10–30% do público, mais no desktop).
  A compra continua chegando na Meta pela API de Conversões da Yampi e na UTMify pelo webhook.
- PostHog termina no clique pro checkout; a compra fica na UTMify e na Meta. `lp_compra_confirmada` só aparece se a Yampi redirecionar para `/compra-confirmada/`.
- A UTMify guarda cada `utm_*` separado: se a pessoa vem de um anúncio e depois de um link com menos
  parâmetros, o link do checkout pode misturar campos das duas visitas.
