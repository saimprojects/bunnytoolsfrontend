import test from 'node:test';
import assert from 'node:assert/strict';
import { makeOrbit, orbitPosition } from '../src/components/home/orbitPath.js';

test('the hero arc runs from lower right through top center to lower left', () => {
  const { point } = makeOrbit(1040, 385, 116, 20);
  assert.deepEqual(point(0), { x: 1040, y: 385 });
  assert.ok(Math.abs(point(0.5).x - 520) < 0.01);
  assert.ok(Math.abs(point(0.5).y) < 0.01);
  assert.ok(Math.abs(point(1).x) < 0.01);
  assert.ok(Math.abs(point(1).y - 385) < 0.01);
});

test('phone and desktop sizes leave room for every visible card throughout the loop', () => {
  for (const [width, height, size] of [[238, 117, 53], [294, 124, 62], [1052, 368, 120], [1420, 440, 148]]) {
    const { point, slots } = makeOrbit(width, height, size, 250);
    assert.ok(slots >= 3 && slots < 250);
    for (let i = 0; i <= 100; i++) {
      const fraction = i / 100;
      for (let j = 1; j < slots; j++) {
        const a = point((j - 1 + fraction) / slots);
        const b = point((j + fraction) / slots);
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > size * 1.2);
      }
    }
    assert.equal(makeOrbit(width, height, size, 1).slots, 1);
    assert.equal(makeOrbit(width, height, size, 2).slots, 2);
  }
});

test('fast entrance fills the arc once, then advances at a steady slow speed', () => {
  for (const slots of [1, 3, 9]) {
    const position = (seconds) => orbitPosition(seconds, slots);
    assert.equal(position(0), 0);
    assert.ok(Math.abs(position(1.65) - (slots - 0.5)) < 0.001);
    const speed = position(3) - position(2);
    assert.ok(speed > 0 && speed < 0.3);
    assert.ok(position(0.25) > speed);
    assert.ok(Math.abs(position(40) - position(39) - speed) < 0.001);
  }
});
