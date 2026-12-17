import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayKey, daysBetween, countdown, monthGrid, monthsBetween, fromKey } from '../js/core/dates.js';

test('dayKey / daysBetween', () => {
  assert.equal(dayKey(new Date(2026, 11, 17, 23, 59)), '2026-12-17');
  assert.equal(daysBetween(fromKey('2030-01-10'), fromKey('2030-04-16')), 96);
});

test('countdown vers un voyage', () => {
  const c = countdown('2030-04-16', fromKey('2030-01-19'), '2030-01-10');
  assert.equal(c.days, 87);
  assert.equal(c.weeks, 12);
  assert.equal(c.past, false);
  assert.ok(c.progress > 0.09 && c.progress < 0.1);
  assert.equal(countdown('2026-01-01', fromKey('2026-12-17')).past, true);
});

test('monthGrid commence le lundi et contient tout le mois', () => {
  const g = monthGrid(2026, 8); // septembre 2026 : commence un mardi
  assert.equal(g[0][0], null);
  assert.equal(g[0][1], '2026-09-01');
  assert.equal(g.flat().filter(Boolean).length, 30);
  assert.ok(g.every((row) => row.length === 7));
});

test('monthsBetween traverse le changement d’année', () => {
  assert.deepEqual(monthsBetween('2026-11-20', fromKey('2027-02-01')), [[2026, 10], [2026, 11], [2027, 0], [2027, 1]]);
});
