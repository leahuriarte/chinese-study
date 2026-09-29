import assert from 'node:assert/strict';
import test from 'node:test';
import { integratedChineseVocab } from '../data/integratedChineseVocab.js';
import { integratedChineseVocabPart2 } from '../data/integratedChineseVocabPart2.js';
import { integratedChineseVocabPart3 } from '../data/integratedChineseVocabPart3.js';
import {
  getIntegratedChineseSeedKey,
  resolveDeletedVocabKeys,
} from './integratedChineseSeed.js';

const allVocabulary = [
  ...integratedChineseVocab,
  ...integratedChineseVocabPart2,
  ...integratedChineseVocabPart3,
];

test('same Hanzi in different lessons has a different seed identity', () => {
  assert.equal(
    getIntegratedChineseSeedKey({ hanzi: '鸡', tags: ['IC2-L12'] }),
    '鸡|IC2-L12',
  );
  assert.equal(
    getIntegratedChineseSeedKey({ hanzi: '鸡', tags: ['IC3-L3'] }),
    '鸡|IC3-L3',
  );
});

test('legacy deletion markers suppress one textbook occurrence only', () => {
  const existing = new Set(['鸡|IC2-L12']);
  const resolved = resolveDeletedVocabKeys(['鸡'], existing, allVocabulary);

  assert.deepEqual(resolved, ['鸡|IC3-L3']);
  assert.ok(!resolved.includes('鸡|IC2-L12'));
});

test('legacy markers from before Volume 3 target the earliest missing occurrence', () => {
  const resolved = resolveDeletedVocabKeys(['鸡'], new Set(), allVocabulary);

  assert.deepEqual(resolved, ['鸡|IC2-L12']);
  assert.ok(!resolved.includes('鸡|IC3-L3'));
});

test('lesson-specific deletion markers are preserved', () => {
  const resolved = resolveDeletedVocabKeys(
    ['鸡|IC3-L3'],
    new Set(),
    allVocabulary,
  );

  assert.deepEqual(resolved, ['鸡|IC3-L3']);
});
