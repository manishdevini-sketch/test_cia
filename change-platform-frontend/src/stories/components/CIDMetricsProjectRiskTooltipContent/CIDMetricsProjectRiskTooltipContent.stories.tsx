import { Meta, StoryObj } from '@storybook/react';

// components
import { CIDMetricsProjectRiskTooltipContent } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsProjectRiskTooltipContent';

// redux
import { store } from 'src/redux/store';
import { Provider } from 'react-redux';

// types
import { EntityRisk, AnticipatedPerception } from 'src/@types/metricsPanel/entityRisk';

const { HIGH_RISK, MEDIUM_RISK, LOW_RISK } = EntityRisk;

const meta = {
  title: 'Display/CIDMetricsProjectRiskTooltipContent',
  component: CIDMetricsProjectRiskTooltipContent,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CIDMetricsProjectRiskTooltipContent>;

export default meta;

type Story = StoryObj<typeof CIDMetricsProjectRiskTooltipContent>;

const mockRiskInfo = {
  id: '92DBDB72-FB83-47E4-A61E-DB3E3B194D40',
  name: 'Cloud based infrastructure Total Enterprise Reinvention',
  description: '',
  riskProfileLabel: HIGH_RISK,
  riskProfileScore: 90,
  riskProfileTrend: 1,
  businessImpactRisk: MEDIUM_RISK,
  averageAnticipatedPerception: AnticipatedPerception.POSITIVE,
  mitigatedChangeImpacts: 43,
  totalChangeImpacts: 50,
  unmitigatedChangeImpacts: 57,
};

export const Default: Story = {
  args: {
    riskInfo: mockRiskInfo,
  },
  render: (args) => (
    <Provider store={store}>
      <CIDMetricsProjectRiskTooltipContent {...args} />
    </Provider>
  ),
};
