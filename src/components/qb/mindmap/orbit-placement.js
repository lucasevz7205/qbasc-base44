// Posicionamento dos rótulos orbitantes sem cobrir a ideia-chave nem outros nós.
// Tudo em unidades do mapa (a camada com escala), então vale em qualquer zoom.

const PAD = 6;

function rectHitsRect(a, b) {
  return Math.abs(a.x - b.x) * 2 < a.w + b.w + PAD * 2 && Math.abs(a.y - b.y) * 2 < a.h + b.h + PAD * 2;
}

function rectHitsDisc(r, d) {
  const nx = Math.max(r.x - r.w / 2, Math.min(d.x, r.x + r.w / 2));
  const ny = Math.max(r.y - r.h / 2, Math.min(d.y, r.y + r.h / 2));
  return Math.hypot(d.x - nx, d.y - ny) < d.r + PAD;
}

export function collides(rect, obstacles) {
  for (const o of obstacles) {
    if (o.r != null ? rectHitsDisc(rect, o) : rectHitsRect(rect, o)) return true;
  }
  return false;
}

// Candidatos ao redor do ponto-base: primeiro deslizando na própria faixa,
// depois afastando da faixa (para cima na de cima, para baixo na de baixo).
function candidates(base, away, stepX, stepY) {
  const out = [];
  for (let ring = 0; ring <= 3; ring++) {
    for (let k = 0; k <= 6; k++) {
      for (const sgn of k === 0 ? [0] : [-1, 1]) {
        out.push({ x: base.x + sgn * k * stepX, y: base.y + away * ring * stepY, cost: k + ring * 1.6 });
      }
    }
  }
  return out.sort((a, b) => a.cost - b.cost);
}

/**
 * keys: [{ id, x, y, w, h, away, manual }] em ordem de prioridade.
 * obstacles: retângulos {x,y,w,h} (centro) ou discos {x,y,r}.
 * Rótulos com posição escolhida pelo usuário (manual) ficam onde ele deixou.
 */
export function placeKeys(keys, obstacles, { stepX = 36, stepY = 34 } = {}) {
  const placed = {};
  const taken = [...obstacles];
  for (const k of keys.filter((k) => k.manual)) {
    placed[k.id] = { x: k.x, y: k.y };
    taken.push({ x: k.x, y: k.y, w: k.w, h: k.h });
  }
  for (const k of keys.filter((k) => !k.manual)) {
    let best = null;
    for (const c of candidates(k, k.away || 1, stepX, stepY)) {
      const r = { x: c.x, y: c.y, w: k.w, h: k.h };
      if (!collides(r, taken)) { best = c; break; }
    }
    const p = best || { x: k.x, y: k.y };
    placed[k.id] = { x: p.x, y: p.y };
    taken.push({ x: p.x, y: p.y, w: k.w, h: k.h });
  }
  return placed;
}

// Ramo quase vertical: a ideia-chave fica na horizontal (exceção pedida pelo Lucas).
export function isVerticalBranch(a, b) {
  const dx = Math.abs(b.x - a.x);
  const dy = Math.abs(b.y - a.y);
  return dy > 0 && dx / dy < 0.36;
}

const STORE = 'qb-orbit-pos:';

export function readOffsets(nodeId) {
  try {
    const raw = globalThis.localStorage?.getItem(STORE + nodeId);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

export function writeOffsets(nodeId, offsets) {
  try {
    const clean = Object.fromEntries(Object.entries(offsets).filter(([, o]) => o && Number.isFinite(o.dx) && Number.isFinite(o.dy)));
    if (Object.keys(clean).length) globalThis.localStorage?.setItem(STORE + nodeId, JSON.stringify(clean));
    else globalThis.localStorage?.removeItem(STORE + nodeId);
  } catch {
    /* sem armazenamento: o arraste vale só nesta visita */
  }
}
