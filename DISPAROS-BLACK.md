# Disparos individuais até o fim da Black (13/11 a 30/11)

Decisões de 12/11, tomadas pelo Mateus numa discussão por perguntas. São templates de WhatsApp pelo Kommo (número
5052), com duas frentes de peso igual: vender mais Guia e vender a Formação Completa. Live curta e fim do frete grátis
entram depois, quando tiverem data.

## Por que assim: o que a fila mostrou (12/11, 690 pessoas)
| Mensagem | Receberam | Compraram | Falha de envio |
|---|---|---|---|
| `as_cartao_recusado` | 29 | 16 (55%) | 2 |
| `as_pix_expirou` | 21 | 10 (48%) | 1 |
| `as_checkout_15min` | 58 | 7 (12%) | 2 |
| `as_vip_convite` (frio) | 143 | 7 (5%) | 28 (20%) |
| `as_vip_lancamento` (frio) | 387 | 7 (2%) | 21 (5%) |

- Mensagem colada a uma ação recente vende. Mensagem fria vende pouco:
  - quem saiu do grupo: 1 compra em 289;
  - quem se cadastrou e não entrou: 5 em 164.
- Ninguém recebia mensagem individual em dois públicos:
  - os compradores sem a Formação;
  - quem clicou em comprar na LP e não fez pedido (94 identificados entre 10 e 12/11).

## Regras
| Tema | Regra |
|---|---|
| Públicos | Compradores sem Formação · Fora do grupo sem compra · Clicou e não comprou · **No grupo sem compra, só com a pergunta da objeção (13/11)** |
| Conteúdo | Sempre oferta direta, variando o gancho: serve pra mim, parcela por dia, Formação junto, valor por aula, prova |
| Horário | Campanha dos compradores às 14h (até 16h45), de quem não comprou às 17h (até 18h45) e da reta final (27, 29 e 30/11) às 19h (até 20h45), desde 13/11; vendedoras até 21h; automático só das 8h às 21h |
| Botões | Positivo + "Tenho uma dúvida". Os dois levam a pessoa para a vendedora (💬 no painel) |
| Saída | Rodapé "Responda SAIR para não receber mais" nos templates de campanha |
| Painel | **Tudo o que for para as vendedoras aparece no painel comercial** |
| Choque com a automática | A campanha sai; a mensagem automática da pessoa passa para o dia seguinte, no mesmo horário |
| Limite do painel | 4 templates por pessoa, com 48 h entre eles, para compradores e quem clicou (os outros seguem com 2) |
| Quando um disparo sai do calendário | Qualidade do número cai para média **ou** compra abaixo de 1% em 72 h |
| Quem não recebe campanha | Quem tem `erro_envio` na fila (a Meta já recusou) |

## Preço e condição (no 1:1, a vendedora decide)
- **Pergunta primeiro:** quando a pessoa responde, a vendedora pergunta o momento e a dúvida dela antes de oferecer.
- **Formação Completa:** piso de R$ 150. Para quem recebeu `vd_formacao_aula` ("menos de R$ 2 por aula"), no máximo
  R$ 222, que é o que faz a frase valer para quem tem 111 aulas.
- **Esteira (Guia + Formação):** R$ 697 (Formação a R$ 200), válida até 23h59 do dia seguinte.
  - **Nunca vai para quem já comprou qualquer bônus** (Formação, esteira ou combo) na Yampi ou na Kiwify. A conferência
    é por e-mail, CPF e telefone; na dúvida, não vai.
- **Desconto no Guia:** só quando a pessoa trava no preço.
- **Indicação:** quem indica e quem compra pela indicação ganham +3 meses de comunidade cada um.

