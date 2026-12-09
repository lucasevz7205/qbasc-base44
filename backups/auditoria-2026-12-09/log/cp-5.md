# Auditoria 2026-12-09 · cp-5 (Sistemas eleitorais)

Arquivos alterados: `src/data/kits/cp/cp-5/mapa.json`, `itens.json` e `cartoes.json`. Backup intacto em `backups/auditoria-2026-12-09/cp/cp-5/`.
Veredito: completar. Nenhum item ou cartão foi apagado. Um item foi arquivado (`cp-e04-q114`). Todo item, cartão ou nó mexido leva `"revisadoAuditoria": "2026-12-09"`; os novos e os reescritos levam também `"origem": "auditoria 2026-12-09"`, `"revisaoCegaPendente": true` e `dificuldadeAutor`. Nos reescritos, a origem antiga ficou em `origemAnterior` e os campos da revisão cega antiga (gabarito_cego, mecanismo_cego, concorda_*, trecho_decisivo_item) foram retirados; `status_revisao` indica revisão cega pendente. Não havia `gabaritoDiscriminador` nos itens reescritos.

## Fontes conferidas
- Código Eleitoral (Lei 4.737/1965), arts. 106 a 112, texto compilado em planalto.gov.br: QE (art. 106), QP (art. 107), votação nominal mínima de 10% (art. 108), sobras pelas maiores médias e 80/20 (art. 109, I a III e § 2º, redação da Lei 14.211/2021), suplentes sem votação mínima (art. 112, parágrafo único).
- Lei 13.165/2015, art. 4º, planalto.gov.br: criou os 10% do art. 108 e a redação anterior do art. 109, § 2º (só disputava as sobras quem tivesse obtido o QE).
- EC 97/2017, arts. 1º e 2º, e CF, art. 17, § 1º, planalto.gov.br: coligação vedada nas proporcionais a partir das eleições de 2020.
- CF, art. 45, § 1º, planalto.gov.br: de 8 a 70 deputados por estado e DF.
- STF, notícia oficial de 28/2/2024 (noticias.stf.jus.br), ADIs 7.228, 7.263 e 7.325: por maioria, todos os partidos participam da última fase das sobras (afastada a exigência 80/20 nessa fase); invalidada também a regra do art. 111 (sem QE, elegem-se os mais votados); efeitos fixados para 2024 (6 a 5).
- STF, notícia oficial de 13/3/2025, EDs nas ADIs 7.228 e 7.263: o entendimento vale desde as eleições de 2022 (modulação sem os oito votos exigidos).
- Ciência política: Nicolau e Schmitt, “Sistema eleitoral e sistema partidário”, Lua Nova n. 36, 1995 (SciELO): D’Hondt de maiores médias favorece os maiores partidos e é a fórmula usada no Brasil; magnitude = número de cadeiras do distrito, aspecto mais importante; quanto maior M, mais fácil para partido pequeno. Comissão Nacional de Eleições de Portugal (cne.pt), “Método de Hondt”: divisores 1, 2, 3...; cadeiras aos maiores quocientes.

## 1. Mapa (antes → depois)
- **Novo nó** `est-a04-r6.3.5` “Regras vigentes de distribuição das cadeiras no Brasil”, filho de `est-a04-r6.3`, com cinco folhas:
  - `r6.3.5.1` Votação nominal mínima de 10% (Lei 13.165/2015)
  - `r6.3.5.2` Sobras pelas maiores médias
  - `r6.3.5.3` Regra 80/20 nas sobras (Lei 14.211/2021)
  - `r6.3.5.4` Decisão do STF sobre as sobras (ADIs 7.228, 7.263 e 7.325)
  - `r6.3.5.5` Fim das coligações nas eleições proporcionais (EC 97/2017)
