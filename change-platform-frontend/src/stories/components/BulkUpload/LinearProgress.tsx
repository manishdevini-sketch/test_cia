import React from 'react';

// mui
import { LinearProgressProps, linearProgressClasses } from '@mui/material/LinearProgress';
import {
  Typography,
  Box,
  styled,
  LinearProgress as MuiLinearProgress,
  useTheme,
} from '@mui/material';

const StyledLinearProgress = styled(MuiLinearProgress)(({ theme }) => ({
  height: '12px',
  width: '100%',
  borderRadius: theme.spacing(8),
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor: theme.palette.common.white,
  },
  [`& .${linearProgressClasses.bar}`]: {
    backgroundColor: theme.palette.info.main,
  },
}));

export const LinearProgress = (props: LinearProgressProps & { value: number }) => {
  const { value } = props;
  const theme = useTheme();

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          columnGap: 2,
        }}
      >
        <StyledLinearProgress variant="determinate" {...props} />
        <Typography
          variant="body2"
          sx={{
            color: theme.palette.text.primary,
            fontWeight: theme.typography.fontWeightBold,
          }}
        >{`${Math.round(value)}%`}</Typography>
      </Box>
    </Box>
  );
};
