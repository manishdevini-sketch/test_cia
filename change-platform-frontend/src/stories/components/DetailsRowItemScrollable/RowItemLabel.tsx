'use client';

// mui
import { Box, Typography, useTheme } from '@mui/material';

interface Props {
  label: string;
  count: number;
}

const RowItemLabel = ({ label, count }: Props) => {
  const theme = useTheme();

  return (
    <Box
      height={100}
      sx={{
        mt: theme.spacing(4),
        [theme.breakpoints.down('lg')]: { width: 266.66 },
        [theme.breakpoints.up('lg')]: { width: 436.66 },
      }}
    >
      <Typography
        sx={{
          color: theme.newPalette.neutrals[20],
          display: 'inline',
          ...theme.newTypography.label.medium.m,
        }}
      >
        {label}
      </Typography>
      {count > 0 ? (
        <Typography
          sx={{
            color: theme.newPalette.neutrals[20],
            display: 'inline',
            ...theme.newTypography.label.regular.m,
          }}
        >
          {' '}
          {`(${count})*`}
        </Typography>
      ) : null}
    </Box>
  );
};

export default RowItemLabel;
