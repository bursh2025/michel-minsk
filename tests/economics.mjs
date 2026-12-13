import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/economics.ts';

test('subtract concessions on both additional and displaced visits', () => {
  const x = calculate([30,60,45,60,80,25,2,1260]);
  assert.equal(x.base, 81000);
  assert.equal(x.scenario, 83540);
  assert.equal(x.additional, 60);
  assert.equal(x.delta, 2540);
  assert.equal(x.net, 200);
  assert.equal(x.required, 70);
  assert.equal(x.acquisition, 1420 / 60);
});

test('round the break-even threshold up, including when exactly divisible', () => {
  for (const [spend, threshold] of [[280,16], [200,11], [365,20], [0,0]]) {
    const x = calculate([30,60,45,60,80,25,2,spend]);
    assert.equal(x.required, threshold);
    assert.ok(x.required*x.unit >= spend);
    assert.ok((x.required-1)*x.unit < spend);
  }
});

test('no positive contribution or traffic', () => {
  const displaced = calculate([30,60,45,60,80,100,2,280]);
  assert.equal(displaced.net, -440);
  assert.equal(displaced.required, null);
  assert.equal(displaced.acquisition, null);
  assert.equal(calculate([30,60,45,0,80,0,0,280]).required, null);
  assert.equal(calculate([30,60,45,60,0,0,2,280]).net, -280);
});