- **Novo nó** `est-a04-r6.3.6` “Fórmula eleitoral e magnitude do distrito”, com as folhas `r6.3.6.1` Método D’Hondt e `r6.3.6.2` Magnitude do distrito.
- Antes: `r6.3` tinha 4 subramos (r6.3.1 a r6.3.4) e o mapa 28 nós. Depois: 6 subramos e 37 nós. Todos os novos nós levam `x` (e, src, cit, trap) e `"origem": "auditoria 2026-12-09"`.
- `est-a04-r6.3.3` (Quociente eleitoral e partidário): antes sem `x.nota`; depois `x.nota` avisa que atingir o QE deixou de ser condição absoluta (80% nas sobras, Lei 14.211/2021; última fase aberta a todos, STF) e remete ao nó r6.3.5.
- `est-a04-r6.3.4.1` (Puxadores de votos): `x.nota` antes: “Novo requisito individual (Lei 13.165/2015 e Lei 14.211/2021): o texto-fonte está embaralhado e não permite confirmar o percentual exato; a regra não foi detalhada além da citação literal (p. 54).” Depois: requisito confirmado em fonte oficial (10% do QE, CE, art. 108, Lei 13.165/2015), com remissão ao nó r6.3.5.1. A nota antiga ficou em `x.notaAnterior`.

## 2. Itens novos (14): `cp-e04-q116` a `cp-e04-q129`
| Item | Nó | Ponto | Gab. | Mec. | Dif. autor |
|---|---|---|---|---|---|
| q116 | r6.3.5.1 | Vaga sem candidato com 10% vai para as sobras (art. 108, p. ún.) | C | V1 | 2 |
| q117 | r6.3.5.1 | Suplente não precisa de votação mínima (art. 112, p. ún.) | E | F5 | 2 |
| q118 | r6.3.5.2 | Caso numérico: maior média (A) × maior resto (B) | E | F3 | 3 |
| q119 | r6.3.5.2 | Art. 109, III: esgotados os candidatos, maiores médias | C | V1 | 2 |
| q120 | r6.3.5.3 | 80% partido / 20% candidato (item troca 20% por 10%) | E | F4 | 2 |
| q121 | r6.3.5 | Caso: partido com 84% do QE e candidato com 22% disputam as sobras | C | V1 | 3 |
| q122 | r6.3.5.4 | STF afastou 80/20 na última fase das sobras | C | V1 | 2 |
| q123 | r6.3.5.4 | Efeitos: desde 2022 (EDs de 2025), não só de 2024 | E | F8 | 3 |
| q124 | r6.3.5.5 | EC 97/2017 veda coligação só nas proporcionais | E | F1 | 2 |
| q125 | r6.3.6.1 | Caso D’Hondt, 7 cadeiras: A 3, B 2, C 1, D 1 | C | V1 | 3 |
| q126 | r6.3.6.1 | D’Hondt usa 1, 2, 3... (item atribui os ímpares da Sainte-Laguë) | E | F3 | 2 |
| q127 | r6.3.6.2 | Magnitude = cadeiras; maior M facilita partido pequeno | C | V1 | 2 |
| q128 | r6.3.6.2 | Caso: 5% dos votos em SP (70) × estado de 8 cadeiras | C | V1 | 3 |
| q129 | r6.3.6 | Nicolau e Schmitt: D’Hondt favorece os maiores; não explica sozinho a fragmentação | E | F3 | 2 |

Todos em três parágrafos (contexto / comando / assertiva), assertivas de 27 a 35 palavras, 7 C e 7 E, F3 em 3 dos 7 E. Nível final = nível do autor até a revisão cega.

## 3. Itens reescritos
- **cp-e04-q93** (E, nó r6.3.4.1): dependia do “exemplo da aula” (C2 com 20 mil votos). Agora traz o caso completo no contexto (QE 100.000; C1 com 250.000; P com 290.000; C2 com 15.000) e cobra a votação nominal mínima: a assertiva diz que C2 não ocupa a 2ª vaga por exigir-se 20% do QE; o certo são 10% (art. 108), e 20% é o patamar das sobras. Mecanismo F4 mantido; dificuldade 2 → 3 (caso concreto com combinação de regras).
- **cp-e04-q88** (E, nó r6.3.3): comentário atualizado com a regra vigente (art. 106; 10% do art. 108; 80/20 do art. 109, § 2º; STF com efeitos desde 2022). A cauda da assertiva (“cada partido precisa atingi-lo para que um de seus candidatos seja eleito”) deixou de ser verdadeira com a Lei 14.211/2021 e a decisão do STF, o que daria ao item dois pontos errados; foi trocada pela regra de arredondamento do art. 106. O ponto testado (divisor = lugares a preencher, não eleitores aptos) e o gabarito ficaram iguais. F3 e dificuldade 1 mantidos.

