'use client';

// mui
import { useTheme, LinearProgress, linearProgressClasses, SxProps, styled } from '@mui/material';

interface IColorLinearProgress {
  value: number;
  sx?: SxProps;
}
export default function ColorLinearProgress({ value, sx }: IColorLinearProgress) {
  const theme = useTheme();

  const progressColor = () => {
    if (value < 25) return theme.newPalette.alert;
    if (value < 50) return theme.newPalette.warning.yellow;
    if (value < 75) return theme.newPalette.blue;
    return theme.newPalette.success;
  };

  const BorderLinearProgress = styled(LinearProgress)({
    height: 10,
    borderRadius: 5,
    [`&.${linearProgressClasses.colorPrimary}`]: {
      backgroundColor: progressColor()[90],
    },
    [`& .${linearProgressClasses.bar}`]: {
      borderRadius: 5,
      backgroundColor: progressColor()[50],
    },
  });

  return <BorderLinearProgress variant="determinate" value={value} sx={{ ...sx }} />;
}
