import { Box, styled } from '@mui/material';

const HoverableTypography = styled(Box)(({ theme }) => ({
  justifyContent: 'space-between',
  textOverflow: 'ellipsis',
  width: '100%',
  cursor: 'pointer',
  transition: 'background-color 0.3s ease',
  '&:hover': {
    backgroundColor: theme.newPalette.surface[95],
    '& svg': {
      transform: 'translateX(10px)',
    },
  },
  '&:focus-visible': {
    outline: 'none',
    backgroundColor: theme.newPalette.surface[95],
    '& svg': {
      transform: 'translateX(10px)',
    },
  },
}));

export default HoverableTypography;
