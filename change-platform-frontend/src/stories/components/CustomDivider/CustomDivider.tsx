'use client';

// @mui
import { Box, useTheme, SxProps, alpha } from '@mui/material';

interface ICustomDividerProps {
  sx?: SxProps;
}
export const CustomDivider = ({ sx }: ICustomDividerProps) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        height: '1px',
        backgroundImage: `linear-gradient(to right, ${theme.newPalette.grey[70]} 50%, ${alpha(
          theme.newPalette.common.black,
          0
        )} 0%)`,
        backgroundPosition: 'right',
        backgroundColor: theme.newPalette.common.white,
        backgroundSize: '16px 20px',
        backgroundRepeat: 'repeat-x',
        margin: theme.spacing(2, 0),
        padding: '1px',
        ...sx,
      }}
    />
  );
};
