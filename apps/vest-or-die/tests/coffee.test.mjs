import test from 'node:test';
import assert from 'node:assert/strict';
import { slots } from '../js/minigames/index.js';
import { balance } from '../js/minigames/coffee.js';
import { ACT1 } from './helpers.mjs';

test('the ride with Gorge starts with a 20-second coffee run', () => {
  const game = slots[ACT1.beats.find(b => b.id === 'gorge').play[0].minigame];
  assert.equal(game.id, 'coffee-run');
  assert.equal(game.seconds, 20);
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
