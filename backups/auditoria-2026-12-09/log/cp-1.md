# Auditoria 2026-12-09 · cp-1 (Regimes políticos)

Arquivos alterados: `src/data/kits/cp/cp-1/itens.json` e `cartoes.json`. `mapa.json` não foi alterado. Backup intacto em `backups/auditoria-2026-12-09/cp/cp-1/`.
Nenhum item ou cartão foi apagado ou arquivado. Todo item ou cartão mexido leva `"revisadoAuditoria": "2026-12-09"`; os novos levam também `"origem": "auditoria 2026-12-09"`.

## 1. Enunciados longos (53 itens cp-e02)
- Os 53 itens com mais de 45 palavras eram todos `cp-e02-q50` a `cp-e02-q110` no formato "Julgue o item a seguir, a respeito de "…", conforme o material da Aula 02. <assertiva>".
- 52 foram reestruturados em três parágrafos (contexto / comando / assertiva, separados por quebra de linha, como nos itens cp-1-q23 a q38). O q106 foi reescrito na tarefa 3.
- Gabarito e ponto testado mantidos em todos. Em 45 a assertiva ficou idêntica (já tinha 25 a 35 palavras).
- Assertivas encurtadas para caber em 35 palavras, mantendo o ponto testado: q59, q65, q74, q83, q85, q86, q95.
- Ajustes de coerência decorrentes: q83 e q95 (frase "Versão correta" do comentário atualizada); q85 (correcaoMinima e comentário passam a usar "Segundo Norberto Bobbio" → "Segundo Paulo Bonavides"); q59 (correcaoMinima estava errada: mandava trocar "desde 1989, no leste europeu e na Ásia", trecho que não existe no item; agora "Trocar "desde 1989" por "desde 1974"").

## 2. Itens reescritos
- **cp-1-q32** (C, mantido): caso concreto claro (mesmo valor para todas as associações, mas só uma vota no conselho) e assertiva que separa distribuição de recursos de acesso ao poder. Comentário, vacina e correcaoMinima refeitos.
- **cp-1-q38** (E, mantido): regra de admissibilidade que arquiva propostas antes do mérito; assertiva errada por exigir votação de mérito prévia para haver controle da agenda. Comentário, vacina e correcaoMinima refeitos.
- Nos dois, o `gabaritoDiscriminador` antigo (julgamento cego do texto anterior) foi retirado e marcado `revisaoCegaPendente: true`.

## 3. Par espelho q105/q106
- **cp-e02-q106** (E, mantido) passou a testar outro ponto do nó `est-a02-r6.1`: a fonte registra que *alguns* autores incluem o regime político no sistema de governo; o item afirma que *todos* os separam, sem divergência. Mecanismo F3 → F1, dificuldade 1 → 2. Campos da revisão cega antiga retirados; `status_revisao` indica revisão cega pendente.
- cp-e02-q105 (C) só foi reestruturado (tarefa 1).

## 4. Folhas sem cartão nem item (20 nós r1.1a … r5.3c)
- 20 cartões novos: `cp-1-c46` a `cp-1-c65` (um por folha, fonte = `src` do nó).
- 20 itens novos: `cp-1-q39` a `cp-1-q58` (um por folha), escritos só com o texto do nó (t, x.e, x.ex, x.trap, src).
  - Certos (10): q40, q42, q44, q46, q48, q51, q53, q55, q57, q58.
  - Errados (10): q39, q41, q43, q45, q47, q49, q50, q52, q54, q56.
  - Dificuldade do autor: 3 em 12 (q40, q41, q43, q44, q45, q47, q50, q53, q54, q55, q56, q57); 2 em 3 (q39, q48, q52); 1 em 5 (q42, q46, q49, q51, q58).
  - Todos com `dificuldadeAutor` e revisão cega ainda pendente.
- Agora todas as folhas de nível 3 em diante têm ao menos um cartão.

## 5. Validação
- Os três JSON abrem sem erro. 114 itens, todos ativos (nenhum arquivado): 55 C / 59 E. 177 cartões.
- Nenhuma assertiva final passa de 45 palavras. Em todos os itens mexidos ela tem de 25 a 35 palavras.
- `check-kit-dificuldade`: **FORA**, 48/48/18 (meta 57/38/19). Antes: 44/44/6 (meta 47/31/16). Os difíceis estão na meta. Faltam fáceis (−9) e sobram médios (+10), e isso só se corrige com itens fáceis novos ou com a revisão cega; nenhum nível foi mudado só para fechar a conta.

## Pendências
- Revisão cega (Sonnet) dos 20 itens novos e de q32, q38 e q106.
- Assertivas de 36 a 45 palavras em parágrafo único, fora do escopo desta rodada: cp-e02-q53, q93, q108.
- Ainda há um par parecido: cp-e02-q63 e q110 testam o mesmo ponto (democracia igualitária, recursos "por mérito" × "igualmente").
