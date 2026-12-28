import test from 'node:test';
import assert from 'node:assert/strict';

import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const merge = runInNewContext('(' + source.match(/function mergeChanges[\s\S]*?\n  \}/)[0] + ')');
const first = { id: 'a', price: 212, name: 'A' };
const second = { id: 'b', price: 314, name: 'B' };
const unexpected = () => assert.fail('independent edits must merge');

test('independent additions survive both orders, even at equal prices', () => {
  for (const [a,b] of [[first,second],[second,first],[first,{...second,price:212}]]) {
    const result = merge([], [a], [b], unexpected);
    assert.equal(result.length, 2);
    assert.ok(result.some(v => v.id === a.id));
    assert.ok(result.some(v => v.id === b.id));
  }
});

test('edits merge by field, stale snapshots never restore deleted entries', () => {
  const updated = merge([first], [{...first, price:300}], [{...first, name:'C'}], unexpected);
  assert.equal(updated[0].price, 300);
  assert.equal(updated[0].name, 'C');
  const result = merge([first], [first,second], [], unexpected);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, second.id);
  assert.equal(merge([first], [], [first,second], unexpected)[0].id, second.id);
});

test('same-field conflict requires a choice, including deletion', () => {
  for (const keep of [true,false]) {
    let n = 0;
    const result = merge([first], [{...first, price:400}], [{...first, price:500}], () => { n++; return keep; });
    assert.equal(result[0].price, keep ? 400 : 500);
    assert.equal(n, 1);
    assert.equal(merge([first], [{...first,price:400}], [], () => keep).length, Number(keep));
  }
});

test('half-up in grams, exact near the limit', () => {
  const format = runInNewContext(source.slice(source.indexOf('function formatMajorWeight'),source.indexOf('function formatItemWeight')) + ';[formatMajorWeight,formatDifference]', { state: { unit:'kg' } });
  assert.equal(format[0](8505), '8.51 kg');
  assert.equal(format[1](1505), '1.51 kg (1505 g)');
  assert.equal(format[1](5), '5 g');
});

test('saving and importing a 61st template preserves earlier templates', () => {
  const rows = Array.from({length:60}, (_, i) => ({id:String(i)}));
  const next = [{id:'added'}, ...rows];
  const combined = merge(rows, next, [...rows, {id:'other'}], unexpected);
  assert.equal(new Set(combined.map(t => t.id)).size, 62);
  assert.doesNotMatch(source, /templates\.length\s*=\s*60|\.slice\(0, 60\)/);
});
