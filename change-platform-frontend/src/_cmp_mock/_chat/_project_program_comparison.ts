import { mockProgramRiskProfiles } from 'src/_cmp_mock/_chat/_program_risk';

export const mockChatExample = {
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
            periodStartDate: '2024-02-01',
            periodEndDate: '2024-02-29',
            averageChangeIntensity: 1608,
            forecast: false,
            percentageChangeFromPrevious: -27.0,
          },
          {
            periodStartDate: '2024-03-01',
            periodEndDate: '2024-03-31',
            averageChangeIntensity: 2650,
            forecast: false,
            percentageChangeFromPrevious: 65.0,
          },
          {
            periodStartDate: '2024-04-01',
            periodEndDate: '2024-04-30',
            averageChangeIntensity: 3100,
            forecast: false,
            percentageChangeFromPrevious: 0,
          },
          {
            periodStartDate: '2024-05-01',
            periodEndDate: '2024-05-31',
            averageChangeIntensity: 3150,
            forecast: false,
            percentageChangeFromPrevious: 2.0,
          },
          {
            periodStartDate: '2024-06-01',
            periodEndDate: '2024-06-30',
            averageChangeIntensity: 3910,
            forecast: false,
            percentageChangeFromPrevious: 24.0,
          },
          {
            periodStartDate: '2024-07-01',
            periodEndDate: '2024-07-31',
            averageChangeIntensity: 4640,
            forecast: false,
            percentageChangeFromPrevious: 19.0,
          },
          {
            periodStartDate: '2024-08-01',
            periodEndDate: '2024-08-31',
            averageChangeIntensity: 3250,
            forecast: true,
            percentageChangeFromPrevious: -30.0,
          },
          {
            periodStartDate: '2024-09-01',
            periodEndDate: '2024-09-30',
            averageChangeIntensity: 3270,
            forecast: true,
            percentageChangeFromPrevious: 1.0,
          },
          {
            periodStartDate: '2024-10-01',
            periodEndDate: '2024-10-31',
            averageChangeIntensity: 2860,
            forecast: true,
            percentageChangeFromPrevious: -13.0,
          },
          {
            periodStartDate: '2024-11-01',
            periodEndDate: '2024-11-30',
            averageChangeIntensity: 2770,
            forecast: true,
            percentageChangeFromPrevious: -3.0,
          },
          {
            periodStartDate: '2024-12-01',
            periodEndDate: '2024-12-31',
            averageChangeIntensity: 2290,
            forecast: true,
            percentageChangeFromPrevious: -17.0,
          },
          {
            periodStartDate: '2025-01-01',
            periodEndDate: '2025-01-31',
            averageChangeIntensity: 2210,
            forecast: true,
            percentageChangeFromPrevious: -3.0,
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
          percentageChangeFromPrevious: 19.0,
        },
        comparison: mockProgramRiskProfiles,
      },
    },
    actions: [],
    recommendations: [
      {
        title: 'Address leadership alignment ',
        text: 'Enhance leadership alignment on change vision and progress across various projects. Take time to review feedback and engage with the most influential stakeholder groups.',
      },
      {
        title: 'Plan based on change intensity',
        text: 'Use Reinvention Navigator insights to analyze stakeholder groups and projects having the highest intensity of changes across the enterprise to plan interventions accordingly.',
      },
      {
        title: 'Focus on high-impact groups',
        text: 'Focus interventions on priority stakeholder groups. Streamline cross-project interventions for groups impacted by multiple projects. Review effectiveness to enhance successful channels.',
      },
    ],
    insights: [],
    strategies: [],
  },
};
