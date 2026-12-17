import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeById } from '../js/core/backup.js';

test('mergeById : le plus récent gagne, rien n’est supprimé', () => {
  const local = [{ id: 'a', v: 1, updatedAt: 10 }, { id: 'b', v: 1, updatedAt: 50 }];
  const incoming = [{ id: 'a', v: 2, updatedAt: 20 }, { id: 'b', v: 2, updatedAt: 40 }, { id: 'c', v: 1, createdAt: 5 }];
  const out = Object.fromEntries(mergeById(local, incoming).map((x) => [x.id, x.v]));
  assert.deepEqual(out, { a: 2, b: 1, c: 1 });
});
