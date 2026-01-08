'use client';

// react
import React from 'react';

// mui
import { Grid, Stack, useTheme } from '@mui/material';

// types
import { UIInsightItemProps } from 'src/@types/paretosChat';
import { ProjectInsightsSize } from 'src/stories/components/ProjectInsights/ProjectInsights';

// components
import { ProjectInsights } from 'src/stories/components/ProjectInsights';

export interface InsightItemsProps {
  insights?: UIInsightItemProps[];
  itemsPerRow?: number;
}

export const InsightItems = ({ insights, itemsPerRow = 3 }: InsightItemsProps) => {
  const theme = useTheme();

  if (!insights || insights.length === 0) {
    return null;
  }

  const colorsAndIcons: {
    color: string;
    icon: string;
  }[] = [
    {
      color: 'blue',
      icon: 'ic:outline-people',
    },
    {
      color: 'purple',
      icon: 'mdi:info-circle-outline',
    },
    {
      color: 'green',
      icon: 'material-symbols:trending-up',
    },
  ];

  return (
    <Stack>
      <Grid container spacing={theme.spacing(1.25)}>
        {insights.map((insight, index) => (
          <Grid item xs={12 / itemsPerRow} key={index} padding={0}>
            <ProjectInsights
              hideActionButton
              size={ProjectInsightsSize.SMALL}
              cardData={{
                id: insight.text,
                title: insight.title,
                ctaLabel: insight.text,
                icon: colorsAndIcons[index % colorsAndIcons.length].icon,
                statusDescription: 'Insights',
                color: colorsAndIcons[index % colorsAndIcons.length].color,
              }}
              sx={{
                height: '100%',
              }}
            />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
};

export default InsightItems;
