import { useLayoutEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import { useStrings } from '../i18n/I18nContext';
import { loadCardFlipCount, saveCardFlipCount } from '../storage';

const FLIP_HINT_LIMIT = 3;

function CardText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const fit = () => {
      const available = element.clientWidth - 2;
      if (available <= 0) return;

      // Measure the longest unbreakable segment using the browser's actual font and layout.
      element.style.fontSize = '';
      element.style.overflowWrap = 'normal';
      element.style.width = 'min-content';
      let size = parseFloat(getComputedStyle(element).fontSize);
      let required = element.offsetWidth;
      while (required > available && size > 18) {
        size = Math.max(18, Math.floor(size * available / required));
        element.style.fontSize = `${size}px`;
        required = element.offsetWidth;
      }
      element.style.width = '';
      element.style.overflowWrap = '';
    };

    const observer = new ResizeObserver(fit);
    observer.observe(element);
    fit();
    document.fonts.addEventListener('loadingdone', fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', fit);
    };
  }, [text]);

  return (
    <Typography ref={ref} variant="h4" fontWeight={700} sx={{ width: '100%', overflowWrap: 'anywhere' }}>
      {text}
    </Typography>
  );
}

interface FlashcardProps {
  frontText: string;
  backText: string;
  frontTranscription?: string;
  backTranscription?: string;
  flipped: boolean;
  onFlip: () => void;
}

export function Flashcard({
  frontText,
  backText,
  frontTranscription,
  backTranscription,
  flipped,
  onFlip,
}: FlashcardProps) {
  const strings = useStrings();
  const [flipCount, setFlipCount] = useState(loadCardFlipCount);

  const handleClick = () => {
    if (flipCount < FLIP_HINT_LIMIT) {
      const next = flipCount + 1;
      setFlipCount(next);
      saveCardFlipCount(next);
    }
    onFlip();
  };

  return (
    <Box
      onClick={handleClick}
      sx={{
        width: '100%',
        minWidth: 0,
        maxWidth: 380,
        height: 280,
        mx: 'auto',
        perspective: 1200,
        cursor: 'pointer',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transition: 'transform 0.5s',
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            borderRadius: 3,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            boxShadow: 3,
            textAlign: 'center',
          }}
        >
          <CardText text={frontText} />
          {frontTranscription && (
            <Typography variant="subtitle1" sx={{ opacity: 0.85, mt: 1, maxWidth: '100%', overflowWrap: 'anywhere' }}>
              [{frontTranscription}]
            </Typography>
          )}
          {flipCount < FLIP_HINT_LIMIT && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 3, opacity: 0.75 }}>
              <TouchAppIcon fontSize="small" />
              <Typography variant="caption">{strings.flashcard.hint}</Typography>
            </Box>
          )}
        </Box>

        {/* Back */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            borderRadius: 3,
            bgcolor: 'secondary.main',
            color: 'secondary.contrastText',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            boxShadow: 3,
            transform: 'rotateY(180deg)',
            textAlign: 'center',
          }}
        >
          <CardText text={backText} />
          {backTranscription && (
            <Typography variant="subtitle1" sx={{ opacity: 0.85, mt: 1, maxWidth: '100%', overflowWrap: 'anywhere' }}>
              [{backTranscription}]
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
