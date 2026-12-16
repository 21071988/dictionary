import { normalizeWord } from '../wordValidation.ts';
import type { DictionaryWord } from './types';

const BATCH_SIZE = 5;

export function pickRandomWords(source: DictionaryWord[], existing: { word: string }[]) {
  const seen = new Set(existing.map(({ word }) => normalizeWord(word)));
  const groups = new Map<string, DictionaryWord[]>();
  for (const entry of source) {
    const topic = entry.topic?.trim();
    const key = normalizeWord(entry.word);
    if (!topic || !key || seen.has(key)) continue;
    seen.add(key);
    const group = groups.get(topic) ?? [];
    group.push(entry);
    groups.set(topic, group);
  }

  const eligible = [...groups.entries()].filter(([, group]) => group.length >= BATCH_SIZE);
  if (!eligible.length) return null;
  const [topic, pool] = eligible[Math.floor(Math.random() * eligible.length)];
  const cards = Array.from({ length: BATCH_SIZE }, () => {
    const [entry] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    return { word: entry.word, translation: entry.translation, transcription: entry.transcription ?? '' };
  });
  return { topic, cards };
}
