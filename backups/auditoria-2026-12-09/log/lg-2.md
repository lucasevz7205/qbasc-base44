# Auditoria 2026-12-09 · lg-2 (Categorias semânticas: gênero, número, pessoa, tempo, modo, aspecto e papéis semânticos)

Arquivos alterados: `src/data/kits/lg/lg-2/itens.json` e `cartoes.json`. `mapa.json` não foi alterado. Backup intacto em `backups/auditoria-2026-12-09/lg/lg-2/` (conferido com `cmp` antes da edição: idêntico ao kit). As mudanças foram aplicadas por um script único (fora do repositório), testado antes numa cópia do kit.
Nenhum item ou cartão foi apagado. Todo item ou cartão mexido leva `"revisadoAuditoria": "2026-12-09"`. Os reescritos e os novos levam também `"origem": "auditoria 2026-12-09"`, `"revisaoCegaPendente": true` e, nos itens, `dificuldadeAutor` (com `dificuldade` igual ao nível do autor até a revisão cega). Nos reescritos, a origem antiga ficou em `origemAnterior` ("inédito Claude") e o `gabaritoDiscriminador` antigo foi retirado.

Veredito do brief: completar (mapa bom; itens rasos, sem difíceis e sem texto-base; poucos cartões e longos; c04/c05 duplicados; 16 folhas sem cartão nem item).

## Fontes
- Conteúdo já presente no kit: `x` dos nós do mapa (Etapas 05, 06 e 07 do Legislativo Facilitado) e os trechos das etapas já citados nos comentários dos itens antigos (conferidos por script na geração do kit).
- Fonte externa (só para as classes de Vendler, que o mapa nomeia sem definir): Prestes-Rodrigues, L., "Do léxico à sintaxe: tópicos sobre a evolução da noção de aspecto", Linguagem & Ensino (UFPel), https://periodicos.ufpel.edu.br/index.php/rle/article/download/15446/9632/ — estados “se mantêm inalteradas, homogêneas”; processos culminados são durativos e “progridem em direção a um ponto final”; culminações ocorrem “instantaneamente”, “sem duração interna”. Usada em q37, q38, c43 e c44.
- Nenhum fato de lei, regimento ou jurisprudência foi usado (as normas dos textos-base são fictícias: "norma interna", "regulamento de uma comissão").

## 1. Enunciados: comando separado da assertiva (42 itens)
- Os 24 itens antigos tinham `enunciado` = comando + assertiva num só parágrafo, sem o contexto. Agora todos os 42 itens têm `enunciado` em três parágrafos separados por quebra de linha: contexto / comando / assertiva (os campos `contexto`, `comando` e `assertiva` continuam no item).
- Nos 19 itens antigos não reescritos, o texto não mudou; só o `enunciado` foi remontado.

## 2. Exemplos copiados da aula trocados (id, gabarito, nó e ponto testado mantidos)
| Item | Antes (exemplo da aula) | Agora (texto-base novo) | Gab. | Dif. autor |
|---|---|---|---|---|
| lg-2-q02 | "Ele foi a principal testemunha" | nota de gabinete: "O senador foi a principal vítima do golpe…" (sobrecomum × comum de dois gêneros) | E (F3) | 2 |
| lg-2-q07 | "Vossa Excelência tem a palavra" | ofício: "Vossa Senhoria receberá a resposta…" (3ª na concordância, 2ª no sentido) | C (V1) | 1 |
| lg-2-q10 | "A sessão começa amanhã às 9 horas" | aviso: "O prazo para apresentação de emendas termina na próxima sexta-feira" | C (V1) | 1 |
| lg-2-q19 | "A chave abriu o arquivo" | reportagem: "A tesoura cortou a fita às 10 horas" (sujeito instrumento) | C (V1) | 2 |
| lg-2-q24 | "a crítica do relator" | memorando: "A avaliação do coordenador será encaminhada…" (ambiguidade de "de") | C (V1) | 1 |
Comentário, vacina, evidência, trecho decisivo e (q02) `correcaoMinima` refeitos. Assertivas de 27 a 34 palavras. Cada um tem `motivoReescrita`.

