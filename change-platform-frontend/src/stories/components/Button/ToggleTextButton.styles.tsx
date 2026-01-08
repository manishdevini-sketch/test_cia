import { Theme } from '@mui/material/styles';

export const activeButtonStyle = (theme: Theme) => ({
  color: 'white',
  backgroundColor: theme.palette.grey[1000],
  border: `1px solid ${theme.palette.cmp.darkGrey}`,
  ':hover': {
    background: theme.palette.grey[1000],
    border: `1px solid ${theme.palette.cmp.darkGrey}`,
  },
});

export const inactiveButtonStyle = (theme: Theme) => ({
  color: theme.palette.cmp.darkGrey,
  backgroundColor: theme.palette.cmp.surfaceSurfaceHighest,
  border: `1px solid ${theme.palette.cmp.surfaceSurfaceHighest}`,
  ':hover': {
    background: theme.palette.cmp.surfaceSurfaceHighest,
    border: `1px solid ${theme.palette.cmp.surfaceSurfaceHighest}`,
  },
});
