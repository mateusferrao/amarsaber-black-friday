# Página de vendas — Black Friday Guia de Protocolos (Amar Saber)

> **Desde 03/12/2026 a página inicial é a lista de espera do Guia** (o lote da Black esgotou em 30/11): `index.html`
> + `assets/js/espera.js` + `assets/css/espera.css`. Cadastro → n8n **AS · Lista de espera Guia → Google Sheets + CAPI**
> → aba **Lista de espera · Guia** da planilha da Black. Links por perfil (bio e story) e colunas:
> [RASTREAMENTO.md](RASTREAMENTO.md#lista-de-espera-do-guia-página-inicial-desde-03122026). A LP de vendas da Black
> está no histórico do git (commit `12be867`). O texto abaixo descreve a Black.

Migração da página WordPress/Elementor
`amarsaber.com.br/black-friday-guia-de-protocolos-clinicos/` para HTML + CSS + JS puro,
hospedada no GitHub Pages. Sem build, sem dependências: editou, deu push, está no ar.

## Estrutura

```
index.html            ← todo o conteúdo (textos, links, preços)
assets/css/style.css  ← visual (cores no topo do arquivo, em :root)
assets/js/main.js     ← vídeo, FAQ, carrosséis do mobile, lightbox
assets/js/tracking.js ← rastreamento (Meta Pixel, PostHog, Clarity) — IDs em CONFIG no topo
assets/img/           ← imagens

acesso-antecipado/index.html          ← captura do Grupo VIP (formulário)
acesso-antecipado/obrigado/index.html ← "falta um passo" + botão do grupo
assets/css/captura.css                ← visual das 2 páginas da captura
assets/js/captura.js                  ← formulário: validação, envio ao n8n, evento Lead
assets/img/captura/                   ← imagens só da captura

oferta-especial/index.html   ← downsell (curso Atendimento Extraordinário + comunidade, R$ 187)
compra-confirmada/index.html ← obrigado da compra (redirect da Yampi)
assets/js/voltar.js          ← LP e teste: leva ao downsell no 1º voltar ou na volta do checkout (1x por aba)
assets/js/downsell.js        ← eventos do downsell (vista e recusa)
assets/js/compra.js          ← evento da compra confirmada

teste/index.html             ← teste de 7 perguntas, alternativa à LP (resultado + oferta na mesma página)
assets/js/teste.js           ← perguntas, pontuação, nome + WhatsApp (n8n), resultado e eventos
assets/css/teste.css         ← visual das telas do teste (o resto vem de style.css)
pesquisa-vet/index.html      ← Pesquisa 2027: quiz dos veterinários (isca: termo de autorização cirúrgica)
pesquisa-clinica/index.html  ← Pesquisa 2027: quiz dos donos de clínica (isca: planilha de fluxo de caixa)
assets/js/pesquisa.js        ← motor dos 2 quizzes: telas, envio de cada resposta ao n8n, eventos próprios da Meta
assets/js/pesquisa-vet.js    ← perguntas e diagnóstico do quiz vet
assets/js/pesquisa-clinica.js← perguntas e diagnóstico do quiz de donos
assets/css/pesquisa.css      ← peças novas dos quizzes (o resto vem de teste.css e live.css)
assets/iscas/                ← termo de autorização cirúrgica (.docx e .pdf)
pv-*/ e pc-*/                ← links curtos da pesquisa (perfil + formato → quiz com UTMs)
PESQUISA-2027.md      ← pesquisa 2027: links, perguntas, regras de decisão, fluxo de dados
RASTREAMENTO.md       ← dicionário de eventos, UTMs e como usar os dados
DOMINIO-HOSTGATOR.md  ← passo a passo do domínio
ACESSOS-BLACK.md      ← liberação do curso (Memberkit) e da comunidade (WhatsApp) depois da compra
OFERTA-PRIMEIROS-COMPRADORES.md ← Sala VIP dos 40 primeiros pedidos pagos: regra, contagem, encontro, ofertas da sala (Formação e Jornada Semente)
```

## Como editar

| Quero mudar…                     | Onde                                                                 |
|----------------------------------|----------------------------------------------------------------------|
| Textos, títulos, FAQ             | `index.html` (cada seção tem um comentário `<!-- ===== N. NOME ===== -->`) |
| Preço / parcelas                 | `index.html` → seção `6. OFERTA` (`oferta__price`, `oferta__cash`)    |
| Link do checkout                 | `index.html` → procure `seguro.amarsaberstore.com.br`                 |
| Vídeo do YouTube                 | `index.html` → `data-youtube="ID_DO_VIDEO"`                           |
| Cores                            | `assets/css/style.css` → bloco `:root` no topo                        |
| Trocar uma imagem                | Substitua o arquivo em `assets/img/` mantendo o mesmo nome            |
| Pixels / IDs / valor da oferta   | `assets/js/tracking.js` → objeto `CONFIG` no topo                     |
| Link do grupo VIP do WhatsApp    | `acesso-antecipado/obrigado/index.html` → `href` do botão com `data-grupo` (link de rodízio do SendFlow: `sndflw.com/i/amarsaber-black-vip`) |
| Textos e data da captura         | `acesso-antecipado/index.html` (título, live de 10/11 20h, presentes) |
| Fim do contador da live          | `acesso-antecipado/index.html` → atributo `data-contador`             |
| Endereço do webhook (n8n)        | `assets/js/captura.js` → `CONFIG.webhook`                             |
| Preço, parcelas e link do downsell | `oferta-especial/index.html` (`ds-price` = 12x, `ds-cash` = à vista, botão `ds-btn`) e `data-produto-valor` no `<body>` |
| Tempo da "volta do checkout"     | `assets/js/voltar.js` → `CONFIG.checkoutMinutos`                      |
| Perguntas, pontos e textos do resultado do teste | `assets/js/teste.js` → `QUESTIONS` e `RESULTS`             |
| Oferta, provas e FAQ do teste    | `teste/index.html` (mesmos preços e link de checkout da LP: mude nos dois) |
| Perguntas e diagnóstico da Pesquisa 2027 | `assets/js/pesquisa-vet.js` e `assets/js/pesquisa-clinica.js` (ids `v_*`/`c_*` são as colunas da planilha: não renomeie sem mudar o n8n) |
| Textos da abertura e das iscas da pesquisa | `pesquisa-vet/index.html` e `pesquisa-clinica/index.html` |

## Captura "Acesso antecipado" (`/acesso-antecipado/`)

Migração de `amarsaber.com.br/` (formulário do Grupo VIP) e da página `amar-saber-confirmacao/`.
O formulário envia o lead para o n8n (fluxo **AS · Acesso antecipado Black → Google Sheets + CAPI**),
que grava na planilha **Leads · Acesso antecipado Black – Amar Saber** (aba `Leads`) e manda o `Lead`
à API de Conversões da Meta. Depois do envio a pessoa vai para `/acesso-antecipado/obrigado/`.
Se o n8n não responder, a pessoa segue para o grupo mesmo assim e o lead fica no PostHog
(`lp_lead_falha`, com nome e WhatsApp).

**Teste da página (02/11 a 06/11):** metade vê a página como estava em 29/10 (`antiga`), metade vê a atual (`nova`).
O teste do hero acabou em 02/11 (empate, ficou a `b`) e o hero de cinomose saiu. As versões ficam no `index.html` com
`data-so="antiga"` ou `"nova"`, e o sorteio está no script do `<head>`. Para ver cada uma:
`/acesso-antecipado/?pagina=antiga&interno=1`. Para encerrar o teste, apague os elementos da versão que perdeu e troque
o sorteio por `v = '<vencedora>'`. Regra e detalhes:
[RASTREAMENTO.md](RASTREAMENTO.md#captura-acesso-antecipado-acesso-antecipado).

A LP de vendas (`/`) está com `noindex` até a abertura pública: o link sai primeiro no grupo em 10/11.

## Downsell e obrigado da compra

Quem aperta voltar na LP (depois de tocar na página) ou volta do checkout da Yampi vai, **uma vez por aba**,
para `/oferta-especial/`: curso Atendimento Extraordinário + 3 meses de comunidade, de R$ 440,70 por
R$ 187. O botão de recusa leva de volta à oferta da LP. A Yampi deve redirecionar o pós-compra (depois do
upsell nativo) para `https://black.amarsaber.com.br/compra-confirmada/`. As duas páginas têm `noindex`.
Detalhes e eventos: [RASTREAMENTO.md](RASTREAMENTO.md#downsell-e-obrigado-da-compra).

## Acessos depois da compra

Compra paga da Black (produtos 46520027 e 46522438 da Yampi) libera o curso no Memberkit por 365 dias (integração
nativa) e a entrada na comunidade do WhatsApp (n8n **AS · Acessos Black** + SendFlow + e-mail pelo Kommo). O prazo de 3
meses da comunidade fica registrado; remoção e renovação estão fora do escopo por enquanto. Fluxo, ativação e teste: [ACESSOS-BLACK.md](ACESSOS-BLACK.md).

## Teste (`/teste/`)

Alternativa à LP para rodar tráfego em paralelo: 7 perguntas, nome + WhatsApp para liberar o resultado
(n8n **AS · Teste Black → Google Sheets + CAPI** → aba **Leads - Quiz** + Lead na API de Conversões),
resultado pela dor principal (plantão → Guia, consulta → curso, sozinho → comunidade) e a oferta da Black
logo abaixo, com o downsell no voltar. `noindex`. Eventos e onde a pessoa parou:
[RASTREAMENTO.md](RASTREAMENTO.md#teste-teste-alternativa-à-lp).

## Pesquisa 2027 (`/pesquisa-vet/` e `/pesquisa-clinica/`)

Dois quizzes de pesquisa de público para montar a esteira de 2027: veterinários (isca: termo de autorização cirúrgica)
e donos de clínica (isca: planilha de fluxo de caixa). Cada resposta vai na hora ao n8n (**AS · Pesquisa 2027 ·
Entrada** → Data Table → **AS · Pesquisa 2027 · Planilha** → planilha "Pesquisa 2027 – Amar Saber"), com eventos
próprios na Meta (sem Lead padrão). `noindex`. Links para divulgar, perguntas e regras de decisão: [PESQUISA-2027.md](PESQUISA-2027.md).

## Rastreamento

A página carrega Meta Pixel (`1393732806282634` + `1701576724241276`, só navegador), PostHog,
Microsoft Clarity e o script de UTMs da UTMify. Sem GTM, GA4 ou TikTok.

**Dicionário completo (eventos por etapa, origem do visitante, padrão de UTMs, públicos da Meta):
[RASTREAMENTO.md](RASTREAMENTO.md).**

- **Checkout:** InitiateCheckout, AddPaymentInfo e Purchase são enviados pela **Yampi** (navegador + API
  de Conversões). Por isso o clique na LP é `ClickCheckout`, e não InitiateCheckout: evita contar em dobro.
- **UTMs:** o script da UTMify guarda as `utm_*` e o `fbclid` e cola no link da Yampi. A venda paga chega
  na UTMify pelo webhook da Yampi, com as UTMs (ROAS real).
- **Gravações, cliques e heatmap:** Clarity (projeto `z2xmncb9r0`, conta Automato). O PostHog (projeto do
  cliente, plano grátis de 1 milhão de eventos) fica só com eventos e funis: autocapture desligado.
- **Equipe e cliente:** abrir uma vez com `?interno=1` para aquele navegador não ser rastreado.
- **Nomes de evento:** padrão Automato — português, prefixo `lp_`, iguais em todos os clientes.
- **Âncoras:** os CTAs rolam até a oferta sem mudar a URL (`#`), senão o Pixel da Meta envia PageView duplicado.

## Testar no computador

```bash
python -m http.server 8000
```

Abra http://localhost:8000.

## Publicar

Todo `git push` na branch `main` atualiza o site em ~1 minuto (GitHub Pages).

```bash
git add -A
git commit -m "Atualiza página"
git push
```
