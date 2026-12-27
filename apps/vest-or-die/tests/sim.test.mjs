import test from 'node:test';
import assert from 'node:assert/strict';
import { Market } from '../js/sim/market.js';
import { Book, OPTION_SECONDS, MAX_MULTIPLE } from '../js/sim/book.js';
import { makeRng } from '../js/sim/state.js';

test('same seed, same market; other seed, other market', () => {
  const run = (seed, dt) => { const m = new Market(seed); m.shock('AIRR', -40, 4); for (let t = 0; t < 60; t += dt) m.step(dt); return m.syms.map((s) => m.price(s)); };
  assert.deepEqual(run(7, 0.2), run(7, 0.2));
  assert.notDeepEqual(run(7, 0.2), run(8, 0.2));
  const a = new Market(3), b = new Market(3);
  a.step(6); for (let i = 0; i < 360; i++) b.step(1 / 60);     // the frame rate must not matter
  assert.equal(a.price('GORG'), b.price('GORG'));
});

test('long runs stay sane, even under abuse', () => {
  const rng = makeRng(5);
  for (let seed = 1; seed <= 6; seed++) {
    const m = new Market(seed);
    for (let i = 0; i < 900; i++) {
      if (seed > 3 && i % 5 === 0) m.shock(m.syms[i % 4], rng() < 0.5 ? -500 : 5000, rng() * 5);
      m.step(1);
      for (const s of m.syms) {
        const r = m.price(s) / m.open(s);
        assert.ok(r > 1 / 41 && r < 41, `${s} ran away: ${r}`);
        if (seed <= 3) assert.ok(r > 0.5 && r < 2, `${s} drifted: ${r}`);
      }
    }
    for (const s of m.syms) {
      const h = m.history(s);
      assert.ok(h.length > 30 && h.length <= 240);
      for (const c of h) assert.ok(c.l > 0 && c.l <= Math.min(c.o, c.c) && c.h >= Math.max(c.o, c.c) && Number.isFinite(c.h));
    }
  }
});

test('a shock eases in and lands near its target', () => {
  let half = 0, full = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const m = new Market(seed), p = m.price('GORG');
    m.shock('GORG', -40, 4);
    m.step(1); half += m.price('GORG') / p; m.step(3); full += m.price('GORG') / p;
  }
  assert.ok(half / 60 > 0.88, 'no instant jump');
  assert.ok(Math.abs(full / 60 - 0.6) < 0.05);
});

test('shares: buy, sell a part, sell the rest', () => {
  const m = new Market(1), b = new Book(100, m);
  assert.ok(b.buy('NAPP', 60).ok);
  assert.equal(b.cash, 40);
  assert.ok(Math.abs(b.net(m) - 100) < 1e-9);
  m.shock('NAPP', 100, 1); m.step(1);
  const worth = b.positions.NAPP.qty * m.price('NAPP');
  assert.ok(b.sell('NAPP', 0.5).ok);
  assert.ok(Math.abs(b.cash - 40 - worth / 2) < 1e-6);
  assert.ok(b.sell('NAPP', 1).ok);
  assert.equal(b.positions.NAPP, undefined);
});

test('options: payoff, cap, worthless expiry, never below the stake', () => {
  const m = new Market(2), b = new Book(1000, m);
  const call = b.option('AIRR', 'call', 100).option, put = b.option('AIRR', 'put', 100).option;
  const k = call.strike;
  assert.equal(b.payoff(call, k), 0);
  assert.equal(b.payoff(call, k * 0.5), 0);
  assert.equal(b.payoff(put, k * 1.5), 0);
  assert.ok(Math.abs(b.payoff(call, k * 1.02) - 100 * 0.02 * call.leverage) < 1e-6);
  assert.equal(b.payoff(put, k * 0.2), 100 * MAX_MULTIPLE);
  assert.ok(Math.abs(b.net(m) - 1000) < 1e-9, 'buying costs nothing by itself');
  m.shock('AIRR', -50, 3);
  m.step(OPTION_SECONDS - 0.4); assert.equal(b.options.length, 2);
  m.step(0.6); assert.equal(b.options.length, 0);
  assert.equal(b.cash, 800 + 100 * MAX_MULTIPLE);
  assert.equal(b.log.filter((e) => e.type === 'settle').length, 2);
});

test('impossible orders bounce and change nothing', () => {
  const m = new Market(1), b = new Book(50, m);
  const bad = [b.buy('NAPP', 51), b.buy('NAPP', 0), b.buy('NAPP', -5), b.buy('NAPP', NaN), b.buy('NOPE', 5), b.sell('NAPP', 1),
    b.sell('NOPE', 1), b.option('NAPP', 'sideways', 5), b.option('NAPP', 'put', Infinity), b.option('NAPP', 'call', '5'), new Book(9).buy('NAPP', 5)];
  for (const r of bad) { assert.equal(r.ok, false); assert.ok(r.reason.length > 3); }
  assert.equal(b.cash, 50); assert.equal(b.log.length, 0);
  b.buy('NAPP', 50);
  assert.equal(b.sell('NAPP', 0).ok, false); assert.equal(b.sell('NAPP', -1).ok, false);
  assert.equal(b.buy('NAPP', 1).reason, 'No cash left');
});

test('blind trading roughly breaks even', () => {
  let opt = 0, shares = 0; const n = 1500;
  for (let seed = 1; seed <= n; seed++) {
    const m = new Market(seed), sym = m.syms[seed % 4], b = new Book(100, m), c = new Book(100, m);
    b.option(sym, seed % 8 < 4 ? 'call' : 'put', 100); c.buy(sym, 100);
    m.step(15.2); opt += b.net(m) / n; shares += c.net(m) / n;
  }
  assert.ok(opt > 80 && opt < 110, `options average ${opt}`);
  assert.ok(shares > 98 && shares < 102, `shares average ${shares}`);
});
