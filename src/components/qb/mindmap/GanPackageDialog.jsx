import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@/components/qb/core/Button';
import { GAN_DIFFICULTY_MODES, difficultyTargets } from '@/lib/question-difficulty';
import { GAN_NODE_LIMIT } from '@/lib/gan-queue';

const NODE_LIMIT = GAN_NODE_LIMIT;

export function GanPackageDialog({ nodes, initialNode, open, onOpenChange, onGenerate, onDistribute }) {
  const [counts, setCounts] = React.useState(() => ({ [initialNode.id]: NODE_LIMIT }));
  const [difficulty, setDifficulty] = React.useState('321');
  const allocations = nodes.flatMap(target => counts[target.id] ? [{ target, count: counts[target.id] }] : []);
  const total = allocations.reduce((sum, row) => sum + row.count, 0);
  const targets = difficultyTargets(total);
  const difficultyHint = difficulty === '321'
    ? `${targets[1]} fáceis, ${targets[2]} médias e ${targets[3]} difíceis`
    : `todas ${GAN_DIFFICULTY_MODES.find(mode => mode.value === difficulty)?.label.replace('Só ', '')}`;

  function changeCount(nodeId, delta) {
    setCounts(current => ({
      ...current,
      [nodeId]: Math.min(NODE_LIMIT, Math.max(0, (current[nodeId] || 0) + delta)),
    }));
  }
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="qb-gan-review__overlay" />
        <Dialog.Content className="qb-panel qb-panel--ornate qb-gan-review qb-gan-package">
          <header className="qb-gan-review__header">
            <div>
              <Dialog.Title>Gerar questões com O Arquiteto</Dialog.Title>
              <Dialog.Description>Escolha até {NODE_LIMIT} questões por tópico do mapa. Os lotes rodam em sequência para preservar qualidade e equilíbrio C/E.</Dialog.Description>
            </div>
            <Dialog.Close asChild><Button size="sm" variant="secondary" icon="x" aria-label="Fechar gerador" /></Dialog.Close>
          </header>
          <div className="qb-gan-review__list">
            {nodes.map(node => {
              const count = counts[node.id] || 0;
              return (
                <div className="qb-gan-package__row" key={node.id} data-selected={count > 0}>
                  <span className="qb-gan-package__node">{node.label}</span>
                  <div className="qb-gan-package__stepper" role="group" aria-label={'Quantidade de questões para ' + node.label}>
                    <Button size="sm" variant="ghost" icon="minus" disabled={count === 0}
                      aria-label={'Diminuir quantidade para ' + node.label} onClick={() => changeCount(node.id, -1)} />
                    <span className="qb-gan-package__count">{count}</span>
                    <Button size="sm" variant="ghost" icon="plus" disabled={count === NODE_LIMIT}
                      aria-label={'Aumentar quantidade para ' + node.label} onClick={() => changeCount(node.id, 1)} />
                  </div>
                </div>
              );
            })}
          </div>
          <label className="qb-gan-package__difficulty">Dificuldade
            <select value={difficulty} onChange={event => setDifficulty(event.target.value)}>
              {GAN_DIFFICULTY_MODES.map(mode => <option key={mode.value} value={mode.value}>{mode.label}</option>)}
            </select>
            {total > 0 && <span className="qb-gan-package__difficulty-hint">{difficultyHint}</span>}
          </label>
          <footer className="qb-gan-review__footer qb-gan-package__footer">
            <span className="qb-gan-package__total" role="status">
              <strong>{total}</strong> {total === 1 ? 'questão' : 'questões'} em <strong>{allocations.length}</strong> {allocations.length === 1 ? 'tópico' : 'tópicos'} (máx. {NODE_LIMIT}/tópico · ~{allocations.length * 2} chamadas)
            </span>
            <div className="qb-gan-package__actions">
              {onDistribute && <Button variant="secondary" onClick={() => onDistribute(difficulty)}>Distribuir {NODE_LIMIT} por tópico</Button>}
              <Button disabled={!total} onClick={() => onGenerate(allocations, difficulty)}>
                Gerar pacote
              </Button>
            </div>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}