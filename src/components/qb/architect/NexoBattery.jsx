import React from 'react';
import { mechanismDetail } from '@/lib/cebraspe-v1-taxonomy';
import { batteryStorageKey, idCurto, readBatteryAttempts, resultadoDaBateria, saveBatteryAttempt } from '@/lib/nexo/batteries';

const ROTULO = { C: 'Certo', E: 'Errado' };

// Bateria de um ramo de nível 2: um caso por nó inferior e os cenários logo após o caso de origem.
// As tentativas ficam em chave própria do navegador e só são acrescentadas, nunca reescritas.
export default function NexoBattery({ battery, accountId }) {
  const key = batteryStorageKey(accountId);
  const { casos } = battery;
  const [attempts, setAttempts] = React.useState(null);
  const [storageError, setStorageError] = React.useState('');
  const [roundStart, setRoundStart] = React.useState(null);
  const [index, setIndex] = React.useState(0);
  const [marked, setMarked] = React.useState(null);
  const heading = React.useRef(null);
  const placed = React.useRef(false);

  React.useEffect(() => {
    const sync = () => {
      try {
        setAttempts(readBatteryAttempts(window.localStorage, key));
        setStorageError('');
      } catch {
        setStorageError('O armazenamento local da bateria está indisponível.');
      }
    };
    const onStorage = event => { if (event.key === key || event.key === null) sync(); };
    sync();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const result = React.useMemo(() => resultadoDaBateria(battery, attempts ?? {}, roundStart), [battery, attempts, roundStart]);
  const rowById = new Map(result.linhas.map(row => [row.id, row]));
  const numbers = React.useMemo(() => {
    let n = 0;
    return casos.map(caso => (caso.varianteDe ? n : (n += 1)));
  }, [casos]);
  const bases = casos.filter(caso => !caso.varianteDe).length;
  const locked = caso => Boolean(caso.varianteDe) && !rowById.get(caso.varianteDe)?.marked;

  // Ao abrir, vai ao primeiro item ainda não julgado.
  React.useEffect(() => {
    if (!attempts || placed.current) return;
    placed.current = true;
    const pending = result.linhas.findIndex(row => !row.marked);
    setIndex(pending < 0 ? 0 : pending);
  }, [attempts, result]);

  const caso = casos[index];
  const row = rowById.get(caso.id);
  const judged = Boolean(row?.marked);
  const done = result.julgados === result.total;
  const next = casos.findIndex((entry, i) => i > index && !rowById.get(entry.id)?.marked);
  const open = target => {
    setIndex(target);
    setMarked(null);
    heading.current?.focus();
  };

  const submit = event => {
    event.preventDefault();
    if (!marked || judged || !attempts) return;
    try {
      setAttempts(saveBatteryAttempt(window.localStorage, key, caso.id, marked, new Date()));
      setStorageError('');
    } catch (failure) {
      setStorageError(failure.message || 'Não foi possível registrar a tentativa neste navegador.');
    }
  };

  const restart = () => {
    setRoundStart(new Date().toISOString());
    open(0);
  };

  const mechanism = mechanismDetail(caso.mecanismo);
  return <section className="nexo-battery" aria-label={'Bateria do ramo ' + battery.ramoTitulo}>
    <p className="nexo-battery-summary">
      {battery.nos} {battery.nos === 1 ? 'nó' : 'nós'} abaixo deste ramo. {bases} {bases === 1 ? 'caso' : 'casos'} e {casos.length - bases} {casos.length - bases === 1 ? 'cenário' : 'cenários'}.
      {' '}<span role="status">Julgados {result.julgados} de {result.total}. Acertos {result.acertos}.</span>
    </p>
    <ol className="nexo-battery-nav" aria-label="Itens da bateria">
      {casos.map((entry, i) => {
        const state = rowById.get(entry.id);
        const label = (entry.varianteDe ? 'Cenário do caso ' : 'Caso ') + numbers[i];
        const status = !state?.marked ? (locked(entry) ? 'bloqueado até julgar o caso' : 'pendente') : state.ok ? 'acertou' : 'errou';
        return <li key={entry.id}>
          <button type="button" className="qb-btn qb-btn--secondary" aria-current={i === index ? 'step' : undefined}
            aria-label={label + ', ' + status} disabled={locked(entry)} data-state={state?.marked ? (state.ok ? 'ok' : 'erro') : undefined}
            onClick={() => open(i)}>
            {numbers[i]}{entry.varianteDe ? ' · cenário' : ''}{state?.marked ? (state.ok ? ' ✓' : ' ✗') : ''}
          </button>
        </li>;
      })}
    </ol>
    <form onSubmit={submit} className="nexo-instrument nexo-transfer-form" key={caso.id + ':' + (roundStart ?? '')}>
      <h4 ref={heading} tabIndex={-1} className="nexo-battery-heading">
        {caso.varianteDe ? 'Cenário do caso ' + numbers[index] + ': a mesma situação, com uma condição alterada' : 'Caso ' + numbers[index] + ' de ' + bases}
      </h4>
      <blockquote className="nexo-transfer-text">{caso.caso}</blockquote>
      <p className="nexo-transfer-instruction">{caso.comando}</p>
      <p className="nexo-transfer-claim">{caso.assertiva}</p>
      <fieldset disabled={judged || !attempts}>
        <legend>Julgue o item</legend>
        {['C', 'E'].map(value => <label key={value} className="nexo-choice">
          <input type="radio" name="julgamento" value={value}
            checked={(row?.marked ?? marked) === value} onChange={() => setMarked(value)} /><span>{ROTULO[value]}</span>
        </label>)}
      </fieldset>
      {!judged && <div className="nexo-transfer-actions">
        <button type="submit" className="qb-btn qb-btn--primary" disabled={!marked || !attempts}>Confirmar julgamento</button>
        {!marked && <span className="nexo-transfer-hint">Escolha Certo ou Errado.</span>}
      </div>}
      {storageError && <p role="alert">{storageError}</p>}
      {judged && <div role="status" className="nexo-training-result">
        <strong>{row.ok ? 'Você acertou.' : 'Você errou.'} Gabarito {ROTULO[caso.gabarito]}.</strong>
        <p>{caso.comentario}</p>
        {caso.cenario?.condicaoAlterada && <p><strong>Condição alterada</strong> {caso.cenario.condicaoAlterada}</p>}
        <p><strong>Trecho do mapa que decide</strong> {caso.trechoDecisivo}</p>
        <p><strong>{caso.gabarito === 'E' ? 'Versão correta' : 'Como o item ficaria errado'}</strong> {caso.correcaoMinima}</p>
        {mechanism && <p>{caso.mecanismo} · {mechanism.n}</p>}
        <p><strong>Nó do mapa</strong> {caso.noTitulo} (<code>{idCurto(caso.no)}</code>)</p>
        <p className="nexo-battery-source"><strong>Fonte</strong> {caso.ref}{caso.fonteVerificada ? '' : ' Conferência com o material de origem pendente.'}</p>
      </div>}
      {judged && <div className="nexo-pilot-actions">
        {next >= 0 && <button type="button" className="qb-btn qb-btn--primary" onClick={() => open(next)}>
          {casos[next].varianteDe === caso.id ? 'Ver o cenário deste caso' : 'Próximo item'}
        </button>}
        {done && <button type="button" className="qb-btn qb-btn--secondary" onClick={restart}>Refazer a bateria</button>}
      </div>}
      {done && <p role="status">Bateria concluída: {result.acertos} de {result.total}. As tentativas anteriores continuam guardadas neste navegador.</p>}
    </form>
  </section>;
}
