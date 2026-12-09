# Auditoria 2026-12-09 · dc-6 (Estatuto dos Congressistas, CF arts. 53 a 56)

Arquivos alterados: `src/data/kits/dc/dc-6/itens.json` e `cartoes.json`. `mapa.json` não foi alterado. Backup intacto em `backups/auditoria-2026-12-09/dc/dc-6/`.
Nenhum item ou cartão foi apagado ou arquivado. Todo item ou cartão mexido leva `"revisadoAuditoria": "2026-12-09"`; os novos levam também `"origem": "auditoria 2026-12-09"`, `"revisaoCegaPendente": true` e `dificuldadeAutor`. Nenhum item antigo foi reescrito (ponto e gabarito mantidos em todos), por isso nenhum `gabaritoDiscriminador` foi retirado.

## Fontes conferidas (só oficiais)
- CF, arts. 53 a 56, texto compilado em planalto.gov.br, com o texto original riscado. Original do art. 53, § 3º: "pelo voto secreto da maioria de seus membros, resolva sobre a prisão"; redação da EC 35/2001 (atual § 2º): "pelo voto da maioria de seus membros, resolva sobre a prisão". Art. 55, § 2º: o "voto secreto" saiu com a EC 76/2013.
- Inq 4.781 REF (rel. Min. Alexandre de Moraes, Plenário, j. 17/2/2021, DJE 14/5/2021): ementa na Constituição anotada do STF (constituicao.stf.jus.br, art. 53): "Necessidade de que a Câmara dos Deputados, nos termos do § 2º do art. 53 da Constituição Federal, resolva, pela maioria absoluta de seus membros, em votação nominal e aberta, sobre a prisão do parlamentar."
- ADI 5.526 (j. 11/10/2017): a mesma página do STF mostra que a ementa trata das cautelares do CPP, art. 319, e manda remeter à Casa, "pelo voto nominal e aberto", os autos do flagrante e as cautelares que impeçam o mandato. A citação não era falsa, mas o caso é sobre cautelares; a base do voto aberto na prisão em flagrante passa a ser o texto da CF (supressão do "secreto") e o Inq 4.781 REF.
- RICD, art. 251, I, b ("pelo voto secreto da maioria de seus membros"): página da Corregedoria Parlamentar em camara.leg.br.
- Foro em 2025: notícia oficial do STF de 12/3/2025 ("Processos penais contra autoridades permanecem no STF mesmo após saída do cargo"): julgamento conjunto do HC 232.627 e do Inq 4.787, sessão virtual do Plenário encerrada em 11/3/2025, rel. Min. Gilmar Mendes, por maioria. Tese, na ementa do Inq 4.787 AgR-QO (j. 12/3/2025, DJE 27/5/2025) da Constituição anotada do STF: "a prerrogativa de foro para julgamento de crimes praticados no cargo e em razão das funções subsiste mesmo após o afastamento do cargo, ainda que o inquérito ou a ação penal sejam iniciados depois de cessado seu exercício". A mesma página traz o HC 232.627 ED (j. 25/5/2026), que estende a orientação a todos os titulares de foro (já registrado no nó r4.2).

## 1. Enunciados em três parágrafos (41 itens, i01 a i41)
- Os 41 enunciados estavam num parágrafo só. Todos foram separados em contexto / comando / assertiva, com quebra de linha, dentro de `enunciado`. Gabarito, ponto testado, mecanismo e dificuldade mantidos.
- 24 itens já tinham contexto: o texto foi só separado.
- 17 itens começavam direto no comando e ganharam uma frase de contexto, sem entregar a resposta: i04, i06, i08, i10, i14, i16, i18, i21, i24, i30, i31, i34, i35, i36, i37, i38, i41.
- Assertivas que passavam de 35 palavras, encurtadas sem mudar o ponto:
  - i10 (36 → 31): "deliberada em sessão conjunta da Câmara dos Deputados e do Senado Federal" → "deliberada em sessão conjunta das duas Casas".
  - i14 (36 → 35): "a parlamentar federal" → "a parlamentar" (o contexto diz que é deputado federal).
  - i30 (36 → 34): "limite que a Constituição impõe somente à licença…" → "limite constitucional aplicável somente à licença…"; `trecho_decisivo_item` atualizado.
  - i38 (36 → 34): "publicada no Diário da Câmara dos Deputados" → "disponibilizada no Diário da Câmara", que é a palavra do RICD, art. 239 (já citada no comentário); `trecho_decisivo_item` e vacina atualizados.
- As demais 37 assertivas ficaram idênticas (25 a 35 palavras).

