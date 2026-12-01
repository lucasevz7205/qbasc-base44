export const clampMapZoom = (zoom) => Math.max(0.45, Math.min(2.6, zoom));

export function getMapCamera(userZoom, bounds, box) {
  const spread = Math.pow(Math.max(0.5, userZoom), 0.35);
  const x0 = Math.min(-180, bounds.x0 * spread - 135);
  const x1 = Math.max(180, bounds.x1 * spread + 135);
  const y0 = Math.min(-120, bounds.y0 * spread - 42);
  const y1 = Math.max(120, bounds.y1 * spread + 42);
  const fit = Math.max(0.34, Math.min(
    1.05,
    (box.w - 88) / Math.max((x1 - x0) / spread, 360),
    (box.h - 120) / Math.max((y1 - y0) / spread, 280),
  ));
  const zoom = fit * userZoom;
  return { spread, zoom, off: { x: -(x0 + x1) * zoom / 2, y: -(y0 + y1) * zoom / 2 + 4 } };
}

export const readTouch = (event) => ({ x: event.clientX, y: event.clientY });

export function getTouchPair(points, rect) {
  const [first, second] = points;
  if (!second) return null;
  const [idA, a] = first;
  const [idB, b] = second;
  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  if (distance < 1) return null;
  return {
    ids: [idA, idB],
    distance,
    center: {
      x: (a.x + b.x) / 2 - (rect.left + rect.width / 2),
      y: (a.y + b.y) / 2 - (rect.top + rect.height / 2),
    },
  };
}

export function projectPinch(start, pair, cameraAt) {
  const userZoom = clampMapZoom(start.userZoom * pair.distance / start.pair.distance);
  const next = cameraAt(userZoom);
  // Include radial spread as well as camera scale so a node under the
  // midpoint stays under the fingers as they move or change distance.
  const ratio = (next.zoom * next.spread) / (start.camera.zoom * start.camera.spread);
  const axis = (key) => pair.center[key] - next.off[key]
    - (start.pair.center[key] - start.pan[key] - start.camera.off[key]) * ratio;
  return { userZoom, pan: { x: axis('x'), y: axis('y') } };
}
