import { chartData, chartColors, defaultSx } from './CISummarySection.data';

describe('Chart Constants', () => {
  it('should have correct chartData', () => {
    expect(chartData).toEqual([
      {
        label: 'People',
        count: 105,
        averageScore: 2.25,
        impactLevel: 'Medium',
        percentage: 91.3,
      },
      {
        label: 'Process',
        count: 99,
        averageScore: 2.34,
        impactLevel: 'Medium',
        percentage: 86.09,
      },
      {
        label: 'Technology',
        count: 107,
        averageScore: 2.38,
        impactLevel: 'Medium',
        percentage: 93.04,
      },
    ]);
  });

  it('should have correct chartColors', () => {
    expect(chartColors).toEqual(['#5FBBD8', '#7857E0', '#BDADF0']);
  });

  it('should have correct defaultSx style', () => {
    expect(defaultSx).toEqual([
      {
        backgroundColor: '#F5F5F5',
        flexGrow: 1,
        borderRadius: '32px',
        boxShadow: 0,
      },
    ]);
  });
});
