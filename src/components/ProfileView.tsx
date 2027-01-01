import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  type SelectChangeEvent,
  Slider,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useProfile } from '../profile/ProfileContext';
import { useStrings, interpolate } from '../i18n/I18nContext';
import { APP_LANGUAGES, LEARNING_LANGUAGES, type AppLanguage, type LearningLanguage } from '../types';

export function ProfileView() {
  const strings = useStrings();
  const { profile, updateProfile, resetProgress } = useProfile();
  const [saved, setSaved] = useState(false);

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const handleLearningLanguageChange = async (e: SelectChangeEvent) => {
    await updateProfile({ learningLanguage: e.target.value as LearningLanguage });
    // Word lists are scoped server-side to the learning language — reload
    // so every other view refetches under the new language.
    window.location.reload();
  };

  const handleAppLanguageChange = async (e: SelectChangeEvent) => {
    await updateProfile({ appLanguage: e.target.value as AppLanguage });
  };

  const handleThresholdChange = (_event: React.SyntheticEvent | Event, value: number | number[]) => {
    updateProfile({ knownThreshold: value as number }).then(() => setSaved(true));
  };

  const handleResetProgress = async () => {
    const count = await resetProgress();
    setResetConfirmOpen(false);
    setResetMessage(interpolate(strings.profile.resetProgressSuccess, { count }));
  };

  return (
    <Box sx={{ p: 2, maxWidth: 560, mx: 'auto', overflowY: 'auto', height: '100%' }}>
      <Typography variant="h6" gutterBottom>
        {strings.profile.title}
      </Typography>

      <Paper variant="outlined" sx={{ p: 2.5, mb: 2 }}>
        <Stack spacing={2}>
          <FormControl fullWidth>
            <InputLabel id="learning-language-label">{strings.profile.learningLanguage}</InputLabel>
            <Select
              labelId="learning-language-label"
              label={strings.profile.learningLanguage}
              value={profile.learningLanguage}
              onChange={handleLearningLanguageChange}
            >
              {LEARNING_LANGUAGES.map((l) => (
                <MenuItem key={l.code} value={l.code}>
                  {l.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="app-language-label">{strings.profile.appLanguage}</InputLabel>
            <Select
              labelId="app-language-label"
              label={strings.profile.appLanguage}
              value={profile.appLanguage}
              onChange={handleAppLanguageChange}
            >
              {APP_LANGUAGES.map((l) => (
                <MenuItem key={l.code} value={l.code}>
                  {l.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2.5, mb: 2 }}>
        <Typography gutterBottom>{strings.profile.knownThreshold}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          {strings.profile.knownThresholdHelp}
        </Typography>
        <Slider
          value={profile.knownThreshold}
          min={1}
          max={10}
          step={1}
          marks
          valueLabelDisplay="auto"
          onChangeCommitted={handleThresholdChange}
        />
      </Paper>

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Typography gutterBottom>{strings.profile.resetProgress}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
          {strings.profile.resetProgressDescription}
        </Typography>
        <Button color="warning" variant="outlined" onClick={() => setResetConfirmOpen(true)}>
          {strings.profile.resetProgress}
        </Button>
      </Paper>

      <Dialog open={resetConfirmOpen} onClose={() => setResetConfirmOpen(false)}>
        <DialogContent>
          <Typography>{strings.profile.resetProgressConfirm}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetConfirmOpen(false)}>{strings.profile.cancel}</Button>
          <Button color="warning" variant="contained" onClick={handleResetProgress}>
            {strings.profile.resetProgress}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!resetMessage}
        autoHideDuration={3000}
        onClose={() => setResetMessage('')}
        message={resetMessage}
      />
      <Snackbar
        open={saved}
        autoHideDuration={1500}
        onClose={() => setSaved(false)}
        message={strings.profile.saved}
      />
    </Box>
  );
}