## Públicos
| Público | Quem | Tamanho (12/11) | Quem envia |
|---|---|---|---|
| A | Fora do grupo, sem compra: `vip_cadastro` (cadastrou e não entrou) e `vip_saiu` (saiu do grupo) | ~336 (80 + 256) | automação, 17h |
| B1 | Comprou a Black 2026 e não tem Formação | 101 | automação, 14h |
| B2 | Comprou o Guia de 01/11/2025 até antes da Black 2026 e não tem Formação | 749 (628 da Black 2025) | automação, em 3 levas de ~250 |
| C | Clicou em comprar na LP (identificado pelo WhatsApp) e não fez pedido em 15 min | contínuo | automação e vendedora |
| Pesquisa | Respondeu a pesquisa da live e não comprou | — | vendedoras (painel) |
| G | Está no Grupo VIP e não comprou (13/11) | 954 | automação, 150 por noite de 14 a 27/11 |

## Calendário (individual)
O Grupo VIP segue o calendário de `GRUPO-VIP-MENSAGENS.md`.

**Contínuo:**
- recuperação de cartão, Pix e carrinho;
- **C:** `vd_condicao_pagamento_v2` 15 min depois do clique (só das 8h às 21h; fora disso, às 8h), depois `vd_retorno_condicao` (vendedora, 48 h) e `vd_parcela_dia_v2` (vendedora, 7 dias);
- **lembretes:** `as_boleto_vence` às 10h do dia do vencimento e `as_pix_pendente` 24 h depois de um Pix da Kiwify não pago.

| Dia | Individual |
|---|---|
| qui 12/11 | 19h `as_prova` → 102 fora do grupo · pesquisa da live: `vd_pesquisa` pelo painel, até 21h |
| sex 13/11 | 10h triagem/prova (checkout e Pix) · 19h `as_prova` → 200 fora do grupo · **14h B1 `vd_formacao_aluno_v2` → 133** · **14h B2 1ª leva `vd_formacao_cliente_v2` → ~250** |
| sáb 14/11 | 10h triagem → 9 · 19h `as_prova` → 36 · **14h B2 2ª leva → ~250** · **17h G `vd_objecao` → 150** |
| dom 15/11 | 10h triagem → ~106 · **14h B2 3ª leva → ~250** · **17h G → 150** |
| seg 16/11 | 10h triagem → ~200 · **17h pesquisa da live, 2º toque pela objeção marcada (`p-1611`)** · **17h G → 150** · respondeu a objeção começa (`r-objecao`) |
| ter 17/11 | 10h triagem → 36 (fim da sequência automática de quem está fora do grupo) · **17h G → 150** |
| qua 18/11 | **17h A → todos de A:** quem saiu do grupo recebe `vd_objecao`, quem só cadastrou recebe `vd_serve_pra_mim` · **17h G → 150** · **14h B `vd_formacao_prova`** (18 a 21/11; até 300 por dia em 18/11, sem teto desde 19/11) |
| qui 19/11 | 14h B (sem teto: termina os ~390 restantes) e 17h G (sem teto) continuam |
| sex 20/11 | 14h B e 17h G continuam |
| sáb 21/11 | **17h A (só `vip_cadastro`) `vd_parcela_dia_v2`** · **17h engajados sem compra `vd_video_historia` (`e-2111`, 21 e 22/11)** |
| dom 22/11 | **14h indicação `vd_indicacao`** → compradores da Black (Lista "1 · Upsell" e "Comprou tudo") · 17h G |
| seg 23/11 | **14h base antiga `vd_curso_comunidade_v2` (`c-2311`), até 300 por dia (teto decidido em 23/11); o que não sair no dia 23 vai no dia 24** |
| ter 24/11 | **17h A (só `vip_cadastro`, sem bônus) `vd_esteira_v2`** |
| qua 25/11 | **14h B `vd_formacao_aula`**, até 300 por dia de 25 a 28/11 |
| sex 27/11 | **engajados sem compra `vd_black_friday` (`e-2711`) a partir das 14h**, depois do B na tarde e das campanhas da noite |
| sáb 28/11 | 10h reta final `as_reta_3dias` |
| dom 29/11 | **engajados sem compra `vd_amanha_acaba`** (`e-2911`), a partir das 14h |
| seg 30/11 | 9h `as_ultimo_dia` · `as_ultimas_horas` (`e-3011`) a partir das 14h · **14h B `vd_formacao_ultimo`** (`b-3011`, ligada em 30/11: o desconto da Formação também acaba às 23h59) |

