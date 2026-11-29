// Evidence refers to literal excerpts of the four matched pieces in each board.
const tipo = (classification, quote, why) => ({ label: 'Tipo textual', classification, quote, why });
const genero = (classification, quote, why) => ({ label: 'Gênero textual', classification, quote, why });
const foco = (classification, quote, why) => ({ label: 'Foco narrativo', classification, quote, why });
const fala = (classification, quote, why) => ({ label: 'Forma da fala', classification, quote, why });

const character = foco('Narrador personagem', 'Cheguei ao cais ao anoitecer. Lia me viu',
  'Os verbos e pronomes em primeira pessoa mostram que quem conta participa da cena.');
const observer = foco('Foco observador no trecho', 'Leo chegou ao cais ao anoitecer. Lia acenou para ele',
  'O narrador relata de fora ações observáveis em terceira pessoa, sem expor pensamentos. O trecho não prova que ele desconhece tudo o que as personagens pensam.');
const direct = fala('Discurso direto', 'disse: “O barco já partiu.”',
  'Os dois-pontos introduzem a fala de Lia, reproduzida entre aspas, na voz da personagem.');
const indirect = fala('Discurso indireto', 'disse que o barco já havia partido',
  'O narrador incorpora a fala de Lia à sua frase com “que” e ajusta o tempo verbal: “já partiu” passa a “já havia partido”.');

const criteria = {
  'lp-2-r1': [
    [
      tipo('Injunção', 'Misture a farinha e o leite. Aqueça por um minuto e sirva.',
        'Os imperativos organizam o texto como uma sequência de ações a executar. Injunção é o tipo, não o gênero.'),
      genero('Receita culinária', 'Bolo de caneca',
        'O título identifica um alimento, e as instruções de misturar, aquecer e servir ensinam seu preparo. A finalidade culinária caracteriza a receita.'),
    ],
    [
      tipo('Injunção', 'desligue o cabo. Limpe a tampa com um pano seco.',
        'Os imperativos também orientam ações. O tipo é o mesmo da receita.'),
      genero('Manual', 'Antes de guardar o aparelho',
        'A finalidade é orientar o cuidado e a guarda de um aparelho, não ensinar a preparar um alimento.'),
    ],
    [
      tipo('Dissertação expositiva-informativa', 'A estrutura tem 40 metros e recebe pedestres e ciclistas.',
        'Esses dados descrevem a estrutura a serviço da informação sobre a abertura, sem defender uma tese.'),
      genero('Notícia', 'A prefeitura abriu hoje a ponte do bairro Norte.',
        'O lide informa o fato recente, quem o realizou, quando e onde.'),
    ],
    [
      tipo('Narração', 'Atravessei a ponte nova e o vento me roubou o chapéu. Corri atrás dele.',
        'A voz em primeira pessoa encadeia ações: atravessar a ponte, perder o chapéu e correr atrás dele.'),
      genero('Crônica', 'Foi meu primeiro passeio guiado por um chapéu.',
        'A observação humorística transforma um episódio cotidiano em relato pessoal.'),
    ],
  ],
  'lp-2-r2': [[character, direct], [character, indirect], [observer, direct], [observer, indirect]],
};

export function lp2AttemptReview(puzzle, result) {
  if (!result) return [];
  const bySlot = new Map(puzzle.slots.map(slot => [slot.id, slot]));
  const byPiece = new Map(puzzle.slots.map((slot, index) => [slot.expected, { ...slot, criteria: criteria[puzzle.id]?.[index] }]));
  const texts = new Map(puzzle.pieces.map(piece => [piece.id, piece.label]));
  return result.checks.map(check => {
    const attempted = byPiece.get(check.pieceId);
    const chosen = bySlot.get(check.slotId);
    const chosenCriteria = byPiece.get(chosen.expected)?.criteria ?? [];
    const same = (attempted?.criteria ?? []).filter(rule => chosenCriteria.some(other =>
      other.label === rule.label && other.classification === rule.classification)).map(rule => rule.label);
    return {
      id: check.slotId, correct: check.correct, placement: chosen.label, text: texts.get(check.pieceId),
      classification: attempted?.label, criteria: attempted?.criteria, explanation: attempted?.explanation,
      same,
    };
  });
}
