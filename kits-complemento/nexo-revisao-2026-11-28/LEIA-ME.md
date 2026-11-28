# Kits visuais do NEXO · revisão de 28/11/2026

Pacote de conteúdo para integração futura no **Tutor ou O Arquiteto → Laboratório Visual**. A prévia navega os modelos, corrige casos e libera as referências. Toda a sessão da prévia fica em memória, inclusive os itens D0 e D+7. Os dois dias podem ser inspecionados diretamente para homologação; o agendamento e o registro de tentativas são responsabilidades do piloto existente quando houver integração.

## Kits montados

| Kit | Nós preparados | Práticas | C/E de transferência | Interação |
| --- | ---: | ---: | ---: | --- |
| [PL 3.1 — RCCN, arts. 22 a 71](pl-3-1.js) | 10 de 10 | 12 | 20 | Fluxo navegado para sessão geral e três percursos de solenidade. |
| [RF 1.2 — Fala end-to-end](rf-1-2.js) | 10 de 19 | 11 | 20 | Faixa CTC por quadro e comparação entre alinhamento, contexto, dados e risco. |
| [TI 5.2 — Paradigmas de aprendizado](ti-5-2.js) | 8 de 8 | 8 | 16 | Comparação por dado de entrada, sinal de ajuste e tarefa. |

### PL 3.1 · RCCN

A sessão geral percorre abertura, Ordem do Dia, apreciação, modalidade de votação, processamento e redação final. O roteiro distingue a espera inicial por quórum, a falta de número para deliberação com sessão em andamento e a queda abaixo do mínimo de funcionamento. A rota termina se a sessão não abrir ou se a matéria for rejeitada. O destino do texto aprovado depende da hipótese do art. 52. As solenidades têm regras comuns e rotas próprias para inauguração, posse e recepção de Chefe de Estado.

O texto oficial complementa o mapa para os arts. 22, 29, 35, 45, 51 e 55, entre outros. O destaque do art. 55 é a exceção de oradores designados na inauguração e na posse; o possível pronunciamento do Presidente empossado vem do art. 66. [RCCN oficial, a partir do art. 22](https://www25.senado.leg.br/documents/59501/97171143/RCCN.pdf/933b504d-a653-4df5-9329-d4f38c42f64f#page=29).

A sobreposição de **arts. 53 a 71** com [DC 8.2](../../src/data/kits/dc/dc-8-2/mapa.md) é intencional. O vínculo deste pacote é [PL 3.1](../../src/data/kits/pl/pl-3-1/mapa.json).

### RF 1.2 · Etapa 03

Nós preparados: **r1.3**, **r2.2–r2.3**, **r3.1–r3.2**, **r4.2**, **r5.1–r5.2** e **r6.2–r6.3**. O demonstrador permite comparar o efeito de um branco entre símbolos iguais. Mostra o caminho por quadro, a fusão de repetições adjacentes e a retirada dos brancos em momentos separados. As práticas usam caminhos próprios e deixam a redução para o aluno. A comparação de arquiteturas é qualitativa e vinculada à [Etapa 03 no mapa versionado](../../src/data/kits/rf/rf-1-2/mapa.json).

Nós do mapa sem ficha de prática neste lote: r1.1–r1.2, r2.1, r2.4, r3.3, r4.1, r4.3, r5.3 e r6.1.

### TI 5.2 · Aula 02 e Caderno 15

Os oito nós têm fichas. A comparação central está em **r5.1** e encaminha a revisão para rótulos, descoberta de estrutura ou decisões com recompensa. As fichas seguintes distinguem classificação e regressão, agrupamento e redução dimensional, política e retorno. A proveniência de cada nó vem do [mapa TI 5.2](../../src/data/kits/ti/ti-5-2/mapa.json), incluindo as referências específicas de r4.1 e r4.2.

## Recortes dos outros blocos da agenda

| Bloco | Evidência disponível | Decisão para o lote |
| --- | --- | --- |
| Teoria Política (CP) | A [Aula 00 de Ciência Política e teoria política](../cp-estrategia/LEIA-ME.md) tem o [mapa CP-0](../../src/data/kits/cp/cp-0/mapa.json), com o ramo **Teoria política e principais abordagens** (`est-a00-r4`). | Há recorte verificável no material. Falta vincular o bloco da agenda a esse ramo ou indicar se inclui ideias clássicas e teoria da justiça. CP-0 é complementar ao edital numerado. |
| 8 Temas (CP) | [CP-8](../../src/data/kits/cp/cp-8/mapa.json) tem oito ramos de política internacional e brasileira contemporânea, com Etapas 11 e 12. | É um candidato com mapa. Falta confirmar se “8 Temas” designa CP-8 e quais ramos entram. |
| Discursiva | Nome da modalidade, sem tema, enunciado ou mapa ligado de forma verificável ao bloco. | Falta o recorte ou a proposta de discursiva. |
| Língua Portuguesa | Há mapas para [compreensão/interpretação](../../src/data/kits/lp/lp-1/mapa.md) e [tipos e gêneros textuais](../../src/data/kits/lp/lp-2/mapa.json). | Falta o tópico, a etapa ou o conjunto de nós do bloco. |
| Direito Administrativo | Há mapas de [DA 8.1](../../src/data/kits/da/da-8-1/mapa.json) e [DA 8.2](../../src/data/kits/da/da-8-2/mapa.json), entre outros. | Falta vincular um tópico ou material ao horário. |

Exercícios, CP-10 às 16h30 e Linguística 3.3 às 17h30 estão fora do lote.

## Integração e verificação local

Cada módulo exporta um kit vinculado aos IDs originais do mapa. Use `(materia, topico, id)` para identificar o nó e a combinação com `d0` ou `d7` para identificar cada item. `praticas` guarda os enunciados, opções e correções, `visual` guarda os passos ou as colunas e `saidas` e `desfechos` descrevem a navegação do RCCN. `reduzirCtc` recebe símbolos já atribuídos aos quadros e retorna as duas etapas; a prévia não faz reconhecimento de áudio. O piloto pode adaptar os itens às suas chaves de tentativa e ao bloqueio de D+7 existente. Use `explicacao` e `referencia` apenas na exploração ou após a correção.

O conteúdo de PL 3.1 e RF 1.2 em `234ccfa` coincide com os mapas na base da branch. O mapa de TI 5.2 veio de `a7c1016`. Não houve edição dos mapas-base.

Da raiz do checkout, execute:

```sh
python3 -m http.server 4180 --bind 127.0.0.1
```

Abra `http://127.0.0.1:4180/kits-complemento/nexo-revisao-2026-11-28/` num Chromium recente. Use `node --test tests/nexo-revision-kits.test.mjs` para conferir vínculos, rotas, gabaritos e a redução CTC.

Com Playwright e Chromium disponíveis, `node scripts/nexo/revision-kits-browser.mjs` testa a prévia em 1.360 px e 360 px. `NEXO_PLAYWRIGHT` e `NEXO_CHROMIUM` aceitam os caminhos da instalação local.
