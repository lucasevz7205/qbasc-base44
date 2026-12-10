import React from 'react';
import { isVerticalBranch, placeKeys, readOffsets, writeOffsets } from './orbit-placement.js';

// Curva de ligação hierárquica (a mesma desenhada no mapa), sempre escrita da
// esquerda para a direita para que o texto sobre ela nunca fique de ponta-cabeça.
export function edgeCurve(a, b) {
  const qx = ((a.x + b.x) / 2) * 1.06;
  const qy = ((a.y + b.y) / 2) * 0.94;
  return a.x <= b.x
    ? { d: `M${a.x},${a.y} Q${qx},${qy} ${b.x},${b.y}`, start: a, end: b }
    : { d: `M${b.x},${b.y} Q${qx},${qy} ${a.x},${a.y}`, start: b, end: a };
}

// Quanto da linha, a partir do centro de um nó, fica escondido sob a caixa dele.
export function exitDistance(box, ux, uy) {
  const tx = Math.abs(ux) > 1e-6 ? box.w / 2 / Math.abs(ux) : Infinity;
  const ty = Math.abs(uy) > 1e-6 ? box.h / 2 / Math.abs(uy) : Infinity;
  return Math.min(tx, ty);
}

export function splitInTwo(text) {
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
export const PRIME_FS = 12.5;
const DRAG_START = 4; // px de tela antes de o toque virar arraste

// Órbita do nó selecionado, dentro da camada com escala: rótulos, ideia-chave e
// nós crescem e diminuem juntos com o zoom. As palavras-chave ficam numa faixa
// acima e outra abaixo do nó e se afastam sozinhas do texto da ideia-chave e dos
// outros nós; o usuário pode arrastá-las (mouse ou toque) e o lugar fica guardado
// neste aparelho. Duplo clique devolve o rótulo ao lugar automático.
// A ideia-chave (prime) é o título da própria linha de ligação hierárquica: o
// texto corre sobre a curva que liga o nó ao ascendente (na raiz, ao primeiro
// descendente). Exceção: quando o ramo desce na vertical, ela fica na horizontal.
export function KeywordOrbit({ focus, center, parentId, kidIds, pos, isVisible, zoom = 1 }) {
  const ref = React.useRef(null);
  const pathRef = React.useRef(null);
  const textRef = React.useRef(null);
  const flatRef = React.useRef(null);
  const keyEls = React.useRef({});
  const drag = React.useRef(null);
  const pathId = 'qb-prime-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const root = center.depth === 0;
  const [box, setBox] = React.useState(null);
  const [primeLayout, setPrimeLayout] = React.useState(null);
  const [placed, setPlaced] = React.useState({});
  const [offsets, setOffsets] = React.useState(() => readOffsets(focus.nodeId));
  const [dragPos, setDragPos] = React.useState(null);

  const kid = (kidIds || []).find((k) => pos[k] && isVisible(k));
  const otherId = parentId && pos[parentId] && isVisible(parentId) ? parentId : kid || null;
  const curve = focus.prime && otherId ? edgeCurve(pos[otherId], center) : null;
  const flat = !!curve && isVerticalBranch(curve.start, curve.end);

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
    const offset = s0 + avail / 2;
    if (flat) {
      const p = pathRef.current.getPointAtLength(offset);
      setPrimeLayout({ flat: true, x: p.x, y: p.y, offset });
      return;
    }
    const natural = textRef.current.getComputedTextLength() || 1;
    let lines = [focus.prime];
    let fs = PRIME_FS;
    let widest = natural;
    if (natural > avail) {
      lines = splitInTwo(focus.prime);
      widest = Math.max(...lines.map((l) => l.length)) / focus.prime.length * natural;
      if (widest > avail) fs = Math.max(9, PRIME_FS * (avail / widest));
    }
    setPrimeLayout({ lines, fs, offset, textLen: Math.min(avail, widest * (fs / PRIME_FS)) });
  }, [focus.nodeId, focus.prime, curve?.d, otherId, flat]);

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
      points.push({ ...k, x: cx + off, y: r === 0 ? topY : botY, away: r === 0 ? -1 : 1, i: points.length });
    });
  });
  const baseOf = Object.fromEntries(points.map((p) => [p.text, p]));
  const posSig = Object.keys(pos).filter((id) => isVisible(id)).map((id) => id + ':' + Math.round(pos[id].x) + ',' + Math.round(pos[id].y)).join(';');
  const keySig = points.map((p) => p.text + '@' + Math.round(p.x) + ',' + Math.round(p.y)).join('|');

  // Afasta cada rótulo do texto da ideia-chave e das caixas dos nós.
  React.useLayoutEffect(() => {
    const layer = ref.current?.parentElement;
    const obstacles = [];
    if (layer) {
      layer.querySelectorAll('.qb-mm__node[data-node]').forEach((n) => {
        const id = n.getAttribute('data-node');
        const p = pos[id];
        if (p && isVisible(id)) obstacles.push({ x: p.x, y: p.y, w: n.offsetWidth, h: n.offsetHeight });
      });
    }
    if (primeLayout?.flat && flatRef.current) {
      obstacles.push({ x: primeLayout.x, y: primeLayout.y, w: flatRef.current.offsetWidth, h: flatRef.current.offsetHeight });
    } else if (primeLayout && pathRef.current) {
      const n = primeLayout.lines.length;
      const r = 6 + n * primeLayout.fs * 1.25;
      const half = primeLayout.textLen / 2 + 4;
      const L = pathRef.current.getTotalLength();
      for (let t = primeLayout.offset - half; t <= primeLayout.offset + half + 0.1; t += 9) {
        const p = pathRef.current.getPointAtLength(Math.max(0, Math.min(L, t)));
        obstacles.push({ x: p.x, y: p.y, r });
      }
    }
    const list = points.map((p) => {
      const el = keyEls.current[p.text];
      const w = el?.offsetWidth || Math.min(KEY_W, p.text.length * 7 + 24);
      const h = el?.offsetHeight || KEY_H;
      const o = offsets[p.text];
      return o
        ? { id: p.text, x: p.x + o.dx, y: p.y + o.dy, w, h, manual: true }
        : { id: p.text, x: p.x, y: p.y, w, h, away: p.away };
    });
    const next = placeKeys(list, obstacles);
    setPlaced((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [keySig, primeLayout, offsets, box?.w, box?.h, focus.nodeId, posSig]);

  // Toque longo mostra o × para tirar o rótulo do mapa (no mouse ele aparece ao passar por cima).
  const [armed, setArmed] = React.useState(null);
  const pressTimer = React.useRef(null);
  const clearPress = () => { if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; } };
  React.useEffect(() => clearPress, []);
  const startDrag = (e, text, at) => {
    if (e.button > 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { text, id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: at.x, y0: at.y, moved: false };
    clearPress();
    setArmed((a) => (a === text ? a : null));
    if (focus.onRemoveKey && e.pointerType !== 'mouse') pressTimer.current = setTimeout(() => setArmed(text), 550);
  };
  const moveDrag = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_START) return;
    d.moved = true;
    clearPress();
    const s = zoom || 1;
    setDragPos({ text: d.text, x: d.x0 + dx / s, y: d.y0 + dy / s });
  };
  const endDrag = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    e.stopPropagation();
    drag.current = null;
    clearPress();
    // Toque sem arraste abre a chave no painel (aprofundamento e "Tirar do mapa").
    if (!d.moved) { setDragPos(null); focus.onKeyPick?.(d.text); return; }
    const base = baseOf[d.text];
    const s = zoom || 1;
    const x = d.x0 + (e.clientX - d.sx) / s;
    const y = d.y0 + (e.clientY - d.sy) / s;
    setDragPos(null);
    if (!base) return;
    setOffsets((prev) => {
      const next = { ...prev, [d.text]: { dx: x - base.x, dy: y - base.y } };
      writeOffsets(focus.nodeId, next);
      return next;
    });
  };
  const resetKey = (e, text) => {
    e.stopPropagation();
    if (!offsets[text]) return;
    setOffsets((prev) => {
      const next = { ...prev };
      delete next[text];
      writeOffsets(focus.nodeId, next);
      return next;
    });
  };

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
      <svg width="1" height="1" style={{ position: 'absolute', overflow: 'visible' }} aria-hidden={curve && !flat ? undefined : 'true'}>
        {bridges.map((b) => <path key={b.from + '>' + b.to} className="qb-orbit__bridge" d={b.d} />)}
        {curve && (
          <>
            <path id={pathId} ref={pathRef} d={curve.d} fill="none" stroke="none" />
            {/* medida do texto em uma linha, invisível */}
            <text ref={textRef} className="qb-orbit__prime-text" style={{ fontSize: PRIME_FS, visibility: 'hidden' }}>{focus.prime}</text>
            {!flat && lines.map((line, i) => (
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
      {flat && (
        <span
          ref={flatRef}
          className="qb-orbit__prime-flat"
          style={{ left: primeLayout?.x ?? cx, top: primeLayout?.y ?? cy, opacity: primeLayout ? 1 : 0 }}
          title="Ideia-chave"
        >
          {focus.prime}
        </span>
      )}
      {bridges.filter((b) => b.label).map((b) => (
        <span key={'l' + b.from + '>' + b.to} className="qb-orbit__link" style={{ left: b.lx, top: b.ly }} title={b.label}>{b.label}</span>
      ))}
      {points.map((p) => {
        const at = dragPos?.text === p.text ? dragPos : placed[p.text] || p;
        return (
          <span
            key={p.text}
            ref={(el) => { if (el) keyEls.current[p.text] = el; else delete keyEls.current[p.text]; }}
            className="qb-orbit__key"
            data-state={p.state}
            data-active={focus.activeKey === p.text || undefined}
            data-dragging={dragPos?.text === p.text || undefined}
            data-moved={offsets[p.text] ? true : undefined}
            data-armed={armed === p.text || undefined}
            data-removable={focus.onRemoveKey ? true : undefined}
            data-picked={focus.pickedKey === p.text || undefined}
            title={[
              focus.onKeyPick && p.state !== 'hidden' ? (focus.keyDepth?.[p.text] ? 'Toque para ver o aprofundamento.' : 'Toque para abrir no painel.') : '',
              offsets[p.text] ? 'Arraste para mover. Duplo clique devolve ao lugar.' : 'Arraste para mover.',
            ].filter(Boolean).join(' ')}
            style={{ left: at.x, top: at.y, '--float-delay': `${-p.i * 1.7}s` }}
            onPointerEnter={() => focus.onKeyHover?.(p.text)}
            onPointerLeave={() => focus.onKeyHover?.(null)}
            onPointerDown={(e) => startDrag(e, p.text, at)}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDoubleClick={(e) => resetKey(e, p.text)}
          >
            {p.display}
            {focus.onRemoveKey && (
              <button
                type="button"
                className="qb-orbit__key-remove"
                aria-label={`Tirar “${p.text}” do mapa`}
                title="Tirar do mapa"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); setArmed(null); focus.onRemoveKey(p.text); }}
              >×</button>
            )}
          </span>
        );
      })}
      {focus.prime && !curve && (
        <span className="qb-orbit__prime" style={{ left: cx, top: botY + (keys.length > 1 ? KEY_H + 8 : 0) }} title="Ideia-chave">
          {focus.prime}
        </span>
      )}
    </div>
  );
}
