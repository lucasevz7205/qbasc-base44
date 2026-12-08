import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@/components/qb/core/Button';
import { GAN_DIFFICULTY_MODES, difficultyTargets } from '@/lib/question-difficulty';

const PACKAGE_LIMIT = 20;
const NODE_LIMIT = 20;

export function GanPackageDialog({ nodes, initialNode, open, onOpenChange, onGenerate, onDistribute }) {
  const [counts, setCounts] = React.useState(() => ({ [initialNode.id]: 4 }));
  const [difficulty, setDifficulty] = React.useState('321');
  const allocations = nodes.flatMap(target => counts[target.id] ? [{ target, count: counts[target.id] }] : []);
  const total = allocations.reduce((sum, row) => sum + row.count, 0);
  const exceedsLimit = total > PACKAGE_LIMIT;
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
              <Dialog.Description>Escolha a quantidade de cada nó. O pacote aceita até {PACKAGE_LIMIT} questões, com até {NODE_LIMIT} por nó.</Dialog.Description>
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
            <span className="qb-gan-package__total" role="status" data-over-limit={exceedsLimit}>
              <strong>{total} / {PACKAGE_LIMIT}</strong> questões no pacote
            </span>
            <div className="qb-gan-package__actions">
              {onDistribute && <Button variant="secondary" onClick={() => onDistribute(difficulty)}>Distribuir 20 pelos ramos</Button>}
              <Button disabled={!total || exceedsLimit} onClick={() => onGenerate(allocations, difficulty)}>
                Gerar pacote
              </Button>
            </div>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
