import type { DictionarySource } from '../types';
import words from '../data/french_russian_10000.json';

export const frBasics: DictionarySource = {
  id: 'fr-basics',
  language: 'fr',
  name: 'French — Russian',
  words,
};