G segue às 17h, 150 por dia, até acabar o público (cerca de 7 noites, até ~21/11). As noites que sobram ficam livres
para a live e o fim do frete grátis.

## Templates (Kommo)
Os textos estão em `KOMMO-TEMPLATES-FICHA.md`, seção "Templates de campanha (12/11)".
- **Versões em uso:** as `_v2` (com o rodapé "SAIR"). As versões sem rodapé (`vd_formacao_aluno`, `vd_formacao_cliente`, `vd_condicao_pagamento`, `vd_parcela_dia`, `vd_esteira`) ficam no Kommo, mas nenhum fluxo usa.
- **Fora de uso:**
  - `vd_grupo`: a frase "acompanhando a Black" é falsa para quem está fora do grupo;
  - `vd_retorno`: diz "está esgotando" e só pode ir se isso for verdade.

## Medição
Cada disparo grava a campanha no lead e na fila. Na manhã seguinte de cada disparo:
- qualidade do número no WhatsApp Manager;
- respostas;
- bloqueios e "SAIR";
- compras em 72 h, pelo telefone cruzado com a aba Compras.

## Como funciona (n8n, 12/11)
**Envio:** a campanha usa a mesma ação "enviar" do painel. Valem as regras do painel, a pessoa fica com uma vendedora e tudo aparece no painel.

| Peça | O que faz |
|---|---|
| Data table **AS · Base Guia sem Formação** (`xWIsyS1KF1n7RRId`) | 749 compradores do Guia de 01/11/2025 até antes da Black 2026, sem Formação (Yampi + Kiwify, por e-mail, CPF e telefone) |
| **AS · Comercial (lista)**: nós `Ler base do Guia` e `Ajustar lista` | Põem essa base no painel (lista "1b · Base do Guia", motivo "Comprou o Guia antes da Black, falta a Formação"). Também mostram em 💬 quem está fora do grupo e respondeu uma mensagem de venda |
| **AS · Painel comercial (API)**, nó `Preparar envios` | Bots dos templates novos; motivo da base do Guia; até 4 mensagens para compradores sem Formação. Pedido com `campanha: true` não conta no teto de 300, não tem limite por pessoa (as 48 h valem) e não tira a pessoa da fila da recuperação. O registro grava `campanha = sim` |
| **AS · Comercial (respostas)** | Ações `indicar` e `sair`. "Sair" marca "Não quer" e põe a fila em `saiu`; qualquer outra resposta põe a fila em `vendedora` (a automação para) |
| **AS · Kommo enviar**, nó `Config do Kommo` | O passo `as_prova` roda o bot do `as_prova_v2` (53183, "+2.000"); bots dos lembretes de boleto (53185) e Pix (53187) |
| **AS · Disparos de campanha** (`P6NU3k2se6OtQqG9`) | A cada 5 min, das 14h às 16h45 (compradores), das 17h às 18h45 (quem não comprou) e das 19h às 20h45 (reta final), nos dias do calendário (nó `Campanha de hoje`). Manda até 25 pessoas por rodada pela ação "enviar" do painel e registra em **AS · Campanhas** (`e3N0w9GCu0OELYXp`) |

**Quem é cada público na aba Comercial · Black:**
| Público | Regra |
|---|---|
| B1 | Motivo "Comprou o Guia, falta a Formação" |
| B2 | Motivo "Comprou o Guia antes da Black, falta a Formação". A leva (0, 1 ou 2) sai da chave |
| A | Lista "3 · Grupo", saiu ou nunca entrou no grupo |
| A_CAD | Só quem cadastrou e nunca entrou |
| G | Lista "3 · Grupo" e Grupo "no grupo". Ordem: respondeu a pesquisa da live → Prioridade quente → morna → fria |

