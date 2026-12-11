// Checks the game logic of euclid-2025-q10/index.html (the block between LOGIC-START and LOGIC-END).
//   node tools/test-euclid-2025-q10.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const html = readFileSync(fileURLToPath(new URL('../euclid-2025-q10/index.html', import.meta.url)), 'utf8');
const src = html.split('/*LOGIC-START*/')[1].split('/*LOGIC-END*/')[0];
const Logic = new Function(src + '\nreturn Logic;')();

const apply = (geom, heads, moves) => { for (const k of moves) for (const i of geom.moves[k].coins) heads[i] ^= 1; return heads; };
const allTails = heads => heads.every(h => h === 0);

for (let n = 1; n <= 14; n++) {
  const g = Logic.geometry(n);
  assert.equal(g.coins.length, n * (n + 1) / 2, `coins, n=${n}`);
  assert.equal(g.moves.length, (n - 1) * (n - 1), `turns, n=${n}`);

  // names and indices agree; every turn is three mutually adjacent coins, one of each label
  g.moves.forEach((m, k) => {
    assert.equal(Logic.moveIndex(m.r, m.c), k);
    const cs = m.coins.map(i => g.coins[i]);
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++)
      assert.ok(Math.abs(Math.hypot(cs[a].x - cs[b].x, cs[a].y - cs[b].y) - 1) < 1e-9, `adjacent, n=${n} ${m.name}`);
    assert.deepEqual(cs.map(c => c.label).sort(), [1, 2, 3], `labels, n=${n} ${m.name}`);
  });

  // the exact solver agrees with the answer to part (c): winnable iff n = 3k or 3k - 1
  const start = new Uint8Array(g.coins.length).fill(1);
  const sol = Logic.solve(g, start);
  assert.equal(sol !== null, Logic.winnable(n), `solver vs. rule, n=${n}`);
  if (sol) assert.ok(allTails(apply(g, start.slice(), sol)), `solver's turns win, n=${n}`);

  // the block picture: every coin in exactly one block, and playing the blocks wins
  const t = Logic.tiling(n);
  assert.equal(t !== null, n % 3 !== 1, `tiling exists, n=${n}`);
  if (t) {
    const seen = new Uint8Array(g.coins.length);
    t.forEach(p => p.coins.forEach(i => { seen[i]++; }));
    assert.ok(seen.every(v => v === 1), `blocks cover each coin once, n=${n}`);
    assert.ok(allTails(apply(g, start.slice(), t.flatMap(p => p.moves))), `block turns win, n=${n}`);
  }

  // label counts: all three of the same parity exactly when n is not 3k + 1
  const cnt = [0, 0, 0, 0]; g.coins.forEach(c => cnt[c.label]++);
  const same = cnt[1] % 2 === cnt[2] % 2 && cnt[2] % 2 === cnt[3] % 2;
  assert.equal(same, n % 3 !== 1, `label parities, n=${n}`);
}

// part (a): the official sequence T(1,1), T(2,1), T(2,3), T(2,2) wins, and it is the only set of turns that does
{
  const g = Logic.geometry(3), start = new Uint8Array(6).fill(1);
  const seq = [[1, 1], [2, 1], [2, 3], [2, 2]].map(([r, c]) => Logic.moveIndex(r, c));
  assert.ok(allTails(apply(g, start.slice(), seq)));
  let wins = 0;
  for (let mask = 0; mask < 16; mask++) if (allTails(apply(g, start.slice(), [0, 1, 2, 3].filter(k => mask >> k & 1)))) wins++;
  assert.equal(wins, 1);
}

// part (b): none of the 2^9 sets of turns wins with 4 rows; the ring turns A..F all contain the centre coin
{
  const g = Logic.geometry(4), start = new Uint8Array(10).fill(1);
  for (let mask = 0; mask < 512; mask++)
    assert.ok(!allTails(apply(g, start.slice(), [...Array(9).keys()].filter(k => mask >> k & 1))));
  const centre = Logic.idx(3, 2);
  for (const [r, c] of [[2, 2], [2, 3], [3, 4], [3, 3], [3, 2], [2, 1]])
    assert.ok(g.moves[Logic.moveIndex(r, c)].coins.includes(centre));
}

// a position reached by legal turns is always solvable again
{
  const g = Logic.geometry(7), heads = new Uint8Array(g.coins.length).fill(1);
  apply(g, heads, [3, 8, 8, 20, 31]);
  const sol = Logic.solve(g, heads);
  assert.equal(sol, null);               // 7 = 3k + 1: still impossible
  const g2 = Logic.geometry(6), h2 = new Uint8Array(g2.coins.length).fill(1);
  apply(g2, h2, [0, 5, 11, 17]);
  assert.ok(allTails(apply(g2, h2.slice(), Logic.solve(g2, h2))));
}

console.log('euclid-2025-q10: all logic checks passed (n = 1..14)');
