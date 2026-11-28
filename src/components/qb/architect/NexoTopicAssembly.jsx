import React from 'react';
import { buildScenarioBoard, evaluateTopicDecision, orderTopicPieces } from '@/lib/nexo/topic-decisions';
import { LG32_MAIN_IDEA_ID } from '@/lib/nexo/lg32-main-idea';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoLg32MainIdeaPractice from './NexoLg32MainIdeaPractice';

function ScenarioConclusion({ decision, placements }) {
  const [confirmed, setConfirmed] = React.useState(false);
  const result = evaluateTopicDecision(decision, placements);
  return <div className="nexo-submit-puzzle">
    {!result && <p>Encaixe a condição, o dado e o resultado no quadro para conferir a conclusão.</p>}
    <button type="button" className="qb-btn qb-btn--primary" disabled={!result || confirmed}
      onClick={() => setConfirmed(true)}>Conferir conclusão</button>
    {confirmed && result && <div className="nexo-training-result" role="status">
      <strong>{result.correct ? 'Conclusão correta.' : 'Revise a conclusão.'}</strong>
      <p>{result.destination}</p><p>{result.explanation}</p>
      <ul aria-label="Fontes da decisão">
        {decision.sources.map(node => <li key={node.id}>{node.t} · {node.x.src}</li>)}
      </ul>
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
          decision={decision} placements={placements} />)} />
      : <p role="status">Preparando as peças.</p>}
  </section>;
}

export default function NexoTopicAssembly({ assembly }) {
  return assembly.topicId === 'lg-3-2' && assembly.topic.id === LG32_MAIN_IDEA_ID
    ? <NexoLg32MainIdeaPractice assembly={assembly} />
    : <StandardTopicAssembly assembly={assembly} />;
}
