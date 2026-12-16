import { useMemo, useState } from 'react';
import {
  Box, Dialog, DialogContent, DialogTitle, IconButton, List, ListItem, Paper, Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useStrings } from '../i18n/I18nContext';
import { useProfile } from '../profile/ProfileContext';
import { groupWordsByDate, sortByDanishWord } from '../trainingCalendar';
import type { WordCard } from '../types';
import { currentMonth, WordCalendar } from './WordCalendar';

export function WordsByDateView({ words }: { words: WordCard[] }) {
  const strings = useStrings();
  const { profile } = useProfile();
  const [month, setMonth] = useState(currentMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const wordsByDate = useMemo(() => groupWordsByDate(words), [words]);
  const dayWords = useMemo(
    () => selectedDate ? sortByDanishWord(wordsByDate.get(selectedDate) ?? []) : [],
    [selectedDate, wordsByDate],
  );
  const close = () => setSelectedDate(null);

  return (
    <Box sx={{ p: 2, maxWidth: 420, mx: 'auto', height: '100%', overflowY: 'auto', boxSizing: 'border-box' }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography sx={{ mb: 1, fontWeight: 600 }}>{strings.training.calendarTitle}</Typography>
        <WordCalendar
          calendarMonth={month}
          wordsByDate={wordsByDate}
          onMonthChange={setMonth}
          onDayClick={setSelectedDate}
        />
      </Paper>
      <Dialog
        open={selectedDate !== null}
        onClose={close}
        maxWidth={false}
        aria-labelledby="day-title"
        slotProps={{
          paper: {
            square: true,
            sx: { mx: '8px', width: 'calc(100% - 16px)', maxWidth: 'none' },
          },
        }}
      >
        <DialogTitle id="day-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {selectedDate && new Date(selectedDate + 'T00:00:00').toLocaleDateString(
            profile.appLanguage, { dateStyle: 'long' },
          )}
          <IconButton aria-label={strings.dictionary.close} onClick={close} edge="end">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ py: 0 }}>
          <List disablePadding>
            {dayWords.map(({ id, word, translation }) => (
              <ListItem key={id} disableGutters>
                <Typography sx={{ overflowWrap: 'anywhere' }}>
                  <strong>{word}</strong> — {translation || strings.dictionary.noTranslation}
                </Typography>
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
