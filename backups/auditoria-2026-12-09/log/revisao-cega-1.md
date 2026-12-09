# Revisão cega 1 — 2026-12-09

Kits: cp-1 (23 itens), rf-1 (1), rf-1-3 (12). Método: SKILL kit-de-estudo, passo 6 — julgamento só pelo enunciado (contexto, comando, assertiva) e pelo texto do nó em mapa.json, sem gabarito, mecanismo, comentário, evidência, vacina ou correção mínima; comparação com o registro do autor só depois de gravado o julgamento cego.

Gravado em cada item: `revisaoCega` {data, gabarito, dificuldade, mecanismo, obs}, `revisaoCegaPendente: false`; em cp-1 também `gabarito_cego`, `mecanismo_cego`, `concorda_gabarito`, `concorda_mecanismo`, `status_revisao: "ok"`. Pela SKILL (conferência 3-2-1), o nível cego foi para `dificuldade` e o do autor ficou em `dificuldadeAutor` (preenchido com o nível anterior onde faltava); `dificuldadeOrigem` marca a revisão. Enunciados e gabaritos não foram alterados. Cópia anterior: `backups/auditoria-2026-12-09/<matéria>/<kit>/itens.pre-revisao-cega-1.json`.

Todas as assertivas ficaram entre 25 e 35 palavras (25 a 34).

## Resultado

- Divergências de gabarito: nenhuma (36/36 concordam). Nenhum item recebeu `statusConfronto`.
- Divergências só de mecanismo (anotadas): rf-1-3-q41 (cego V1 × autor V4), rf-1-3-q59 (cego F9 × autor F6).
- Divergências de dificuldade: 15 itens; em 14 o nível cego ficou abaixo do autor (sobretudo 3→2 em itens com caso simples de aplicação direta) e em 1 acima (rf-1-3-q59, 1→2).
- Critério: li o nível 3 da SKILL ("caso concreto") como caso que exige aplicação não trivial ou combinação de regras. Nos 12 rebaixamentos de 3 para 2, o caso é curto e se resolve com uma distinção só. Se a leitura do Lucas for "qualquer caso concreto = 3", esses itens voltam a 3.
- Regra 3-2-1 depois da revisão: cp-1 48/58/8 (meta 57/38/19), rf-1 3/16/1 (meta 10/7/3), rf-1-3 24/33/0 (meta 28/19/10) — os três FORA (já estavam FORA antes). Pela SKILL, o reequilíbrio exige itens novos do autor no nível que falta, não reclassificação.

