import test from 'node:test';
import assert from 'node:assert/strict';
import { getMapCamera, getTouchPair, projectPinch } from '../src/components/qb/mindmap/pinch-zoom.js';

const rect = { left: 30, top: 100, width: 390, height: 480 };
const bounds = { x0: -400, x1: 900, y0: -80, y1: 300 };
const cameraAt = (value) => getMapCamera(value, bounds, { w: 390, h: 480 });
const start = { userZoom: 1, pan: { x: 55, y: -25 }, camera: cameraAt(1),
  pair: { distance: 100, center: { x: -50, y: 40 } } };

test('pinch tracks two touches relative to the canvas midpoint and ignores extra touches', () => {
  const contacts = new Map([[11,{x:100,y:250}],[23,{x:220,y:300}],[99,{x:999,y:999}]]);
  assert.deepEqual(getTouchPair(contacts, rect), { ids:[11,23], distance:130, center:{x:-65,y:-65} });
  contacts.delete(23);
  contacts.set(99, {x:100,y:250});
  assert.equal(getTouchPair(contacts, rect), null);
});

test('pinch zooms both directions and moves the anchor with the fingers', () => {
  for (const distance of [50,100,160]) {
    const pair = { distance, center: {x:20,y:-10} };
    const result = projectPinch(start, pair, cameraAt);
    assert.equal(result.userZoom, distance / 100);
    const camera = cameraAt(result.userZoom);
    for (const axis of ['x','y']) {
      const coordinate = (start.pair.center[axis] - start.pan[axis] - start.camera.off[axis])
        / (start.camera.zoom * start.camera.spread);
      const screen = result.pan[axis] + camera.off[axis] + coordinate * camera.zoom * camera.spread;
      assert.ok(Math.abs(screen - pair.center[axis]) < 1e-8);
    }
  }
});

test('pinch shares the zoom limits with the toolbar', () => {
  assert.equal(projectPinch(start, {...start.pair, distance:10}, cameraAt).userZoom, 0.45);
  assert.equal(projectPinch(start, {...start.pair, distance:800}, cameraAt).userZoom, 2.6);
});