## 2. i13: base do voto aberto corrigida
- Antes: comentário fundava o voto aberto na "ADI 5.526; Inq 4.781 Ref" (guardado em `fundamentacaoAnterior`).
- Agora: CF, art. 53, § 2º, na redação da EC 35/2001, que suprimiu o "voto secreto" do texto original (antigo § 3º), e Inq 4.781 REF (Plenário, 2021), que exige votação nominal e aberta; o voto secreto só resta no RICD, art. 251, I, b. Comentário, evidência, ref, fonte e vacina refeitos. Enunciado (fora a separação em parágrafos), gabarito E, mecanismo F8 e dificuldade 3 mantidos.

## 3. i18: tese de 2025
- A assertiva ("na interpretação firmada pelo STF a partir de 2018, aplica-se apenas aos crimes cometidos no exercício do cargo e relacionados às funções") não ficou desatualizada: a decisão de 2025 manteve o recorte da AP 937 QO e mudou só a permanência do foro após a saída. Gabarito C mantido.
- Contexto novo menciona as revisões de 2018 e 2025. Comentário, evidência, ref, fonte e vacina passam a citar o HC 232.627 e o Inq 4.787 AgR-QO, com a tese literal.
- O ponto novo de 2025 ganhou item próprio (i42) e cartão próprio (c42).

## 4. Itens novos (i42 a i48), todos com `dificuldadeAutor` 1
Escritos só com texto da CF conferido em planalto.gov.br (e, no i42, com a tese do STF acima). Pontos escolhidos para não repetir os itens existentes.
| Item | Nó | Gabarito | Mecanismo | Ponto |
|---|---|---|---|---|
| i42 | r4.2 | C | V1 | Tese de 2025: foro do crime funcional subsiste após a saída do cargo |
| i43 | r1.5 | E | F4 | Foro no STF desde a expedição do diploma, não desde a posse (art. 53, § 1º) |
| i44 | r6.4 | C | V1 | Suplente convocado em licença superior a 120 dias (art. 56, § 1º) |
| i45 | r2.6 | E | F3 | Estado de sítio: imunidades subsistem, não ficam suspensas automaticamente (art. 53, § 8º) |
| i46 | r5.4 | C | V0 | Perda por decoro (art. 55, II) e por perda ou suspensão de direitos políticos (IV) |
| i47 | r3.1 | E | F1 | Prisão só em flagrante de crime inafiançável (art. 53, § 2º) |
| i48 | r5.2 | C | V0 | Vedação, desde a posse, de ser dono, controlador ou diretor de empresa favorecida por contrato público (art. 54, II, a) |

## 5. Cartões
- Respostas acima de 12 palavras encurtadas; texto completo movido para `explicacao`; resposta antiga em `respostaAnterior`:
  - c09 (16 → 10): ["Informações do mandato", "Quem lhe confiou ou dele recebeu informações"].
  - c26 (16 → 10): ["Faltas", "Direitos políticos perdidos ou suspensos", "Decisão da Justiça Eleitoral"].
  - c38 (15 → 11): ["Lida no expediente ou disponibilizada no Diário, o que vier primeiro"].
- Cartão novo c42 (nó r4.2): "Desde 2025, o que ocorre com o foro do crime funcional quando a autoridade deixa o cargo?" → "Subsiste, mesmo com inquérito iniciado depois". `revisaoCegaPendente: true`.

## 6. Validação
- Os três JSON abrem sem erro. Ids únicos (48 itens, 42 cartões). Todo `no` existe no `mapa.json`.
- 48 itens, nenhum arquivado: **24 C / 24 E** (antes 20 C / 21 E).
- Todos os 48 enunciados têm três parágrafos; todas as assertivas têm de 25 a 35 palavras. Todo `trecho_decisivo_item` aparece no enunciado.
- `node scripts/check-kit-dificuldade.mjs dc-6`: **FORA**, 12/22/14 (meta 24/16/8). Antes: 5/22/14 (meta 20/14/7). Os 7 itens novos são fáceis; nenhum nível antigo foi mudado só para fechar a conta.

## Pendências
- Revisão cega (Sonnet) dos 7 itens novos (i42 a i48) e do cartão c42.
- Dificuldade: ainda faltam 12 fáceis e sobram 6 médios e 6 difíceis. Só fecha com mais itens fáceis novos ou com a revisão cega dos itens antigos.
- Mapa r3.2: `jurisprudencia` lista "ADI 5.526" ao lado do Inq 4.781 Ref; não foi alterado (o brief não pediu). Se for mexer, vale acrescentar a supressão do "voto secreto" pela EC 35/2001 no `x.e`.
- Não conferidos nesta rodada contra o texto oficial do RICD: os dispositivos citados nos itens i31 a i41 (fora o art. 251, I, b). O conteúdo deles não foi alterado.
- 09/12: i46 e i48 mecanismo V0 → V1 (o app só aceita V1–V4 em item Certo; anterior em mecanismoAnterior)
