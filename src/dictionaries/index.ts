import { useEffect, useState } from 'react';
import type { LearningLanguage } from '../types';
import type { DictionarySource } from './types';
import { daBasics } from './sources/da';
import { enBasics } from './sources/en';
import { esBasics } from './sources/es';
import { itBasics } from './sources/it';

export type { DictionarySource, DictionaryWord } from './types';

const sources = { da: [daBasics], en: [enBasics], es: [esBasics], it: [itBasics] };

export function useDictionaries(language: LearningLanguage): DictionarySource[] {
  const [french, setFrench] = useState<DictionarySource[]>([]);
  useEffect(() => {
    if (language === 'fr') {
      import('./sources/fr')
        .then(({ frBasics }) => setFrench([frBasics]))
        .catch(() => setFrench([]));
    }
  }, [language]);
  return language === 'fr' ? french : sources[language];
}