## cp-1

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| cp-1-q32 | C | 3 | C | 2 | Aplicação direta da distinção recursos × acesso ao poder a um caso simples. Dificuldade cega 2 × autor 3. |
| cp-1-q38 | E | 3 | E | 2 | Inverte a ordem: na segunda face o bloqueio da agenda opera antes de qualquer votação de mérito. Dificuldade cega 2 × autor 3. |
| cp-e02-q106 | E | 2 | E | 2 | Generalização ('todos os autores', 'sem divergência'); a fonte registra que alguns autores incluem o regime no sistema de governo. |
| cp-1-q39 | E | 2 | E | 2 | Troca instituições (regras do jogo) por equipes (organizações). |
| cp-1-q40 | C | 3 | C | 2 | Distinção forma × sistema × regime no caso britânico; o texto-base do nó traz o exemplo. Dificuldade cega 2 × autor 3. |
| cp-1-q41 | E | 3 | E | 2 | Inverte politeia (pura) e democracia (corrompida). Dificuldade cega 2 × autor 3. |
| cp-1-q42 | C | 1 | C | 1 | Reproduz a fonte. Obs. de conteúdo: parte da doutrina diz que o governo misto retardava, não detinha, o ciclo; o item segue a redação da fonte. |
| cp-1-q43 | E | 3 | E | 2 | Princípio da monarquia é a honra; virtude é da república democrática. Dificuldade cega 2 × autor 3. |
| cp-1-q44 | C | 3 | C | 2 | Caso concreto de leitura imediata: proteção da minoria e direito de tornar-se maioria. Dificuldade cega 2 × autor 3. |
| cp-1-q45 | E | 3 | E | 3 | Separação/controle mútuo dos poderes e temporalidade dos mandatos são elementos de Bonavides; exige distinguir duas listas longas. |
| cp-1-q46 | C | 1 | C | 1 | Números (40 mil / 320 mil) são estimativas da fonte; outras obras trazem cifras diferentes. |
| cp-1-q47 | E | 3 | E | 2 | A situação é a liberdade dos antigos, não a dos modernos. Dificuldade cega 2 × autor 3. |
| cp-1-q48 | C | 2 | C | 2 | Art. 49, XV, e art. 61, § 2º, da CF/88. |
| cp-1-q49 | E | 1 | E | 1 | Atribui a Pateman a tese minimalista que ela combate. |
| cp-1-q50 | E | 3 | E | 2 | Plebiscito e referendo são da semidireta; Habermas qualifica a decisão pelo debate. Dificuldade cega 2 × autor 3. |
| cp-1-q51 | C | 1 | C | 1 | Definição de Schumpeter reproduzida. |
| cp-1-q52 | E | 2 | E | 2 | Para Sartori o componente ideal é constitutivo, não acessório. |
| cp-1-q53 | C | 3 | C | 2 | Caso compatível com Who governs? (pluralismo). Dificuldade cega 2 × autor 3. |
| cp-1-q54 | E | 3 | E | 3 | Da oligarquia competitiva à poliarquia amplia-se a inclusividade, não a contestação; caso concreto com troca de eixo. |
| cp-1-q55 | C | 3 | C | 3 | Exige raciocinar no diagrama: hegemonia inclusiva → poliarquia = liberalização. |
| cp-1-q56 | E | 3 | E | 2 | O conceito é autoritarismo competitivo (Levitsky e Way), não democracia delegativa. Dificuldade cega 2 × autor 3. |
| cp-1-q57 | C | 3 | C | 3 | Combina accountability horizontal × vertical em caso concreto. |
| cp-1-q58 | C | 1 | C | 1 | Escala do V-Dem (projeto externo; categorias estáveis, sem número anual). |

## rf-1

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| rf-1-q17 | C | 2 | C | 2 | Duas partes verdadeiras (streaming/endpointing + revisão humana obrigatória). Datado: prática da Câmara segundo o material de 2026. |

## rf-1-3

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| rf-1-3-q25 | C | 1 | C | 1 | Condicional ('se aceitar texto de contexto') neutraliza a variação entre modelos; depende de fornecedor. |
| rf-1-3-q35 | C | 1 | C | 1 | Finalidades da marcação de tempo listadas na fonte. |
| rf-1-3-q36 | E | 1 | E | 1 | Generalização ('todo modelo'); depende de fornecedor e da data da documentação (out/2026). |
| rf-1-3-q41 | C | 3 | C | 2 | Nuvem pública 'dentro ou fora do país'. Norma interna da Câmara descrita pelo material (2026). Mecanismo cego V1 × autor V4 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| rf-1-3-q42 | E | 3 | E | 2 | O art. 19 trata de dados com restrição de acesso, não só de dados pessoais. Dificuldade cega 2 × autor 3. |
| rf-1-3-q45 | C | 2 | C | 1 | Distinção proprietário × pesos abertos. Dificuldade cega 1 × autor 2. |
| rf-1-3-q48 | E | 2 | E | 2 | whisper-1 = Whisper V2 aberto, não modelo proprietário baseado em GPT-4o. Dado de fornecedor, datado. |
| rf-1-3-q49 | C | 1 | C | 1 | O x do nó r6 é genérico e não traz a distinção transcrever × compreender; julgado pelo conteúdo do kit. |
| rf-1-3-q50 | E | 2 | E | 1 | Token de áudio é fatia do áudio, não pedaço de palavra. O x do nó r6 é genérico. Dificuldade cega 1 × autor 2. |
| rf-1-3-q54 | C | 2 | C | 2 | A voz identificável é dado pessoal; situação hipotética. |
| rf-1-3-q55 | E | 2 | E | 2 | Descreve a cascata (ASR + LLM corretor), não um LALM. |
| rf-1-3-q59 | E | 1 | E | 2 | Primeira parte certa (dividir), segunda errada (a divisão perde contexto nas fronteiras). Mecanismo cego F9 × autor F6 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 1. |

