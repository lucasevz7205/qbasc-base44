import React from 'react';
import { LG32_MAIN_IDEA_VARIANTS, lg32MainIdeaBoard } from '@/lib/nexo/lg32-main-idea';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';

export default function NexoLg32MainIdeaPractice({ assembly }) {
  const [variantId, setVariantId] = React.useState(LG32_MAIN_IDEA_VARIANTS[0].id);
  const board = lg32MainIdeaBoard(variantId, assembly.links);
  if (!board) return <p role="status">Montagem indisponível. Confira os vínculos no mapa efetivo.</p>;
  return <section className="nexo-instrument" aria-label="Montagem do Tópico">
    <div className="qb-seg" role="group" aria-label="Escolher trecho para leitura">
      {LG32_MAIN_IDEA_VARIANTS.map(({ id, label }) => (
        <button key={id} type="button" className="qb-seg__opt" aria-pressed={id === variantId}
          onClick={() => setVariantId(id)}>{label}</button>
      ))}
    </div>
    <blockquote aria-label="Trecho sobre o programa da biblioteca">{board.passage}</blockquote>
    <NexoAssociationPuzzle key={variantId} puzzle={board.puzzle} mode="train" shuffle confirmLabel="Conferir conclusão" />
  </section>;
}