Todos precisam estar com Situação 🟢 e sem "Não quer".

**Campanhas de uma noite e de várias (13/11), nó `Campanha de hoje`:**
- `dia`: uma noite só. `de`/`ate`: a campanha segue nas noites seguintes até acabar o público.
- `turno` (13/11): `tarde` (14h às 16h45, compradores), `noite` (17h às 18h45, quem não comprou) ou `reta` (19h às 20h45, reta final: 27, 29 e 30/11). Cada rodada só manda as campanhas do turno da hora.
- `max_noite`: teto **por dia** (o nome ficou de antes), que conta as tentativas do dia. Sem teto, vai todo o público.
  - Cada rodada manda até 25 pessoas. Na tarde (34 rodadas) cabem até 850; na noite e na reta (22 rodadas cada), até 550.
  - A ordem da lista é a prioridade dentro da rodada.
- **Recusa do painel** (por exemplo, menos de 48 h desde a última mensagem): a pessoa volta a ser tentada no dia seguinte, se a campanha continuar.
- `por_grupo`: template diferente pela coluna Grupo. No toque A de 18/11, quem saiu do grupo recebe `vd_objecao`.
- A pessoa nunca recebe duas vezes o mesmo template de campanha.

**Objeção do grupo (13/11):** `vd_objecao` pergunta o que ficou faltando, com três botões.

| Botão | Resposta na aba | Objeção na aba |
|---|---|---|
| Preço | "Objeção: preço" | "Preço" |
| Serve pra mim? | "Objeção: serve pra mim?" | "Serve para mim?" |
| Outra coisa | "Objeção: outra coisa (ver no Kommo)" | em branco, a vendedora escolhe |

Os bots de resposta são do Kommo; o fluxo "AS · Comercial (respostas)" grava a resposta.

**Horários livres, só para quem tende a converter (13/11):** a regra é mensagem colada a uma ação. Pelos números da
fila, cartão recusado converte 55%, Pix vencido 48% e pedido de link 44%, contra 0,3% a 3% da mensagem fria.

| Campanha | Público | Mensagem | Quando |
|---|---|---|---|
| `r-objecao` | **R**: respondeu "Preço" ou "Serve pra mim?" ao `vd_objecao` há 48 h ou mais, não comprou e não recebeu outra mensagem do comercial depois (🟢 ou 💬) | Preço → `vd_parcela_dia_v2` · Serve pra mim? → `vd_serve_pra_mim` | Contínuo, às 17h, de 16 a 30/11 |
| `p-1611` | **P**: respondeu a pesquisa da live e não comprou | Pelo que pesou na pesquisa: edição anterior → `vd_formacao_cliente_v2`; valor → `vd_parcela_dia_v2`; momento → `vd_serve_pra_mim`; resto → `vd_condicao_pagamento_v2` | Seg 16/11, 17h |
| `c-2311` | **C**: base antiga do Guia (lista 1b) que nunca respondeu o comercial | `vd_curso_comunidade_v2` (bot 53329), link do downsell da vendedora (R$ 187) | Seg 23 e ter 24/11, 14h, até 300 por dia (23/11: teto decidido pelo usuário; o que não sair no dia 23 vai no dia 24) |
| `e-2711` | **E**: engajado sem compra, ou seja, Lista 3, 2b ou 2c e pelo menos um sinal: respondeu o comercial, pediu o link, respondeu a pesquisa, ou Prioridade quente ou morna (🟢 ou 💬) | `vd_black_friday` (bot 53305; o botão "Quero o link" chama o `VD · Link`, bot 53301), link da Black da vendedora | Sex 27/11, 19h |
| `e-2911` | **E** (mesmo público de 27/11) | `vd_amanha_acaba` (bot 53333; "Quero o link" → `VD · Link`) | Dom 29/11, 19h (penúltimo dia) |
| `e-3011` | **E** | `as_ultimas_horas` (bot 50247) | Seg 30/11, a partir das 14h; respeita a fadiga desde 30/11 de manhã (análise de conversão: 0,3% no e-2911) |

