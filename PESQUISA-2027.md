# Pesquisa 2027 — quizzes de pesquisa de público (veterinários × donos de clínica)

Dois quizzes para decidir **que produto criar, para quem, em que formato, a que preço e em que ordem** na esteira de
direct response de 2027. Cada quiz troca uma isca por cerca de 4 a 5 minutos de respostas. Distribuição: comunidade dos
compradores, Grupos VIP e Instagram/TikTok da Maria e da Belle.

| | Veterinários e estudantes | Donos e sócios de clínica |
|---|---|---|
| Página | `black.amarsaber.com.br/pesquisa-vet/` | `black.amarsaber.com.br/pesquisa-clinica/` |
| Isca | Termo de autorização cirúrgica (Word + PDF) | Planilha de fluxo de caixa da clínica (Google Planilhas / Excel) |
| Abertura (a dor que a isca resolve) | "Tutor dizendo que ninguém avisou do risco?" | "Sua clínica fatura, mas no fim do mês não sobra?" |
| Telas | 19 (+1 para quem diz "Não" no preço; +2 para quem quer abrir clínica) | 20 (ramo "vou abrir": 13 telas) |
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
| Maria · DM do Instagram (ManyChat, quem responde QUERO ao story) | `black.amarsaber.com.br/pv-maria-direct` | `black.amarsaber.com.br/pc-maria-direct` |
| Belle · bio do Instagram | `black.amarsaber.com.br/pv-belle-bio` | `black.amarsaber.com.br/pc-belle-bio` |
| Belle · story do Instagram | `black.amarsaber.com.br/pv-belle-story` | `black.amarsaber.com.br/pc-belle-story` |
| Belle · bio do TikTok | `black.amarsaber.com.br/pv-belle-tiktok` | `black.amarsaber.com.br/pc-belle-tiktok` |
| Comunidade dos compradores (WhatsApp) | `black.amarsaber.com.br/pv-comunidade` | `black.amarsaber.com.br/pc-comunidade` |
| Grupos VIP (WhatsApp) | `black.amarsaber.com.br/pv-vip` | `black.amarsaber.com.br/pc-vip` |
| Convite 1 a 1 (Ana / Heid) para donos e mentorados | — | `black.amarsaber.com.br/pc-ana`, `black.amarsaber.com.br/pc-heid` |

- UTMs: Instagram `utm_source=instagram&utm_medium=bio|story|direct` (`direct` = link mandado na DM pelo ManyChat; a planilha mostra "Maria · Instagram direct"); TikTok `utm_source=tiktok&utm_medium=bio`; comunidade
  `utm_source=whatsapp&utm_medium=comunidade_compradores`; VIP `utm_source=whatsapp&utm_medium=grupo_vip`; Ana/Heid
  `utm_source=vendedor&utm_medium=whatsapp_1a1`. `utm_content=<perfil>-<vet|clinica>`.
- **Story no singular** (`story`): `stories` aciona o aviso "veio da live" na LP (regra do repositório).
- Para separar um story de outro, acrescente a data no `utm_content` do link completo: `utm_content=maria-vet-2026-12-18`.
  A planilha continua mostrando "Maria · Instagram story".
- **Mensagens dos grupos:** os textos da comunidade e dos Grupos VIP (3 por canal, até 23/12) estão em
  [PESQUISA-2027-MENSAGENS.md](PESQUISA-2027-MENSAGENS.md). Os links continuam abrindo o quiz depois de 23/12.
- Quem marca no quiz vet que é dono(a) vai para o quiz de donos (e vice-versa) levando as UTMs e o ID de origem; quem foi
  redirecionado recebe **as duas iscas**.

## Iscas

- **Termo:** `assets/iscas/termo-autorizacao-cirurgica.docx` e `.pdf` (anonimizado: sem CPF, nomes, códigos, endereço,
  logo e razão social; cessionários do Anexo II viraram [NOME DA CLÍNICA]; campo do veterinário responsável/CRMV).
  Rodapé de modelo de referência (adapte com a assessoria jurídica e confira as normas do CFMV). Campos para os **riscos
  específicos** do procedimento e do paciente, orçamento estimado e a declaração de que todo procedimento anestésico e
  cirúrgico tem risco, inclusive de óbito, e de que o tutor pôde perguntar. Sem "sem qualquer exceção"; o uso de imagem
  pode ser revogado por escrito. A abertura não promete proteção jurídica: o termo ainda tem cláusulas de exoneração
  (caso fortuito, obrigação de meio) que o CDC (art. 51) pode considerar abusivas. **Peça uma revisão jurídica antes de
  divulgar com a marca.** Gerado por script (python-docx + LibreOffice para o PDF).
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
                                                                         abas Resumo geral · Resumo Vets · Resumo Donos · Vets · Donos
