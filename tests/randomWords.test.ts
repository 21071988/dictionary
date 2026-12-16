import assert from 'node:assert/strict';
import test from 'node:test';
import french from '../src/dictionaries/data/french_russian_10000.json' with { type: 'json' };
import { pickRandomWords } from '../src/dictionaries/randomWords.ts';
import { findWordSuggestions } from '../src/dictionaries/suggestions.ts';

test('French suggestions preserve accented spelling and Russian translations', () => {
  assert.deepEqual(findWordSuggestions(french, 'éc', 'fr'), []);
  const matches = findWordSuggestions(french, 'ECO', 'fr');
  assert.ok(matches.some(({ word, translation }) => word === 'école' && translation === 'школа'));
  assert.ok(matches.length <= 8);
});

test('each batch has five new words with their original translations from a single topic', () => {
  const byWord = new Map(french.map(entry => [entry.word, entry]));
  const existing = french.slice(0, 1000);
  const seen = new Set(existing.map(entry => entry.word));
  for (let i = 0; i < 10; i++) {
    const batch = pickRandomWords(french, existing);
    assert.ok(batch);
    assert.equal(batch.cards.length, 5);
    for (const card of batch.cards) {
      const entry = byWord.get(card.word)!;
      assert.equal(entry.topic, batch.topic);
      assert.equal(entry.translation, card.translation);
      assert.ok(!seen.has(card.word));
      seen.add(card.word);
      existing.push(entry);
    }
  }
});

test('skips duplicates and incomplete topics, never combining leftovers', () => {
  const source = ['école', 'ÉCOLE', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map(
    (word, i) => ({ word, topic: i < 6 ? 'first' : 'second', translation: word }),
  );
  const existing = [{ word: ' E\u0301cole ' }];
  assert.equal(pickRandomWords(source, existing)?.topic, 'second');
  assert.equal(pickRandomWords(source, [...existing, { word: 'i' }]), null);
  assert.equal(pickRandomWords(source, [{ word: 'i' }])?.topic, 'first');
});
