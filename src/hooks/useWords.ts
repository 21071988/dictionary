import { useProfile } from '../profile/ProfileContext';
import { useCallback, useEffect, useRef, useState } from 'react';
import { pickRandomWords } from '../dictionaries/randomWords';
import type { DictionaryWord } from '../dictionaries/types';
import { useAuth } from '../auth/AuthContext';
import { planImportMerge, type ImportedCard } from '../importExport';
import type { WordCard, WordCardInput } from '../types';
import { loadWords, mergeFetchedWords, saveWords } from '../wordCache';

interface WordCardDto {
  id: number;
  word: string;
  translation: string;
  transcription: string;
  known_count: number;
  created_at: string;
}

function fromDto(dto: WordCardDto): WordCard {
  return {
    id: dto.id,
    word: dto.word,
    translation: dto.translation,
    transcription: dto.transcription,
    knownCount: dto.known_count,
    createdAt: new Date(dto.created_at).getTime(),
  };
}

function toBody(input: WordCardInput) {
  return {
    word: input.word.trim(),
    translation: input.translation.trim(),
    transcription: input.transcription.trim(),
  };
}

export function useWords() {
  const { user, authFetch } = useAuth();
  const userId = user?.id ?? null;
  // AppContent remounts when the account or confirmed language changes.
  const { confirmedLanguage } = useProfile();
  const [words, setWords] = useState<WordCard[]>(() =>
    userId !== null && confirmedLanguage ? loadWords(userId, confirmedLanguage) : [],
  );
  const [isLoading, setIsLoading] = useState(userId !== null);
  const wordsRef = useRef(words);
  wordsRef.current = words;

  useEffect(() => {
    if (userId !== null && confirmedLanguage) saveWords(userId, confirmedLanguage, words);
  }, [userId, confirmedLanguage, words]);

  useEffect(() => {
    if (userId === null) return;
    let cancelled = false;
    const beforeRequest = wordsRef.current;
    setIsLoading(true);
    authFetch<WordCardDto[]>('/api/words/')
      .then((data) => {
        if (!cancelled) {
          setWords((current) => mergeFetchedWords(current, data.map(fromDto), beforeRequest));
        }
      })
      .catch(() => {
        // Cached words remain available when the background request fails.
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, authFetch]);

  const addWord = useCallback(
    async (input: WordCardInput) => {
      const dto = await authFetch<WordCardDto>('/api/words/', {
        method: 'POST',
        body: JSON.stringify(toBody(input)),
      });
      const card = fromDto(dto);
      setWords((prev) => [...prev, card]);
      return card;
    },
    [authFetch],
  );

  const updateWord = useCallback(
    async (id: number, input: WordCardInput) => {
      const dto = await authFetch<WordCardDto>(`/api/words/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(toBody(input)),
      });
      const card = fromDto(dto);
      setWords((prev) => prev.map((w) => (w.id === id ? card : w)));
    },
    [authFetch],
  );

  const deleteWord = useCallback(
    async (id: number) => {
      await authFetch<void>(`/api/words/${id}/`, { method: 'DELETE' });
      setWords((prev) => prev.filter((w) => w.id !== id));
    },
    [authFetch],
  );

  const incrementKnownCount = useCallback(
    async (id: number) => {
      const current = wordsRef.current.find((w) => w.id === id);
      if (!current) return;
      const dto = await authFetch<WordCardDto>(`/api/words/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ known_count: current.knownCount + 1 }),
      });
      const card = fromDto(dto);
      setWords((prev) => prev.map((w) => (w.id === id ? card : w)));
    },
    [authFetch],
  );

  const importWords = useCallback(
    async (incoming: ImportedCard[]): Promise<{ added: number; updated: number }> => {
      const before = wordsRef.current;
      const { toCreate, toUpdate } = planImportMerge(before, incoming);

      // Optimistic UI: show the imported cards immediately, before the
      // server has responded, then reconcile with real ids once it does.
      const now = Date.now();
      const placeholders: WordCard[] = toCreate.map((card, i) => ({
        id: -(now + i + 1),
        word: card.word,
        translation: card.translation,
        transcription: card.transcription,
        knownCount: 0,
        createdAt: now,
      }));
      setWords((prev) => {
        const byId = new Map(prev.map((w) => [w.id, w]));
        for (const { id, input } of toUpdate) {
          const existing = byId.get(id);
          if (existing) byId.set(id, { ...existing, ...input });
        }
        return [...byId.values(), ...placeholders];
      });

      try {
        const { created, updated } = await authFetch<{ created: WordCardDto[]; updated: WordCardDto[] }>(
          '/api/words/bulk/',
          {
            method: 'POST',
            body: JSON.stringify({
              create: toCreate.map(toBody),
              update: toUpdate.map(({ id, input }) => ({ id, ...toBody(input) })),
            }),
          },
        );

        setWords((prev) => {
          const placeholderIds = new Set(placeholders.map((w) => w.id));
          const byId = new Map(prev.filter((w) => !placeholderIds.has(w.id)).map((w) => [w.id, w]));
          for (const dto of created) byId.set(dto.id, fromDto(dto));
          for (const dto of updated) byId.set(dto.id, fromDto(dto));
          return Array.from(byId.values());
        });

        return { added: created.length, updated: updated.length };
      } catch (err) {
        setWords(before);
        throw err;
      }
    },
    [authFetch],
  );

  const addRandomWords = useCallback(async (source: DictionaryWord[]) => {
    // The local cache may be stale or belong to the previous learning language.
    const current = await authFetch<WordCardDto[]>('/api/words/');
    const batch = pickRandomWords(source, current);
    if (!batch) return null;

    const { created } = await authFetch<{ created: WordCardDto[] }>('/api/words/bulk/', {
      method: 'POST',
      body: JSON.stringify({ create: batch.cards.map(toBody), update: [] }),
    });
    setWords((prev) => [...prev, ...created.map(fromDto)]);
    return { topic: batch.topic, count: created.length };
  }, [authFetch]);

  return { words, isLoading, addRandomWords, addWord, updateWord, deleteWord, importWords, incrementKnownCount };
}
