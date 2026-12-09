import React from 'react';

// Curva de ligação hierárquica (a mesma desenhada no mapa), sempre escrita da
// esquerda para a direita para que o texto sobre ela nunca fique de ponta-cabeça.
function edgeCurve(a, b) {
  const qx = ((a.x + b.x) / 2) * 1.06;
  const qy = ((a.y + b.y) / 2) * 0.94;
  return a.x <= b.x
    ? { d: `M${a.x},${a.y} Q${qx},${qy} ${b.x},${b.y}`, start: a, end: b }
    : { d: `M${b.x},${b.y} Q${qx},${qy} ${a.x},${a.y}`, start: b, end: a };
}

// Quanto da linha, a partir do centro de um nó, fica escondido sob a caixa dele.
function exitDistance(box, ux, uy) {
  const tx = Math.abs(ux) > 1e-6 ? box.w / 2 / Math.abs(ux) : Infinity;
  const ty = Math.abs(uy) > 1e-6 ? box.h / 2 / Math.abs(uy) : Infinity;
  return Math.min(tx, ty);
}

function splitInTwo(text) {
  const words = text.split(' ');
  if (words.length < 2) return [text];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (diff < bestDiff) { bestDiff = diff; best = i; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

const KEY_W = 180; // largura máxima de um rótulo, em unidades do mapa
const KEY_H = 28;
const PRIME_FS = 12.5;

// Órbita do nó selecionado, dentro da camada com escala: rótulos, ideia-chave e
// nós crescem e diminuem juntos com o zoom. As palavras-chave ficam numa faixa
// acima e outra abaixo do nó, sem cobrir o título e sem linhas. A ideia-chave
// (prime) é o título da própria linha de ligação hierárquica: o texto corre
// sobre a curva que liga o nó ao ascendente (na raiz, ao primeiro descendente).
export function KeywordOrbit({ focus, center, parentId, kidIds, pos, isVisible }) {
  const ref = React.useRef(null);
  const pathRef = React.useRef(null);
  const textRef = React.useRef(null);
  const pathId = 'qb-prime-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const root = center.depth === 0;
  const [box, setBox] = React.useState(null);
  const [primeLayout, setPrimeLayout] = React.useState(null);

  const kid = (kidIds || []).find((k) => pos[k] && isVisible(k));
  const otherId = parentId && pos[parentId] && isVisible(parentId) ? parentId : kid || null;
  const curve = focus.prime && otherId ? edgeCurve(pos[otherId], center) : null;

  React.useLayoutEffect(() => {
    const layer = ref.current?.parentElement;
    const el = layer?.querySelector('.qb-mm__node[aria-selected="true"]');
    if (el) setBox({ w: el.offsetWidth, h: el.offsetHeight });
    if (!curve || !pathRef.current || !textRef.current) { setPrimeLayout(null); return; }
    const sizeOf = (id) => {
      const n = layer?.querySelector(`.qb-mm__node[data-node="${CSS.escape(String(id))}"]`);
      return n ? { w: n.offsetWidth, h: n.offsetHeight } : { w: 176, h: 52 };
    };
    const L = pathRef.current.getTotalLength();
    const dx = curve.end.x - curve.start.x;
    const dy = curve.end.y - curve.start.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const startId = curve.start === center ? focus.nodeId : otherId;
    const endId = startId === focus.nodeId ? otherId : focus.nodeId;
    const s0 = exitDistance(sizeOf(startId), ux, uy) + 10;
    const s1 = exitDistance(sizeOf(endId), ux, uy) + 10;
    const avail = Math.max(60, L - s0 - s1);
    const natural = textRef.current.getComputedTextLength() || 1;
    let lines = [focus.prime];
    let fs = PRIME_FS;
    if (natural > avail) {
      lines = splitInTwo(focus.prime);
      const widest = Math.max(...lines.map((l) => l.length)) / focus.prime.length * natural;
      if (widest > avail) fs = Math.max(9, PRIME_FS * (avail / widest));
    }
    setPrimeLayout({ lines, fs, offset: s0 + avail / 2 });
  }, [focus.nodeId, focus.prime, curve?.d, otherId]);

  const keys = focus.keys || [];
  const cx = center.x;
  const cy = center.y;
  const halfW = (box?.w || (root ? 220 : 176)) / 2;
  const halfH = (box?.h || (root ? 84 : 58)) / 2;
  // Duas faixas, acima e abaixo do nó, com folga para o rótulo não encostar.
  const gap = 12;
  const topY = cy - halfH - gap - KEY_H / 2;
  const botY = cy + halfH + gap + KEY_H / 2;
  const rows = [[], []];
  keys.forEach((k, i) => rows[i % 2].push(k));
  const step = Math.max(KEY_W + 12, halfW * 1.2);
  const points = [];
  rows.forEach((row, r) => {
    row.forEach((k, j) => {
      const off = (j - (row.length - 1) / 2) * step;
      points.push({ ...k, x: cx + off, y: r === 0 ? topY : botY, i: points.length });
    });
  });

  const bridges = (focus.links || [])
    .filter((l) => pos[l.from] && pos[l.to] && isVisible(l.from) && isVisible(l.to))
    .map((l) => {
      const a = pos[l.from];
      const b = pos[l.to];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const bend = Math.min(90, len * 0.18);
      const qx = mx - (dy / len) * bend, qy = my + (dx / len) * bend;
      return { ...l, d: `M${a.x},${a.y} Q${qx},${qy} ${b.x},${b.y}`, lx: (a.x + 2 * qx + b.x) / 4, ly: (a.y + 2 * qy + b.y) / 4 };
    });

  const lines = primeLayout?.lines || [focus.prime];
  const fs = primeLayout?.fs || PRIME_FS;
  const lineGap = fs * 1.25;
  return (
    <div ref={ref} className="qb-orbit">
      <svg width="1" height="1" style={{ position: 'absolute', overflow: 'visible' }} aria-hidden={curve ? undefined : 'true'}>
        {bridges.map((b) => <path key={b.from + '>' + b.to} className="qb-orbit__bridge" d={b.d} />)}
        {curve && (
          <>
            <path id={pathId} ref={pathRef} d={curve.d} fill="none" stroke="none" />
            {/* medida do texto em uma linha, invisível */}
            <text ref={textRef} className="qb-orbit__prime-text" style={{ fontSize: PRIME_FS, visibility: 'hidden' }}>{focus.prime}</text>
            {lines.map((line, i) => (
              <text
                key={i}
                className="qb-orbit__prime-text"
                style={{ fontSize: fs, opacity: primeLayout ? 1 : 0 }}
                dy={-6 - (lines.length - 1 - i) * lineGap}
              >
                <textPath href={'#' + pathId} startOffset={primeLayout ? primeLayout.offset : '50%'} textAnchor="middle">
                  {i === 0 && <title>Ideia-chave</title>}
                  {line}
                </textPath>
              </text>
            ))}
          </>
        )}
      </svg>
      {bridges.filter((b) => b.label).map((b) => (
        <span key={'l' + b.from + '>' + b.to} className="qb-orbit__link" style={{ left: b.lx, top: b.ly }} title={b.label}>{b.label}</span>
      ))}
      {points.map((p) => (
        <span
          key={p.text}
          className="qb-orbit__key"
          data-state={p.state}
          data-active={focus.activeKey === p.text || undefined}
          style={{ left: p.x, top: p.y, '--float-delay': `${-p.i * 1.7}s` }}
          onPointerEnter={() => focus.onKeyHover?.(p.text)}
          onPointerLeave={() => focus.onKeyHover?.(null)}
        >
          {p.display}
        </span>
      ))}
      {focus.prime && !curve && (
        <span className="qb-orbit__prime" style={{ left: cx, top: botY + (keys.length > 1 ? KEY_H + 8 : 0) }} title="Ideia-chave">
          {focus.prime}
        </span>
      )}
    </div>
  );
}
