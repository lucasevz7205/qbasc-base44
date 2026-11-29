import React from 'react';
import { buildScenarioBoard, evaluateTopicDecision, orderTopicPieces } from '@/lib/nexo/topic-decisions';
import { LG32_MAIN_IDEA_ID } from '@/lib/nexo/lg32-main-idea';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoLg32MainIdeaPractice from './NexoLg32MainIdeaPractice';

function ScenarioConclusion({ board, decision, placements }) {
  const [result, setResult] = React.useState(null);
  // Only occupancy gates submission. The evaluator runs on Conferir, not on placement.
  const ready = [...board.connection.inputs, board.connection.output].every(slot => Boolean(placements[slot]));
  return <div className="nexo-submit-puzzle">
    {!ready && <p>Encaixe a condição, o dado e o resultado no quadro para conferir a conclusão.</p>}
    <button type="button" className="qb-btn qb-btn--primary" disabled={!ready || Boolean(result)}
      onClick={() => setResult(evaluateTopicDecision(decision, placements, board))}>Conferir conclusão</button>
    {result && <div className="nexo-training-result" role="status">
      <strong>{result.correct ? 'Conclusão correta.' : 'Revise a conclusão.'}</strong>
      {result.misplaced ? <ul aria-label="Papéis a revisar">
        {result.misplaced.map(label => <li key={label}><strong>{label}:</strong> o fragmento encaixado não cumpre essa função.</li>)}
      </ul> : <>
        <p>{result.destination}</p><p>{result.explanation}</p>
        <ul aria-label="Fontes da decisão">
          {decision.sources.map(node => <li key={node.id}>{node.t} · {node.x.src}</li>)}
        </ul>
      </>}
    </div>}
  </div>;
}

function StandardTopicAssembly({ assembly }) {
  const { puzzle, decision } = assembly;
  const isLg = assembly.topicId === 'lg-3-2';
  const [seed, setSeed] = React.useState(null);
  React.useEffect(() => { setSeed(crypto.getRandomValues(new Uint32Array(1))[0]); }, []);
  const board = React.useMemo(() => decision ? buildScenarioBoard(puzzle, decision, { unlabelledFragments: isLg }) : puzzle, [decision, isLg, puzzle]);
  const pieceOrder = React.useMemo(() => seed === null ? null : orderTopicPieces(board.pieces, seed), [board, seed]);

  return <section className="nexo-instrument" aria-label="Montagem do Tópico">
    {isLg || pieceOrder
      ? <NexoAssociationPuzzle puzzle={board} mode="train" shuffle={isLg} pieceOrder={isLg ? undefined : pieceOrder} boardFooter={decision && (({ placements }) =>
        <ScenarioConclusion key={[...board.connection.inputs, board.connection.output].map(slot => placements[slot]).join(':')}
          board={board} decision={decision} placements={placements} />)} />
      : <p role="status">Preparando as peças.</p>}
  </section>;
}

export default function NexoTopicAssembly({ assembly }) {
  return assembly.topicId === 'lg-3-2' && assembly.topic.id === LG32_MAIN_IDEA_ID
    ? <NexoLg32MainIdeaPractice assembly={assembly} />
    : <StandardTopicAssembly assembly={assembly} />;
}
