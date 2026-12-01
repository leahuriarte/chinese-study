import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { isEnglishAnswerAcceptable } from '../src/lib/englishGrading.ts';

test('parenthetical notes are optional in English smart grading', () => {
  assert.equal(isEnglishAnswerAcceptable('to wear', 'to wear (clothes)'), true);
  assert.equal(isEnglishAnswerAcceptable('to wear (clothes)', 'to wear (clothes)'), true);
  assert.equal(isEnglishAnswerAcceptable('to wear', 'to wear (clothes, shoes); to put on'), true);
  assert.equal(isEnglishAnswerAcceptable('to put on', 'to wear (clothes, shoes); to put on'), true);
  assert.equal(isEnglishAnswerAcceptable('to remove', 'to wear (clothes)'), false);
  assert.equal(isEnglishAnswerAcceptable('', 'to wear (clothes)'), false);
  assert.equal(isEnglishAnswerAcceptable('note', '(note)'), true);
  assert.equal(isEnglishAnswerAcceptable('to cook', '(to cook)'), true);
  assert.equal(isEnglishAnswerAcceptable('to run', '(to cook)'), false);
  assert.equal(isEnglishAnswerAcceptable('to wear clothes', 'to wear (clothes)'), true);
});