```

- **Entrada** (`QbUdWv4Nm3eoK851`, webhook `POST /webhook/as-pesquisa-2027`, CORS só para black.amarsaber.com.br,
  robôs por user agent bloqueados): descarta robôs (campo escondido do formulário, enviado como `website`) e envios vazios, normaliza o WhatsApp
  (DDD válido), monta a origem legível e grava. Cada envio traz **todas** as respostas até ali e um `seq` crescente:
  - envio com `seq` menor ou igual ao guardado é ignorado (um envio atrasado nunca apaga dado novo);
  - linha existente é atualizada **só onde `seq` < este seq** (condicional no banco: dois envios simultâneos não se atropelam);
  - status nunca regride (`parcial` < `respondeu` < `enviado`);
  - o webhook responde ao navegador **depois** de gravar, então a fila do navegador manda um envio de cada vez;
  - 1,5 s depois, uma reconferência regrava a versão mais nova se um envio antigo tiver chegado junto.
- **Planilha** (`fItQQqnLPyvwsQyG`, a cada 2 min, **único gravador** do Sheets, que teve disputa de linha na Black):
  linhas com `sincronizado = false` → aba Vets ou Donos ("append or update" pela coluna **ID**), em RAW (texto que começa
  com "=" não vira fórmula). Para reescrever tudo, marque `sincronizado = false` na Data Table.
- **Planilha de respostas:** `17loMCB7_pq3ergq7BYtMzTeAuTnncpVB5N88zt01Kss` (privada, no Drive da conta pessoal;
  editora: a conta de serviço do n8n). Abas de resumo com fórmulas (linhas internas, `Interno = sim`, ficam fora):
  - **Resumo geral:** começaram (sem quem foi para o outro quiz), deixaram WhatsApp, terminaram, % que terminou, mediana
    de minutos e redirecionados, por quiz;
  - **Resumo Vets** e **Resumo Donos:** contagem por resposta de cada pergunta fechada ("Outro: texto" conta como
    "Outro"; o texto fica na aba de respostas) e formato contado **por opção** (a pessoa marca até 2);
  - no Resumo Vets, o **teste de preço** em 2 tabelas: todos e só formados há menos de 3 anos (viram / Sim / Não /
    Não: foi o preço / % Sim / R$ por 100 que viram), mais "O que mais falta" (M), "Crenças" (AO) e "Por que não
    compraria" (AR);
  - no Resumo Donos, "Tipo de ajuda" (V), "Urgência" (AK) e "Crenças" (AN).
- **Quem já terminou e reabre o link** vê o resultado de novo, e o navegador reenvia a resposta: um teste feito sem
  `?interno=1` volta para a planilha. Para testar, use sempre `?interno=1` (e `?refazer=1` para começar do zero).
- Colunas novas de 16/12 (noite), no fim das abas (BL–BN): Vets = **Crenças (concorda)**, **O que mais falta**, **Por que
  não compraria**; Donos = **Urgência**, **Crenças (concorda)**, **O que faltou na gestão (aberta)**. "Formato que mais
  ajuda", "Quem paga os cursos" e "Clientes que voltaram" ficam vazias a partir daí (perguntas que saíram).
- Colunas novas no fim das abas: **Texto do teste de preço** (a frase exata que a pessoa viu), **Consentimento em**
  (horário em que deixou o WhatsApp) e **Versão do consentimento** (mudou o texto do gate, mude `CONSENT_VERSAO` em
  `pesquisa.js`).
- O navegador manda só as respostas das perguntas que a pessoa vê: quem volta e troca de ramo (ex.: "abrir clínica" →
  "concurso") não leva as respostas do ramo abandonado.
- **Status:** `parcial` = respondeu pelo menos uma pergunta; `respondeu` = chegou ao fim (viu o diagnóstico);
  `enviado` = tocou num botão da isca. **Isca** lista os botões tocados (`termo_docx`, `termo_pdf`, `planilha_xlsx`,
  `planilha_copia`, `planilha_link`).
- **Quem volta ao link** continua de onde parou (estado no navegador). Quem terminou vê o resultado e as iscas de novo.
  `?refazer=1` começa do zero.

## Como as perguntas foram enxugadas (16/12)

- **Listas curtas:** nenhuma pergunta passa de 8 opções (fora o seletor de estado). Lista longa cansa e faz a pessoa
  desistir; as opções foram agrupadas pelo que a decisão precisa separar. Ex.: a dor vet ficou em 7 + Outro (as 3
  primeiras continuam iguais às do `/teste/`, para comparar); "Momento" tem um só "Estudante".
- **Formato** (nos dois quizzes) e **dor** (vet) são múltipla escolha de até 2. A ordem de toque é gravada: na dor, a
  1ª escolhida é a principal (tema do teste de preço, prioridade do diagnóstico e `dor` no evento da Meta). O Resumo
  Vets mostra a dor em 2 colunas: Citações e 1ª escolha. Com até 2 escolhas, a comparação com o `/teste/` (escolha
  única) vale só para a 1ª escolha.
- **Copy voltada para a pessoa:** a abertura promete a isca **e** um diagnóstico do que priorizar para chegar ao
  resultado que ela quer; nada de "ajude a Maria e a Belle a criar". O texto de consentimento continua dizendo para que
  as respostas são usadas (diagnóstico, conteúdos e ofertas).
- Respostas gravadas com as opções antigas (antes de 16/12, tarde) ficam com o texto antigo na planilha.

## Como o quiz foi conferido contra a VTurb (16/12, noite)

Cada pergunta foi cruzada com o que a VTurb diz que é preciso saber antes de criar oferta (lista completa extraída das
165 entrevistas). O que só se descobre fora do quiz ficou fora de propósito: sofisticação do mercado e ofertas
escaladas (espionagem), preço ótimo (A/B com tráfego), nome do mecanismo (teste de anúncio), LTV e reembolso (vendas).
Mudanças:

| Gap (item da VTurb) | Mudança |
|---|---|
| Crenças que o público já tem e o "culpado" ("mecanismo bom é o que a galera JÁ acredita", João Campos; "tirar a culpa") | Nova tela **Crenças** nos dois quizzes: "Com quais destas frases você concorda?" (5 frases indiretas + Nenhuma) |
| O que mais falta: conhecimento, prática, recurso ou suporte (Jim Edwards; diz o formato do front e do upsell) | Vet: **"Que formato mais te ajuda"** (preferência declarada, sinal fraco) virou **"Para resolver [dor], o que mais te falta hoje?"** |
| O que já tentou e o que faltou ("a única coisa que faltou") | Vet: "De quem já comprou" virou **"Qual foi o último curso que você comprou e o que faltou nele?"**; donos: nova aberta **"O que faltou na última consultoria, mentoria ou curso de gestão?"** |
| Testar 3 tickets; low ticket validado em R$ 27–37; intenção declarada é fraca | Teste de preço com **37 / 97 / 197** (~50 por preço em 150), **Sim/Não** (sem "Talvez") e, no Não, **"O que pesou mais?"** (preço / não é prioridade / outro formato / não confio) |
| ICP do high ticket: urgência ("quando quer resolver?") | Donos: nova **Urgência** ("Quando você quer resolver [dor 1]?") |
| Nível de entrega multiplica o preço (ensina 1x, faz com 2x, faz por 3x) | Donos: **Formato** virou **"Que tipo de ajuda faria mais sentido?"** (curso sozinho, imersão, acompanhamento em grupo, grupo de donos, alguém implementando junto, ferramentas) |

Para não alongar: saíram "Quem paga seus cursos" (vet) e "Clientes que voltaram" (donos), que virou uma opção do "Hoje,
você sabe". No diagnóstico de donos, a frente Clientes passou a ser 100 (marcou que sabe) ou 40 (não marcou).

## Regras de decisão (fechadas antes de divulgar)

A pesquisa **elimina hipóteses e ordena candidatos**; não aprova produto. A validação de verdade é por anúncio e venda
("validação é 100% por ROI, nunca por métrica intermediária", Lucas Ramos, VTurb).

- **Amostra mínima:** 150 respostas **completas** de vets (Status `respondeu` ou `enviado`). Donos: o que vier; os canais
  são sobretudo de estudantes, então o quiz de donos deve ficar abaixo de 50. Para compensar: convites 1 a 1 pelos links
  da Ana e da Heid e 8 a 10 conversas de 20 min com quem marcar "Sim" em "Quer conversar com a equipe".
- **Público do front:** formados há menos de 3 anos (coluna Momento). É o recorte da 2ª tabela
  do teste de preço no Resumo Vets.
- **Front (tráfego frio), em 3 passos:**
  1. **Tema:** as 3 dores mais citadas nesse público (Resumo Vets: Citações e 1ª escolha). Não há piso fixo de %: são 7
     opções e "Outro", e cada pessoa marca até 2.
  2. **Preço:** o teste mostra sempre o **mesmo produto** (guia digital prático; só o tema acompanha a dor da pessoa) a um
     preço sorteado (R$ 37, 97 ou 197; até 16/12 à tarde eram 47/97/197/297). Leia a coluna **R$ por 100 que viram**
     (preço × % Sim), não só o % Sim, que sempre favorece o mais barato. Com 150 completas são ~50 por preço; no público
     do front, ~15–20 por preço: leia a tendência. **Leia junto o "Por que não":** se o "Não" é sobretudo "não é
     prioridade", o problema é o tema, não o preço; só "Não: foi o preço" conta contra o preço. Abaixo de R$ 97 o Pix domina e o upsell de 1 clique morre ("no R$ 297 ~70% no cartão… o
     problema do low ticket não é o preço, é o Pix", Thiago Roas, VTurb).
  3. **Formato do material:** o conceito (Usaria na próxima semana) entre os 2 mais votados **no público do front e em mais
     de uma origem** (comunidade × story × VIP), porque a isca puxa o tema dela (ver Vieses). "O que mais falta" confirma:
     material pronto → kit/calculadora; saber o que fazer → guia; prática → casos; alguém para conferir → comunidade.
  4. **Mecanismo / promessa:** parte de uma frase de **Crenças com ≥ 60% de concordância** no público do front ("nunca
     implantar ideia 100% nova"). Frase que divide o público (30–60%) é o "+1" da cadeia de argumentos, não a base.
  Saída: 2 ou 3 candidatos de front (tema + formato + faixa de preço) para testar em anúncio com página de captura.
- **Upsell / order bump:** a 2ª dor mais citada no público do front (a 2ª escolha da dor vet; donos têm "Dor 2"), o 2º
  conceito e "O que mais falta" (quem marca "alguém para conferir" é o público de comunidade/acompanhamento). Forma de pagamento real (proporção Pix × cartão das vendas da Black
  na Yampi/Kiwify) cruzada com "Cartão de crédito".
- **Backend:** vets com "Daqui a 2 anos = clínica própria" + prazo + capital = ponte para a mentoria de 6 meses (R$ 7 mil);
  donos: maior valor já pago + faturamento + tipo de ajuda + quem decide = 6 × 12 meses (R$ 20 mil) / mastermind ("alguém
  implementando comigo" aceita preço maior: feito com/para você); "Sim" para conversar = comercial, **na ordem da
  Urgência** (este mês → 3 meses → este ano). Crenças de donos dão a base da copy da mentoria.
- **Comportamento passado vale mais que intenção:** "Investiu em 12 meses", "Já comprou" e "Maior valor já pago" pesam mais
  que "Compraria" e "Investiria" ("formulário mente", Matheus Lourenço, VTurb).
- **Lista de espera (vet):** sinal fraco (não custa nada e o WhatsApp já foi dado). Use para ordenar conceitos e como lista
  de aviso do lançamento; demanda real só com pré-venda ou sinal pago.
- **Qualidade:** exclua quem respondeu rápido demais (coluna "Segundos por tela": menos de ~2 s nas perguntas de lista);
  linhas com "Foi para o quiz…" não contam no público de origem; comprador × não comprador sai do cruzamento do WhatsApp
  com a base de vendas e da UTM da comunidade. "Ordem das opções" permite checar viés de posição.

## Vieses conhecidos (leia os números com eles em mente)

- **A isca seleciona o tema:** o quiz vet abre com risco e termo, então tende a inflar "Kit de termos", "Medo de processo" e
  "Consulta e conversa com o tutor"; o de donos abre com caixa e infla "Caixa e lucro". Compare por origem e desconte.
- **Respostas identificadas:** o WhatsApp entra na 3ª pergunta (decisão da equipe, para não perder quem para no meio).
  Perguntas como "medo de errar", insegurança e renda saem depois disso e tendem ao socialmente desejável ("anonimizar
  pesquisa para a pessoa admitir o vergonhoso", David Deutsch, VTurb). Leia essas como piso, não como retrato.
- **Público quente:** quem responde segue a Maria e a Belle ou já comprou; não é tráfego frio.

## Diagnóstico mostrado no fim (calculado só pelas respostas)

- **Vet:** fase pelo Momento (estudante = Base; formado há menos de 1 ano = Primeiros
  plantões; 1–3 anos = Consolidação; 3 anos ou mais = Construção) + prioridade pela dor. Quem ainda não atende vê textos
  próprios nas dores de carreira (plantões, clientes, renda, processo).
- **Donos:** 3 frentes de 0 a 100. Dinheiro = 60% do que sabe hoje (pergunta 6) + 40% de onde controla (8); Equipe e
  tempo = quanto ainda atende (5), com piso de 50 em clínica de até 3 pessoas (4); Clientes = marcou "Quantos clientes
  voltaram nos últimos 3 meses" no "Hoje, você sabe" (100) ou não (40). Até 16/12 à tarde era uma pergunta própria (sei
  100, tenho uma ideia 60, não sei 20). Mostra a frente mais fraca; em clínica de até 3 pessoas "Equipe" não disputa,
  e Dinheiro vence quando fica a até 10 pontos da mais fraca (é a base das outras e o tema da planilha). Faturamento não
  entra. Ramo "vou abrir": prontidão = peças que já tem (ponto, sócio,
  capital, plano) de 4.
- Vai para a planilha na coluna Diagnóstico e, como `frente`, no evento da Meta.

## Antes de divulgar

1. **Sem `Lead` padrão (16/12):** o quiz não dispara mais `Lead`. Quem deixa o WhatsApp gera o evento próprio
   `PesquisaContato` (navegador + API de Conversões, mesmo `event_id`) nos pixels 1393732806282634 e 1701576724241276;
   no fim, `PesquisaVet` / `PesquisaClinica`. As campanhas e os públicos de `Lead` não são afetados.
2. **Linhas de teste:** a Data Table e as abas Vets e Donos foram zeradas em 16/12. Depois dos seus testes com
   `?interno=1`, rode de novo o fluxo n8n "AS · Pesquisa 2027 · Limpeza dos testes (temporário)" (apaga `interno = true` e
   `pid` começando com `teste-`; não tem simulação ligada, apaga de verdade) e limpe as linhas internas das abas Vets e
   Donos. Depois arquive o fluxo de limpeza.
3. **Revisão jurídica do termo** (ver Iscas).
4. Testar no celular com `?interno=1` nos dois quizzes, inclusive dentro do navegador do Instagram (baixar o .xlsx e o
   .docx; se o .docx não abrir no app, o aviso manda abrir no navegador ou usar o PDF).
5. Meta: `?test_event_code=CÓDIGO` (aba Testar eventos) vai também no envio do servidor.

## Testar

- `/pesquisa-vet/?interno=1` e `/pesquisa-clinica/?interno=1`: grava com Interno = sim (fica fora do Resumo) e não manda
  nada à Meta nem ao PostHog. `?refazer=1` zera o estado do navegador.
- Envio que falha fica guardado e sai de novo (10 s, 30 s, 90 s, quando a rede volta, ao esconder a aba e na próxima
  visita). O `?de=…&rid=…` do redirecionamento sai da barra de endereço logo depois de lido, então um link copiado e
  compartilhado não herda o redirecionamento de outra pessoa.
- No computador o webhook só aceita a origem black.amarsaber.com.br (CORS): teste no site publicado.
