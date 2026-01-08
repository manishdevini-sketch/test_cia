'use client';

// mui
import { Chip, styled } from '@mui/material';

export const CustomChip = styled(Chip)(({ theme }) => ({
  backgroundColor: theme.newPalette.surface[96],
  paddingX: theme.spacing(0.25),
  paddingY: theme.spacing(1.25),
  gap: theme.spacing(0.75),
  textWrap: 'wrap',
  ...theme.newTypography.label.medium.s,
  '&:focus-visible': {
    outline: `2px solid ${theme.newPalette.action.focus}`,
  },
  '& .MuiChip-label': {
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1),
    textWrap: 'wrap',
    wordBreak: 'break-word',
  },
}));
