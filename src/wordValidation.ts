export function normalizeWord(word: string): string {
  return word.trim().normalize('NFC').toLowerCase();
}

export function hasDuplicateWord(words: ReadonlyArray<{ word: string }>, input: string): boolean {
  const normalized = normalizeWord(input);
  return normalized.length > 0 && words.some(({ word }) => normalizeWord(word) === normalized);
}
