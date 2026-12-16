import { useMemo } from 'react';
import { Box, ButtonBase, IconButton, Stack, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useProfile } from '../profile/ProfileContext';
import { useStrings } from '../i18n/I18nContext';
import { localDateKey, monthCells } from '../trainingCalendar';
import type { WordCard } from '../types';

export function currentMonth() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), 1);
}

interface WordCalendarProps {
  calendarMonth: Date;
  wordsByDate: Map<string, WordCard[]>;
  selectedDates?: Set<string>;
  onMonthChange: (month: Date) => void;
  onDayClick: (dateKey: string) => void;
}

export function WordCalendar({
  calendarMonth, wordsByDate, selectedDates, onMonthChange, onDayClick,
}: WordCalendarProps) {
  const strings = useStrings();
  const { profile } = useProfile();
  const calendarDays = useMemo(() => monthCells(calendarMonth), [calendarMonth]);
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, day) => new Date(2024, 0, day + 1).toLocaleDateString(profile.appLanguage, { weekday: 'narrow' })),
    [profile.appLanguage],
  );

  return (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <IconButton
          size="small"
          aria-label={strings.training.previousMonth}
          onClick={() => {
            onMonthChange(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1));
          }}
        >
          <ChevronLeftIcon />
        </IconButton>
        <Typography sx={{ textTransform: 'capitalize' }}>
          {calendarMonth.toLocaleDateString(profile.appLanguage, { month: 'long', year: 'numeric' })}
        </Typography>
        <IconButton
          size="small"
          aria-label={strings.training.nextMonth}
          onClick={() => {
            onMonthChange(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1));
          }}
        >
          <ChevronRightIcon />
        </IconButton>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center' }}>
        {weekdays.map((weekday, day) => (
          <Typography key={day} variant="caption" color="text.secondary" sx={{ py: 0.5 }}>
            {weekday}
          </Typography>
        ))}
        {calendarDays.map((day, cell) => {
          if (day === null) return <Box key={`empty-${cell}`} sx={{ height: 44 }} />;
          const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
          const dateKey = localDateKey(date.getTime());
          const addedCount = wordsByDate.get(dateKey)?.length ?? 0;
          const selected = selectedDates?.has(dateKey);
          return (
            <Box key={dateKey} sx={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ButtonBase
                disabled={addedCount === 0}
                aria-label={`${date.toLocaleDateString(profile.appLanguage)}: ${addedCount}`}
                aria-pressed={selected}
                onClick={() => onDayClick(dateKey)}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: addedCount ? '1.5px solid' : 'none',
                  borderColor: 'primary.main',
                  bgcolor: selected ? 'primary.main' : 'transparent',
                  color: selected ? 'primary.contrastText' : 'text.primary',
                  overflow: 'visible',
                }}
              >
                {day}
                {addedCount > 0 && (
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{
                      position: 'absolute',
                      top: -4,
                      right: -9,
                      minWidth: 14,
                      px: 0.25,
                      borderRadius: 1,
                      lineHeight: 1,
                      color: 'primary.main',
                      fontSize: '0.65rem',
                    }}
                  >
                    {addedCount}
                  </Typography>
                )}
              </ButtonBase>
            </Box>
          );
        })}
      </Box>
    </>
  );
}
