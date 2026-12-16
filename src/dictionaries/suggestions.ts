import type { DictionaryWord } from './types';

const MIN_QUERY_LENGTH = 3;
const MAX_SUGGESTIONS = 8;

function searchKey(text: string, french: boolean) {
  const lower = text.toLowerCase();
  return french ? lower.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('œ', 'oe') : lower;
}

export function findWordSuggestions(words: DictionaryWord[], input: string, language = 'da'): DictionaryWord[] {
  const query = searchKey(input.trim(), language === 'fr');
  if (query.length < MIN_QUERY_LENGTH) return [];

  const suggestions: DictionaryWord[] = [];
  for (const entry of words) {
    if (searchKey(entry.word, language === 'fr').startsWith(query)) suggestions.push(entry);
    if (suggestions.length === MAX_SUGGESTIONS) break;
  }
  return suggestions;
}
