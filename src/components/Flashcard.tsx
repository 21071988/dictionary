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
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return;

    const fit = () => {
      element.style.fontSize = '';
      const style = getComputedStyle(element);
      const defaultSize = parseFloat(style.fontSize);
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const widestWord = Math.max(1, ...text.split(/\s+/).map((word) =>
        context.measureText(word).width + Math.max(0, word.length - 1) * (parseFloat(style.letterSpacing) || 0),
      ));
      const size = Math.min(defaultSize, defaultSize * element.clientWidth / widestWord);
      element.style.fontSize = `${Math.max(18, size)}px`;
    };

    const observer = new ResizeObserver(fit);
    observer.observe(element);
    fit();
    return () => observer.disconnect();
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
