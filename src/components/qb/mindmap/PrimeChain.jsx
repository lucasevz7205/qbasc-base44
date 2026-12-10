import React from 'react';
import { edgeCurve, exitDistance, splitInTwo, PRIME_FS } from './KeywordOrbit.jsx';
import { isVerticalBranch } from './orbit-placement.js';

// Prime de um ascendente escrita sobre a ligação dele com o pai, como a prime do
// nó aberto: centrada no trecho livre entre as duas caixas, em até duas linhas,
// e na horizontal quando o ramo desce na vertical.
function EdgePrime({ prime, nodeId, parentId, a, b }) {
  const pathRef = React.useRef(null);
  const textRef = React.useRef(null);
  const holderRef = React.useRef(null);
  const pathId = 'qb-chain-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const curve = edgeCurve(a, b);
  const flat = isVerticalBranch(curve.start, curve.end);
  const [layout, setLayout] = React.useState(null);

  React.useLayoutEffect(() => {
    if (!pathRef.current || !textRef.current) return;
    const layer = holderRef.current?.closest('.qb-prime-chain')?.parentElement;
    const sizeOf = (id) => {
      const n = layer?.querySelector(`.qb-mm__node[data-node="${CSS.escape(String(id))}"]`);
      return n ? { w: n.offsetWidth, h: n.offsetHeight } : { w: 176, h: 52 };
    };
    const L = pathRef.current.getTotalLength();
    const dx = curve.end.x - curve.start.x;
    const dy = curve.end.y - curve.start.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const startId = curve.start === a ? parentId : nodeId;
    const endId = startId === parentId ? nodeId : parentId;
    const s0 = exitDistance(sizeOf(startId), ux, uy) + 10;
    const s1 = exitDistance(sizeOf(endId), ux, uy) + 10;
    const avail = Math.max(60, L - s0 - s1);
    const offset = s0 + avail / 2;
    if (flat) {
      const p = pathRef.current.getPointAtLength(offset);
      setLayout({ flat: true, x: p.x, y: p.y, offset });
      return;
    }
    const natural = textRef.current.getComputedTextLength() || 1;
    let lines = [prime];
    let fs = PRIME_FS;
    if (natural > avail) {
      lines = splitInTwo(prime);
      const widest = Math.max(...lines.map((l) => l.length)) / prime.length * natural;
      if (widest > avail) fs = Math.max(9, PRIME_FS * (avail / widest));
    }
    setLayout({ lines, fs, offset });
  }, [curve.d, prime, flat, nodeId, parentId]);

  const lines = layout?.lines || [prime];
  const fs = layout?.fs || PRIME_FS;
  const lineGap = fs * 1.25;
  return (
    <g ref={holderRef}>
      <path id={pathId} ref={pathRef} d={curve.d} fill="none" stroke="none" />
      <text ref={textRef} className="qb-orbit__prime-text" style={{ fontSize: PRIME_FS, visibility: 'hidden' }}>{prime}</text>
      {flat && layout?.flat && (
        <foreignObject x={layout.x - 110} y={layout.y - 14} width="220" height="28" style={{ overflow: 'visible' }}>
          <div className="qb-prime-chain__flat"><span>{prime}</span></div>
        </foreignObject>
      )}
      {!flat && lines.map((line, i) => (
        <text
          key={i}
          className="qb-orbit__prime-text"
          style={{ fontSize: fs, opacity: layout ? 1 : 0 }}
          dy={-6 - (lines.length - 1 - i) * lineGap}
        >
          <textPath href={'#' + pathId} startOffset={layout ? layout.offset : '50%'} textAnchor="middle">
            {i === 0 && <title>Ideia-chave</title>}
            {line}
          </textPath>
        </text>
      ))}
    </g>
  );
}

/** Cadeia de primes do caminho destacado: uma por ligação, do nó aberto até o núcleo. */
export function PrimeChain({ items, pos, isVisible }) {
  const shown = (items || []).filter((c) => pos[c.nodeId] && pos[c.parentId] && isVisible(c.nodeId) && isVisible(c.parentId));
  if (!shown.length) return null;
  return (
    <div className="qb-orbit qb-prime-chain" aria-hidden="true">
      <svg width="1" height="1" style={{ position: 'absolute', overflow: 'visible' }}>
        {shown.map((c) => (
          <EdgePrime key={c.nodeId} prime={c.prime} nodeId={c.nodeId} parentId={c.parentId} a={pos[c.parentId]} b={pos[c.nodeId]} />
        ))}
      </svg>
    </div>
  );
}