## 4. Duplicação e arquivamento
- **cp-e04-q114** (C, nó r6.1.1) arquivado com `"arquivadoPorAuditoria": "2026-12-09"` e `motivoArquivamento`: era o espelho C de q115 (mesmo ponto, mesmo texto, só a troca “combinação” × “substitui”). Mantido **q115** (E, F3).

## 5. Reestruturação dos enunciados antigos
- Dos 31 itens antigos ativos (q68 a q72, q74 a q98 e q115), 29 passaram de um parágrafo para dois (comando / assertiva), separados por quebra de linha; q88 e q93 ficaram com três (seção 3). Texto das assertivas, gabarito, mecanismo e dificuldade mantidos. No q115, o comando “a respeito de "Três tipos de sistema", conforme o material da Aula 04” virou o comando padrão do kit.

## 6. Cartões novos (15): `cp-e04-c130` a `cp-e04-c144`
- c130 (r6.3.5, três fases); c131, c132, c133 (r6.3.5.1: 10%, Lei 13.165/2015, suplentes); c134 (r6.3.5.2: votos ÷ lugares + 1); c135, c136 (r6.3.5.3: 80% partido, 20% candidato); c137, c138 (r6.3.5.4: última fase; efeitos desde 2022); c139 (r6.3.5.5: EC 97/2017); c140, c141 (r6.3.6.1: divisores 1, 2, 3...; favorece os mais votados); c142, c143 (r6.3.6.2: cadeiras do distrito; 8 e 70); c144 (r6.3.6: magnitude como aspecto mais importante).
- Respostas de 1 a 5 palavras; fonte em campo separado; `revisaoCegaPendente: true`. Nenhum cartão antigo tinha resposta acima de 12 palavras.

## 7. Validação
- Os três JSON abrem sem erro (node). Ids únicos: 46 itens, 53 cartões, 37 nós. Todo `no` de item e de cartão existe no `mapa.json`.
- Todo nó do mapa tem ao menos 1 item ativo e 1 cartão.
- Itens ativos: 45 (1 arquivado): **23 C / 22 E**. Dificuldade dos ativos: 22/16/7 (meta para 45: 22/15/8, dentro da tolerância).
- `node scripts/check-kit-dificuldade.mjs cp-5`: **OK**, 46 itens · 23/16/7 (meta 23/15/8). O script conta também o item arquivado (q114, nível 1). Antes: FORA, 32 itens · 23/8/1 (meta 16/11/5). Nenhum nível de item antigo foi mudado só para fechar a conta; a subida de q93 (2 → 3) decorre da reescrita como caso concreto.

## Pendências
- Revisão cega (Sonnet) dos 14 itens novos (q116 a q129), dos 2 reescritos (q88, q93) e dos 15 cartões novos. Se a revisão mudar níveis, reconferir o 3-2-1.
- `scripts/check-kit-dificuldade.mjs` não exclui itens com `arquivadoPorAuditoria`; aqui o resultado fica OK nas duas contagens, mas vale ajustar o script.
- Distribuição por hierarquia: o ramo `est-a04-r6.3` tem 6 subramos diretos e só 1 item (q83) e 2 cartões (c93, c94) presos nele; a falta já existia antes (4 subramos, 1 item). Os ramos r6.1, r6.2 e r6.4 também estavam abaixo da conta (q72; q75; q96).
- Assertiva abaixo de 25 palavras, fora do escopo desta rodada: q94 (21 palavras).
- O texto do nó r6.3.3 (`x.e`, da aula) ainda diz que o partido “precisa atingir” o QE para eleger; ficou só a nota de regra vigente, sem mexer no texto da fonte.
- Não usado por falta de fonte oficial conferida: o que substitui a regra do art. 111 invalidada pelo STF (quando nenhum partido atinge o QE). O mapa só registra a invalidação.
