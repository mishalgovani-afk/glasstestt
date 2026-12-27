import test from 'node:test';
import assert from 'node:assert/strict';
import { slots } from '../js/minigames/index.js';
import { balance } from '../js/minigames/coffee.js';

test('the tray for Gorge is a 20-second coffee run', () => {
  assert.equal(slots.coffee.id, 'coffee-run');
  assert.equal(slots.coffee.seconds, 20);
});

test('the target stays reachable and following it beats holding still', () => {
  for (const phase of [0, 1, 3, 5]) {
    let spilled = 0;
    for (let frame = 0; frame < 1200; frame++) {
      const t = frame / 60;
      const {target, loss} = balance(t, 0, phase);
      assert.ok(Math.abs(target) <= 1);
      assert.equal(balance(t, target, phase).loss, 0);
      spilled += loss / 60;
    }
    assert.ok(spilled > 5);
  }
});
