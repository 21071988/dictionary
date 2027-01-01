import { useState } from 'react';
import { Box, Button, Snackbar, Alert, Typography, Paper } from '@mui/material';
import type { WordCard, WordCardInput } from '../types';
import { useProfile } from '../profile/ProfileContext';
import { useDictionaries, type DictionaryWord } from '../dictionaries';
import { WordForm } from './WordForm';
import { useStrings } from '../i18n/I18nContext';

interface AddCardViewProps {
  words: WordCard[];
  onAddRandom: (source: DictionaryWord[]) => Promise<{ topic: string; count: number } | null>;
  onAdd: (input: WordCardInput) => void;
}

export function AddCardView({ words, onAdd, onAddRandom }: AddCardViewProps) {
  const strings = useStrings();
  const { profile } = useProfile();
  const [dictionary] = useDictionaries(profile.learningLanguage);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState<{
    severity: 'success' | 'info' | 'error';
    message: string;
  } | null>(null);

  const handleRandom = async () => {
    setAdding(true);
    try {
      const result = await onAddRandom(dictionary.words);
      setFeedback(result
        ? { severity: 'success', message: `${strings.dictionary.addedLabel} ${result.count} · ${result.topic}` }
        : { severity: 'info', message: strings.addCard.noRandomWords });
    } catch {
      setFeedback({ severity: 'error', message: strings.auth.genericError });
    } finally {
      setAdding(false);
    }
  };

  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto',
      p: 2, maxWidth: 480, mx: 'auto',
      '& .MuiButton-root': { textTransform: 'none' },
    }}>
      <Typography variant="h6" gutterBottom>
        {strings.addCard.title}
      </Typography>
      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <WordForm
          existingWords={words}
          submitLabel={strings.addCard.submit}
          autoFocusWord
          onSubmit={(input) => {
            onAdd(input);
            setFeedback({ severity: 'success', message: strings.addCard.added });
          }}
        />
      </Paper>

      {dictionary?.words.some((entry) => entry.topic) && (
        <Box sx={{ mt: 'auto', pt: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            size="large"
            loading={adding}
            onClick={handleRandom}
          >
            {strings.addCard.random}
          </Button>
        </Box>
      )}

      <Snackbar
        open={!!feedback}
        autoHideDuration={2000}
        onClose={() => setFeedback(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 72, md: 24 } }}
      >
        <Alert severity={feedback?.severity} variant="filled" onClose={() => setFeedback(null)}>
          {feedback?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
