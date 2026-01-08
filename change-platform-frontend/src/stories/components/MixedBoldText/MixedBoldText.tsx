'use client';

// mui
import { Box, SxProps, Typography, useTheme } from '@mui/material';

interface MixedBoldTextProps {
  words: string[];
  wordsInBold?: number[];
  sx?: SxProps;
}

function MixedBoldText({ words, wordsInBold, sx }: MixedBoldTextProps) {
  const theme = useTheme();

  return (
    <Typography sx={{ display: 'inline', ...sx }} key={words.join()}>
      {words.map((word, index) =>
        wordsInBold?.includes(index) ? (
          <Box
            key={`bold-${word}`}
            component="span"
            sx={{
              ...theme.newTypography.label.semibold.m,
              display: 'inline',
              color: theme.newPalette.grey[30],
            }}
          >
            {word}
          </Box>
        ) : (
          <Box
            key={`regular-${word}`}
            component="span"
            sx={{
              ...theme.newTypography.label.regular.m,
              display: 'inline',
              color: theme.palette.grey[30],
            }}
          >
            {word}
          </Box>
        )
      )}
    </Typography>
  );
}

export default MixedBoldText;
