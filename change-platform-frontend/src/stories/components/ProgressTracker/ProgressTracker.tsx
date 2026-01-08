'use client';

// react
import React from 'react';

// lodash
import capitalize from 'lodash/capitalize';

// mui
import { Box, Divider, Grid, Stack, Typography, styled, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

interface IProgressTracker {
  confidence: string;
  effort: string;
}

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.label.medium.m,
}));

const ProgressTracker = ({ confidence, effort }: IProgressTracker) => {
  const theme = useTheme();

  return (
    <Grid container spacing={1.5}>
      <Grid item xs={12} xl={5}>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>Confidence</Typography>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
          <StyledTypography>{capitalize(confidence)}</StyledTypography>
          <Iconify
            icon={'material-symbols:warning-outline'}
            sx={{ color: theme.newPalette.warning.yellow[40] }}
          />
        </Stack>
      </Grid>

      <Grid item sx={{ display: { xs: 'none', xl: 'flex' } }}>
        <Divider
          orientation="vertical"
          variant="middle"
          flexItem
          sx={{ background: theme.newPalette.grey[80], height: '100%', marginTop: 0 }}
        />
      </Grid>

      <Grid item xs={12} xl={5}>
        <Typography sx={{ ...theme.newTypography.label.regular.s }}>Effort</Typography>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
          <StyledTypography>{capitalize(effort)}</StyledTypography>
          <Iconify icon={'gg:check-o'} sx={{ color: theme.newPalette.success[40] }} />
        </Stack>
      </Grid>
    </Grid>
  );
};

export default ProgressTracker;
