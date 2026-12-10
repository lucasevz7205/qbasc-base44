import React from 'react';
import { Button } from '@/components/qb/core/Button';

// Conceito já cobrado em item ou cartão: em vez de abreviar as chaves sozinho, o mapa sugere evocar.
export function TrainedSuggestion({ onEvoke }) {
  return (
    <section className="qb-evoke qb-evoke--suggest" aria-label="Sugestão de evocação">
      <h3 className="qb-overline" style={{ color: 'var(--qb-gold)' }}>Já treinado</h3>
      <p className="qb-evoke__note">
        Você já respondeu itens ou cartões deste conceito. Antes de reler, tente evocar o que ele diz.
      </p>
      <div>
        <Button size="sm" variant="secondary" icon="lightbulb" onClick={onEvoke}>Evocar este nó</Button>
      </div>
    </section>
  );
}

export default TrainedSuggestion;