**30/11, último dia (decisões do usuário de manhã):**
- Restam menos de 30 Guias impressos (a aba "Estoque · Guia" está errada, mostrava 243). As 3 mensagens dos grupos VIP
  (9h, 19h e 23h) foram refeitas com a linha "📦 *Restam menos de 30 Guias impressos.* Quando acabar, acabou." (o
  SendFlow não edita agendada: criei as novas e cancelei as antigas).
- Estoque (revisto às 9h): o estoque é do usuário (a Kiwify controla, 29 restantes às 9h; ele pausa os anúncios). A
  conferência das :07 e :37 conta os Guias pagos depois das 8h45 só para a comunicação: às 18h37 as mensagens dos
  grupos das 19h e 23h passam a dizer "Restam só N" (a das 23h de novo às 22h37). Se esgotar ("só encerrar"): desligo
  `e-3011`, `l-link`, `k-desistiu` e `r-objecao`, cancelo as mensagens dos grupos que faltarem e aviso nos grupos com
  o texto aprovado pelo usuário. A `b-3011` (Formação) continua.
- `k-desistiu` também às 14h de 30/11 (segunda linha com o mesmo id, sem envio duplicado): público mais quente antes
  de o Guia esgotar.
- Conversão por público (última mensagem nas 72 h antes de pagar, teto sem grupo de controle, R$ 0,35 por mensagem):
  K 4,9% (~79x) · R 2,8% (~37x) · E 0,8% (~12x; caiu de 1,0% para 0,3% entre 21 e 29/11) · G 0,8% (~11x) · B 0,4%
  (~3x) · C e A 0% (1.013 mensagens sem venda). Campanhas ~10x no total; recuperação automática ~33x. Para as próximas:
  priorizar sinais de intenção (Pix/carrinho, link pedido, objeção), no máximo 2 mensagens por público, sem bases frias.
- Conferido no painel: quem recebe mensagem automática fica 24 h sem campanha, então o `as_ultimas_horas` não sai em
  dobro (quem recebe o `as_ultimo_dia` às 9h só recebe o das 19h pela automação).
- A `e-3011` começa às 14h, e não às 19h: desde 19/11 as campanhas da reta também usam a tarde e a noite.

- **Reta final (29 e 30/11):** nas campanhas `vd_amanha_acaba` e `as_ultimas_horas`, o painel aceita 20 h entre mensagens
  do comercial, e não 48 h (`TEMPLATES_RETA` no `Preparar envios`). Assim quem recebe em 29/11 também recebe as últimas
  horas em 30/11.
- **Fadiga:** quem ignorou 3 campanhas seguidas, sem nenhuma resposta ao comercial depois delas, não recebe a próxima. A
  exceção são as campanhas com `ignora_fadiga`.
- **Fonte das respostas:** o nó `Ler respostas` lê a AS · Comercial envios.
- **Bots no painel:** os bots dos dois templates novos entraram em `BOTS` do `Preparar envios` em 13/11.

**Pediu o link e não comprou (13/11):** quem toca "Quero o link" num template automático (bot `AS · Link`) mostrou a
maior intenção de compra.
- **Origem dos números:** pelo histórico da etapa "Pediu o link" no Kommo, 52 pessoas pediram o link até 13/11 e 23 compraram.
  Dos 29 que não compraram, 18 ainda estavam na sequência automática e 9 já estavam com uma vendedora.
- **Tabela AS · Pediu o link** (`o5nGz7AbqKN9WUNG`): começou com esses 18. Daqui em diante, o fluxo de campanha registra
  sozinho quem ficou com a observação "Pediu o link" na fila (nós `Novos pedidos de link` e `Gravar pediu o link`).
- **A pessoa sai da sequência automática no lugar da triagem.** A fila vai para `vendedora` (nós `Parar sequência` e
  `Fila: vendedora (link)`), e ela aparece 🟢 no painel.
