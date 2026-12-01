import { clampLauncherPosition } from './architect-launcher-position.js';

const GAP = 8;
export function posicaoInicialNavegador(viewport, size) {
  return clampLauncherPosition({ x: 16, y: viewport.height - size.height - 88 }, viewport, size);
}

/** Mantém o atalho dentro da tela e desvia do Arquiteto sem mudar sua posição. */
export function posicaoAtalhoNavegador(position, viewport, size, other) {
  const clamp = value => clampLauncherPosition(value, viewport, size);
  const start = clamp(position);
  if (!other || !other.width || !other.height) return start;
  const overlap = p => p.x < other.right + GAP && p.x + size.width > other.left - GAP
    && p.y < other.bottom + GAP && p.y + size.height > other.top - GAP;
  if (!overlap(start)) return start;
  const choices = [
    { x: other.left - size.width - GAP, y: start.y },
    { x: other.right + GAP, y: start.y },
    { x: start.x, y: other.top - size.height - GAP },
    { x: start.x, y: other.bottom + GAP },
  ].map(clamp).filter(p => !overlap(p));
  return choices.sort((a, b) => Math.hypot(a.x - start.x, a.y - start.y) - Math.hypot(b.x - start.x, b.y - start.y))[0] || start;
}
