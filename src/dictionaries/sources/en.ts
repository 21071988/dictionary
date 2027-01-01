import type { DictionarySource } from '../types';
import words from '../data/english_russian_10000.json';

export const enBasics: DictionarySource = {
  id: 'en-basics',
  language: 'en',
  name: 'English — Russian',
  words,
};
