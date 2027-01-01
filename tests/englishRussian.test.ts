import assert from 'node:assert/strict';
import test from 'node:test';
import english from '../src/dictionaries/data/english_russian_10000.json' with { type: 'json' };
import { pickRandomWords } from '../src/dictionaries/randomWords.ts';
import { findWordSuggestions } from '../src/dictionaries/suggestions.ts';

test('English suggestions include Russian translations', () => {
  const matches = findWordSuggestions(english, 'APP', 'en');
  assert.ok(matches.some(({ word, translation }) => word === 'apple' && translation === 'яблоко'));
});

test('English practice offers complete batches without repeats', () => {
  const seen = new Set<string>();
  while (seen.size < english.length) {
    const batch = pickRandomWords(english, Array.from(seen, word => ({ word })));
    assert.ok(batch);
    assert.equal(batch.cards.length, 5);
    for (const { word, translation } of batch.cards) {
      assert.equal(seen.has(word), false);
      assert.match(translation, /[а-яё]/i);
      assert.equal(english.find(entry => entry.word === word)?.topic, batch.topic);
      seen.add(word);
    }
  }
});
