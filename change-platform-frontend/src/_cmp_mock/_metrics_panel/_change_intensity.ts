import { IChangeIntensity } from 'src/@types/metricsPanel/changeIntensity';

export const chartSeries = [
  {
    name: 'Series A',
    data: [2.0, 1.4, 2.5, 8.0, 2.7, 6.5, 2.5],
  },
  {
    name: 'Series B',
    data: [1.0, 2.0, 10.0, 4.5, 4.7, 2.0, 1.0],
  },
];

export const mockChangeIntensity = {
  period: [
    {
      periodStartDate: '2024-04-01',
      periodEndDate: '2024-04-30',
      averageChangeIntensity: 3100,
      forecast: false,
      percentageChangeFromPrevious: null,
    },
    {
      periodStartDate: '2024-05-01',
      periodEndDate: '2024-05-31',
      averageChangeIntensity: 3150,
      forecast: false,
      percentageChangeFromPrevious: 2,
    },
    {
      periodStartDate: '2024-06-01',
      periodEndDate: '2024-06-30',
      averageChangeIntensity: 3910,
      forecast: false,
      percentageChangeFromPrevious: 24,
    },
    {
      periodStartDate: '2024-07-01',
      periodEndDate: '2024-07-31',
      averageChangeIntensity: 4640,
      forecast: true,
      percentageChangeFromPrevious: 18,
    },
    {
      periodStartDate: '2024-08-01',
      periodEndDate: '2024-08-31',
      averageChangeIntensity: 3250,
      forecast: true,
      percentageChangeFromPrevious: -29,
    },
    {
      periodStartDate: '2024-09-01',
      periodEndDate: '2024-09-30',
      averageChangeIntensity: 3270,
      forecast: true,
      percentageChangeFromPrevious: 0.6,
    },
  ],
  mostImpactedStakeholderGroupOverallToDate: { name: '', id: '' },
  mostImpactedStakeholderGroupCurrentMonth: { name: '', id: '' },
  mostImpactedStakeholderGroupNextMonth: { name: '', id: '' },
  peakPeriod: {
    periodStartDate: '2024-07-01',
    periodEndDate: '2024-07-31',
    averageChangeIntensity: 4640,
    forecast: false,
    percentageChangeFromPrevious: 37,
  },
} as IChangeIntensity;

export const mockChangeIntensityChatExample = {
  data: {
    text: 'The highest intensity of changes across the enterprise is expected to occur in July 2024. The Digital Supply Chain project will have the most significant impact on stakeholders, with the Supply Chain stakeholder group experiencing the highest change intensity.',
    content:
      'The highest intensity of changes across the enterprise is expected to occur in July 2024. The Digital Supply Chain project will have the most significant impact on stakeholders, with the Supply Chain stakeholder group experiencing the highest change intensity.',
    recommendation_info_field: 'Consider the following interventions across the enterprise:',
    route: 'DEFAULT',
    visualization: {
      dataset: {
        period: [
          {
            periodStartDate: '2024-04-01',
            periodEndDate: '2024-04-30',
            averageChangeIntensity: 3100,
            forecast: false,
            percentageChangeFromPrevious: null,
          },
          {
            periodStartDate: '2024-05-01',
            periodEndDate: '2024-05-31',
            averageChangeIntensity: 3150,
            forecast: false,
            percentageChangeFromPrevious: 2,
          },
          {
            periodStartDate: '2024-06-01',
            periodEndDate: '2024-06-30',
            averageChangeIntensity: 3910,
            forecast: false,
            percentageChangeFromPrevious: 24,
          },
          {
            periodStartDate: '2024-07-01',
            periodEndDate: '2024-07-31',
            averageChangeIntensity: 4640,
            forecast: true,
            percentageChangeFromPrevious: 18,
          },
          {
            periodStartDate: '2024-08-01',
            periodEndDate: '2024-08-31',
            averageChangeIntensity: 3250,
            forecast: true,
            percentageChangeFromPrevious: -29,
          },
          {
            periodStartDate: '2024-09-01',
            periodEndDate: '2024-09-30',
            averageChangeIntensity: 3270,
            forecast: true,
            percentageChangeFromPrevious: 0.6,
          },
        ],
        mostImpactedStakeholderGroupOverallToDate: 'Supply Chain',
        mostImpactedStakeholderGroupCurrentMonth: '',
        mostImpactedStakeholderGroupNextMonth: '',
        peakPeriod: {
          periodStartDate: '2024-07-01',
          periodEndDate: '2024-07-31',
          averageChangeIntensity: 4640,
          forecast: false,
          percentageChangeFromPrevious: 37,
        },
      },
    },
    actions: [],
    recommendations: [
      {
        title: 'If High (relative) change intensity',
        text: 'During periods of high change intensity for Executive Leadership, consider the following interventions to manage significant impacts and provide essential support:',
      },
      {
        title: 'If Medium (relative) change intensity',
        text: 'When experiencing medium change intensity, the following interventions may help maintain engagement and provide targeted support for [Stakeholder Group Name]:',
      },
      {
        title: 'If Low (relative) change intensity',
        text: 'In times of low change intensity for [Stakeholder Group Name], consider the following interventions to keep them informed and prepared for future changes:',
      },
    ],
    insights: [],
    strategies: [],
  },
};
