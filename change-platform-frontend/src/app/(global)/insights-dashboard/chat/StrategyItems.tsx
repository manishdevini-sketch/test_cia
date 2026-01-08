'use client';

// react
import React from 'react';

// mui
import { Grid, Stack, useTheme } from '@mui/material';

// types
import { UIStrategyItemProps } from 'src/@types/paretosChat';
import { ProjectInsightsSize } from 'src/stories/components/ProjectInsights/ProjectInsights';

// components
import { ProjectInsights } from 'src/stories/components/ProjectInsights';
import { ProgressTracker } from 'src/stories/components/ProgressTracker';

export interface StrategyItemsProps {
  strategies?: UIStrategyItemProps[];
}

export const StrategyItems = ({ strategies }: StrategyItemsProps) => {
  const theme = useTheme();

  if (!strategies || strategies.length === 0) {
    return null;
  }
  // set default of 3 items per row if at least 3 items exist, else two
  const itemsPerRow = strategies.length >= 3 ? 3 : 2;

  return (
    <Stack>
      <Grid container spacing={theme.spacing(1.25)}>
        {strategies.map((strategy, index) => (
          <Grid item xs={6} md={6} lg={12 / (itemsPerRow ?? 3)} key={index} padding={0}>
            <ProjectInsights
              hideActionButton
              size={ProjectInsightsSize.SMALL}
              cardData={{
                id: strategy.text,
                title: strategy.title,
                description: strategy.text,
                icon: 'material-symbols:lan-outline',
                statusDescription: 'Mitigation Strategy',
              }}
              chipSx={{
                backgroundColor: theme.palette.chart.violet[9],
                color: theme.palette.chart.violet[5],
                fontWeight: theme.typography.fontWeightMedium,
                fontSize: theme.spacing(1.25),
                lineHeight: theme.spacing(1.5),
              }}
              sx={{
                height: '100%',
              }}
              iconSx={{ color: theme.palette.chart.violet[7] }}
            >
              <ProgressTracker confidence={strategy.confidence} effort={strategy.effort} />
            </ProjectInsights>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
};

export default StrategyItems;
