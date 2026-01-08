'use client';

// mui
import { useTheme } from '@mui/material';

export const heatMap = () => {
  const theme = useTheme();

  const veryHighColor = theme.newPalette.grape[20];
  const highColor = theme.newPalette.grape[60];
  const mediumColor = theme.newPalette.grape[80];
  const lowColor = theme.newPalette.grape[90];
  const veryLowColor = theme.newPalette.grape[95];
  const noColor = '#CBCACE';

  return {
    colorFilterValues: [
      {
        label: 'Very High',
        id: 'veryHigh',
        tooltip: '4.1 - 5.0',
        code: veryHighColor,
        value: [4.1, 5.0],
      },
      {
        label: 'High',
        id: 'high',
        tooltip: '3.1 - 4.0',
        code: highColor,
        value: [3.1, 4.0],
      },
      {
        label: 'Medium',
        id: 'medium',
        tooltip: '2.1 - 3.0',
        code: mediumColor,
        value: [2.1, 3.0],
      },
      {
        label: 'Low',
        id: 'low',
        tooltip: '1.1 - 2.0',
        code: lowColor,
        value: [1.1, 2.0],
      },
      {
        label: 'Very Low',
        id: 'veryLow',
        tooltip: '0.1 - 1.0',
        code: veryLowColor,
        value: [0.1, 1.0],
      },
      {
        label: 'No Impact',
        id: 'noImpact',
        tooltip: '0.0',
        code: noColor,
        value: [0.0, 0.0],
      },
    ],
    colors: [
      {
        value: 0.5,
        code: veryLowColor,
      },
      {
        value: 1,
        code: veryLowColor,
      },
      {
        value: 1.5,
        code: lowColor,
      },
      {
        value: 2,
        code: lowColor,
      },
      {
        value: 2.5,
        code: mediumColor,
      },
      {
        value: 3,
        code: mediumColor,
      },
      {
        value: 3.5,
        code: highColor,
      },
      {
        value: 4,
        code: highColor,
      },
      {
        value: 4.5,
        code: veryHighColor,
      },
      {
        value: 5,
        code: veryHighColor,
      },
    ],
    tableHead: [
      { label: '', labels: ['People', 'Process'] },
      {
        label: 'Stakeholder groups',
        labels: [
          'Employee experience',
          'Leadership',
          'Culture & Behavior Change',
          'Learning / Skilling',
          'IDE',
          'Op model',
          'Process & Procedures',
          'Org design',
          'Roles & Responsibilities',
          'Ways of working',
          'Governance',
        ],
      },
    ],
    tableRows: [
      { label: 'A & B', values: [2, 3, 3, 3, 3, 4, 4, 5, 5, 5, 5] },
      { label: 'Active Steering Team', values: [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5] },
      { label: 'Cyber Security', values: [2, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5] },
      { label: 'Associates', values: [2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5] },
      { label: 'Automation', values: [1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5] },
      { label: 'Baseline', values: [1, 2, 2, 2, 3, 3, 4, 4, 4, 4, 5] },
      { label: 'Budget', values: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4] },
      { label: 'Business Analysts', values: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4] },
      { label: 'Change Network', values: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4] },
      { label: 'Board of Directors', values: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4] },
    ],
  };
};