## 3. Itens novos (18): lg-2-q25 a lg-2-q42
Todos com texto-base próprio no `enunciado` (contexto / comando / assertiva), assertiva de 27 a 33 palavras, `vacina`, `evidencia`, `trecho_decisivo_item` e, nos errados, `correcaoMinima`.
| Item | Nó | Gab. | Mec. | Dif. autor | Ponto |
|---|---|---|---|---|---|
| q25 | r1.1 | C | V1 | 1 | todo substantivo tem gênero; sexo só em parte dos animados |
| q26 | r1.2 | C | V1 | 3 | ofício a Ministra: cargo no feminino + adjetivo pelo sexo + verbo na 3ª pessoa |
| q27 | r2.1 | E | F3 | 1 | coletivo "a bancada" com verbo no plural |
| q28 | r2.2 | C | V1 | 1 | "os anais": plural sem quantidade |
| q29 | r3.1 | C | V1 | 1 | Benveniste: "ele" como não pessoa |
| q30 | r3.2 | E | F6 | 1 | "a gente": sentido deduzido da concordância |
| q31 | r3.2 | C | V1 | 3 | nós inclusivo e exclusivo no mesmo pronunciamento |
| q32 | r4.1 | E | F1 | 1 | tempo verbal e cronológico "coincidem sempre" |
| q33 | r4.2 | C | V1 | 3 | futuro de norma (regulamento) + futuro do pretérito de não comprometimento (nota) |
| q34 | r5.1 | C | V1 | 1 | "talvez" + subjuntivo: modo é um dos meios da modalidade |
| q35 | r5.2 | E | F3 | 3 | "poderá" deôntico na norma × "pode" epistêmico no comentário |
| q36 | r6.1 | E | F3 | 1 | perfectivo e imperfectivo invertidos (leu × lia) |
| q37 | r6.2 | C | V1 | 3 | Vendler: redigir o parecer (processo culminado) × chegar ao Senado (culminação) |
| q38 | r6.2 | C | V1 | 1 | Vendler: "saber que…" é estado |
| q39 | r7.1 | E | F3 | 3 | "temeu" (experienciador) tomado por agente, ao lado de "retirou" (agente) |
| q40 | r7.2 | C | V1 | 1 | grade de "entregar" × adjunto "na cerimônia de ontem" |
| q41 | r8.1 | E | F6 | 1 | passiva sintética: "a emenda" tomada por agente |
| q42 | r8.2 | C | V1 | 3 | "do relatório" paciente/complemento nominal + agente apagado na nominalização |
- Certos (11): q25, q26, q28, q29, q31, q33, q34, q37, q38, q40, q42. Errados (7): q27, q30, q32, q35, q36, q39, q41.
- Difíceis (7, casos de aplicação ou combinação de regras): q26, q31, q33, q35, q37, q39, q42. Fáceis (11): os demais. Nenhum médio novo, porque o kit já tinha médios acima da meta.

## 4. Cartões
- **Duplicado:** `lg-2-c05` arquivado (`"arquivadoPorDuplicacao": true`, `"duplicadoDe": "lg-2-c04"`): a segunda linha da resposta repetia o ponto de c04 ("os anais"). O ponto que só c05 tinha (coletivo pede verbo no singular) ganhou cartão próprio (c28).
- **Encurtados (22):** c01–c04, c06–c20, c22–c24. Resposta antiga guardada em `respostaAnterior`; nova resposta com uma linha de até 12 palavras; o resto foi para `explicacao` (c23 não precisou). c21 já era curto e não foi mexido.
- **Novos (25): lg-2-c25 a lg-2-c49**, um fato cada, resposta de 1 a 12 palavras, com `explicacao`, `fonte`, `origem`, `revisaoCegaPendente: true`:
  c25 (r1, feminino marcado), c26 (r1.1), c27 (r1.2), c28 e c29 (r2.1), c30 e c31 (r2.2), c32 (r3.1), c33 e c34 (r3.2), c35 (r4.1), c36 e c37 (r4.2), c38 (r5.1), c39 e c40 (r5.2), c41 (r6.1), c42, c43 e c44 (r6.2), c45 (r7.1), c46 e c47 (r7.2), c48 (r8.1), c49 (r8.2).
- Cartões não têm campo de dificuldade no kit; por isso não receberam `dificuldadeAutor`.

## 5. Cobertura do mapa
- Antes: os 48 cartões/itens estavam todos nos 8 ramos (r1–r8); as 16 folhas (r1.1 … r8.2) não tinham cartão nem item.
- Agora: cada folha tem ao menos 1 cartão e 1 item; cada ramo de nível 2 continua com 3 itens e ao menos 2 cartões (r2 tem 2 ativos, igual ao número de subramos).

## 6. Validação
- Os três JSON abrem sem erro (node). Ids únicos (42 itens, 49 cartões). Todo `no` de item e cartão existe no `mapa.json`. Nenhum nó sem cobertura.
- 42 itens, nenhum arquivado: **21 C / 21 E** (antes 10 C / 14 E). 48 cartões ativos, 1 arquivado.
- Os 42 `enunciado` têm três parágrafos e terminam na assertiva. Nenhuma resposta de cartão ativo passa de 12 palavras nem tem mais de uma linha.
- `node scripts/check-kit-dificuldade.mjs lg-2`: **OK**, 20/15/7 (meta 21/14/7). Antes: 9/15/0 (meta 12/8/4, FORA). Nenhum nível de item antigo foi mudado; os reescritos mantiveram o nível que já tinham.

## Pendências
- Revisão cega (Sonnet) dos 18 itens novos (q25–q42), dos 5 reescritos (q02, q07, q10, q19, q24) e dos 25 cartões novos. Se a revisão mudar níveis, conferir de novo o 3-2-1.
- Assertivas antigas abaixo de 25 palavras, fora do escopo desta rodada (o brief pedia só separar o comando): q08 (17), q09 (20), q12 (24), q14 (16), q15 (12), q16 (22), q17 (19), q18 (13), q20 (22), q23 (20).
- Os 19 itens antigos mantêm o contexto genérico ("Na revisão de textos e pareceres da Câmara dos Deputados…"), sem texto-base próprio; os itens com texto-base são os 23 novos/reescritos.
- `LEIA-ME.md` do kit ainda descreve a versão de 29/11 (24 cartões, 24 itens); não foi atualizado.