- **Campanha contínua `l-link`:**
  - manda o `vd_objecao` 24 h depois do pedido, se a pessoa não comprou;
  - "não comprou" quer dizer Lista 3, 2b ou 2c na aba;
  - roda das 8h às 20h45, de hora em hora e nas janelas da tarde e da noite;
  - começou em 13/11 às 14h.
- O cron do fluxo é `*/5 14-20 * * *` mais `5 8-13 * * *` (desde 13/11, com a noite às 17h).

**Quem responde fica com a vendedora (13/11):**
- **Lista:** a "AS · Comercial (lista)" lê AS · Comercial envios. Quem respondeu uma mensagem do comercial a partir de 13/11 vira 💬, com prioridade quente.
  - Conta botão ou texto, inclusive de campanha.
  - Falha de envio e SAIR não contam.
- **Campanhas:** como a campanha só pega 🟢, a pessoa sai dos disparos.
- **Painel:** o template volta a ser liberado 24 h depois da resposta, contando também a resposta ao comercial.

**Pendências:**
- **Lembretes de boleto e Pix:** os bots e templates existem, mas o gatilho na recuperação ainda não foi feito.
- **Indicação (22/11, campanha `i-2211`, 14h):** feita em 13/11.
  - **Público:** compradores da Black, com Lista "1 · Upsell" ou "Comprou tudo".
  - **Comprou tudo (✅):** o painel e a campanha aceitam essa Situação só para o `vd_indicacao`. No painel, aparece o botão "🤝 Enviar indicação".
  - **Link:** no envio, o `as_link` do lead (campo 881489) recebe o link da Black com
    `utm_source=indicacao&utm_campaign=indicacao_black&utm_content=ind_<chave de quem indica>`. O bot `VD · Indicar` manda
    esse link quando a pessoa toca "Quero indicar".
  - **Registro:** a venda paga na Kiwify com essa UTM entra na aba **"Indicações"** (nós `Montar indicações` e
    `Gravar indicações` da "AS · Comercial (lista)"), com quem comprou e quem indicou. A coluna **Bônus** é da equipe, que
    soma os +3 meses de comunidade aos dois. Reembolso e chargeback aparecem na aba; compra com o próprio link fica marcada
    "mesma pessoa: não vale".
  - **Aba "Indicações":** criada em 13/11.
  - **Cabeçalhos:** Pedido · Status · Pago em · Produto · Valor · Quem comprou · WhatsApp de quem comprou ·
    Email de quem comprou · Indicado por · WhatsApp de quem indicou · Observação · Atualizado em · Bônus.
- **"Clicou e não comprou":** o fluxo (15 min depois do clique) ainda não foi feito.


## Vídeos da Maria (17/11)
Três templates com vídeo, aprovados (ficha em `KOMMO-TEMPLATES-FICHA.md`), para o público mais quente:

| Campanha | Público | Template | Quando |
|---|---|---|---|
| `l-link` (contínua) | L · pediu o link há 24 h e não comprou | `vd_video_link` no lugar do `vd_objecao` (campo `trocar_em`/`trocar_para`) | a partir da troca no calendário |
| `g-objecao` (noite, até 27/11, 150 por noite) | G · grupo sem compra | **A/B por pessoa**: `vd_video_historia` × `vd_objecao` (campo `ab`/`ab_ate`) por 2 noites; depois fica o que tiver mais resposta e compra em 72 h | 2 noites a partir da troca |
| `k-desistiu` (nova, noite) | **K** · lista "2c · Não pagou o Guia (carrinho/Pix)" | `vd_video_desistiu` | até 30/11 |

Publicado em 17/11:
- **Escolher envios:** passou a entender o público K, o A/B e a troca de template.
- **Calendário em "Campanha de hoje":**
  - `l-link` troca para o vídeo em 18/11, às 8h;
  - `g-objecao` em A/B nas noites de 18 e 19/11 e depois volta ao `vd_objecao` até a decisão;
  - `k-desistiu` de 18 a 30/11, como a 1ª campanha da noite.
