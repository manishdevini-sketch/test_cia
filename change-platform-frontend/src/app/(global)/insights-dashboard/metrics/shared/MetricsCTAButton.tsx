'use client';

// react
import { ReactNode } from 'react';

// mui
import { Box, useTheme } from '@mui/material';

// component
import { OutlinedButton } from 'src/stories/components/Button';

interface IMetricsCTAButtonProps {
  onClick: () => void;
  label: string;
  icon: ReactNode;
  marginTop?: string;
}

export const MetricsCTAButton = ({ onClick, label, icon, marginTop }: IMetricsCTAButtonProps) => {
  const theme = useTheme();

  return (
    <Box
      component="div"
      sx={{
        display: 'flex',
        width: '100%',
        justifyContent: 'center',
        marginTop: marginTop || theme.spacing(4),
      }}
    >
      <OutlinedButton
        sx={{
          width: 213,
          height: 34,
          padding: '7px 12px',
          ...theme.newTypography.label.medium.m,
          color: theme.newPalette.grey[20],
          border: `1px solid ${theme.newPalette.grey[60]}`,
          textTransform: 'none',
        }}
        onClick={onClick}
      >
        {label}
        {icon}
      </OutlinedButton>
    </Box>
  );
};
