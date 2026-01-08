'use client';

// mui
import { Typography, useTheme } from '@mui/material';

export interface MetricsSubHeaderProps {
  subHeader: string;
  textColor?: string;
}

export function MetricsSubHeader({ subHeader, textColor }: MetricsSubHeaderProps) {
  const theme = useTheme();

  return (
    <Typography
      sx={{
        color: textColor || theme.newPalette.grey[20],
        ...theme.newTypography.label.regular.s,
      }}
    >
      {subHeader}
    </Typography>
  );
}
