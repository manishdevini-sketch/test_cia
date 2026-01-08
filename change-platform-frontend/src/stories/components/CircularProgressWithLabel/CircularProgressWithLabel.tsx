import React from 'react';

// mui
import {
  SxProps,
  useTheme,
  Box,
  Typography,
  CircularProgress,
  CircularProgressProps,
} from '@mui/material';
import newPalette from 'src/theme/newPalette';

export default function CircularProgressWithLabel(
  props: CircularProgressProps & {
    value: number;
    backgroundcolor?: string;
    foregroundcolor?: string;
    sxlabel?: SxProps;
  }
) {
  const { value, foregroundcolor, backgroundcolor, sxlabel } = props;
  const theme = useTheme();
  const progressColor = () => {
    if (value < 25) return theme.newPalette.alert;
    if (value < 50) return theme.newPalette.warning.yellow;
    if (value < 75) return theme.newPalette.blue;
    return theme.newPalette.success;
  };
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      {/* Background */}
      <CircularProgress
        variant="determinate"
        sx={{
          // TODO: update to commented code when newPalette is changed to palette
          // color: backgroundcolor ?? theme.newPalette.neutrals[theme.newPalette.mode === 'light' ? 90 : 10],
          color: backgroundcolor ?? theme.newPalette.neutrals[90],
        }}
        size={40}
        thickness={4}
        {...props}
        value={100}
      />
      {/* Foreground */}
      <CircularProgress
        variant="determinate"
        sx={{
          color: foregroundcolor ?? progressColor()[50],
          animationDuration: '550ms',
          position: 'absolute',
          left: 0,
        }}
        size={40}
        thickness={4}
        {...props}
      />
      {/* Label */}
      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          component="div"
          color="text.secondary"
          sx={{ ...theme.newTypography.caption.medium, ...sxlabel }}
        >{`${Math.round(value)}%`}</Typography>
      </Box>
    </Box>
  );
}