- **Painel API:** os 3 bots em `BOTS` (`Preparar envios`), com o link da Black no `as_link`, e os nomes na aba (`Montar atualizações`).
- **Resultado do A/B:** comparar a taxa de resposta e as compras em 72 h de `vd_video_historia` × `vd_objecao` (AS · Campanhas + aba Comercial · Black) em 20/11.

## Limite de 10 mil (19/11)
O número 5052 passou para o limite de 10 mil conversas por dia na Meta. O limite da Meta deixou de pesar; o que limita
os disparos é a velocidade do fluxo: 25 pessoas a cada 5 min, e cada rodada leva 4–5 min (~300 por hora). Subir as 25 por
rodada só faria as rodadas se sobreporem. A base inteira (aba Comercial · Black) tem ~2.500 pessoas, então 10 mil por dia
nunca é o alvo: seria mandar várias mensagens por dia para a mesma pessoa.

| Janela | Horário | Rodadas | Cabem por dia |
|---|---|---|---|
| tarde (compradores) | 14h–16h45 | 34 | ~850 |
| noite (quem não comprou) | 17h–18h45 | 22 | ~550 |
| reta (27, 29 e 30/11) | 19h–20h45 | 22 | ~550 |

**Ajustes no nó `Campanha de hoje` (publicado em 19/11):**
- sem teto por dia em `b-1811` (era 300), `c-2311` (era 350; voltou a 300 em 23/11 por decisão do usuário) e `g-objecao` (era 150);
- nova `e-2111`: engajados sem compra, noites de 21 e 22/11, `vd_video_historia` (troca para `vd_objecao` se ele vencer o A/B de 20/11);
- campanhas `turno: 'reta'` rodam também na tarde e na noite do seu dia, depois das campanhas do turno. O público E
  (~1.000) não cabia numa janela de 550; com as três janelas cabem ~1.900.

Ficam iguais: 25 por rodada e o cron, a regra de fadiga (3 ignoradas), as 48 h entre mensagens do painel e o teto de 300
por dia das vendedoras (envio manual). Com mais volume, a qualidade do número passa a depender das recusas e dos
"Não quer": acompanhar todo dia.

## Encerramento (01/12)
A Black acabou em 30/11 às 23h59 e o Guia esgotou antes. Em 01/12, a pedido do usuário:

**Fluxos n8n despublicados (14), reativáveis com "Publicar" no n8n:**
- AS · Disparos de campanha
- AS · Recuperação Black
- AS · Comercial (lista)
- AS · Comercial (conversa Kommo → painel)
- AS · Comercial (Kommo → painel)
- AS · Comercial (respostas)
- AS · Painel comercial (API)
- AS · Grupos SendFlow → Sheets
- AS · Vendas por vendedor
- AS · Planilha (fila de gravação)
- AS · Acesso antecipado Black → Google Sheets + CAPI
- AS · Teste Black → Google Sheets + CAPI
- AS · Pesquisa da live → Sheets
- AS · Formação 10 primeiros

**Mantidos ligados, porque entregam o que foi comprado:**
- AS · Kiwify (entrada): libera o Memberkit de quem paga e corta o acesso de quem pede reembolso.
- AS · Memberkit · garantir acesso: libera o curso e a Formação dos pagos na Yampi.
- AS · Acessos Black: aprova a entrada na comunidade e remove no vencimento de 3 meses.
- AS · Kommo enviar (subfluxo): não tem gatilho e só roda se outro fluxo chamar.

Os pagamentos que ainda vão compensar (boleto e Pix da Kiwify) e os reembolsos continuam sendo tratados.

**Tarefas agendadas apagadas:**
- Contagem diária dos grupos VIP
- Gasto diário do WhatsApp

As de estoque já tinham sido apagadas em 30/11.

As tabelas do n8n (pedidos, filas, campanhas) e a planilha ficam como estão, com o histórico.
