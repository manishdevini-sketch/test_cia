import { Meta, StoryObj } from '@storybook/react';

// components
import { CIDMetricsStakeholderTooltipContent } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsStakeholderTooltipContent';

// redux
import { store } from 'src/redux/store';
import { Provider } from 'react-redux';

// mock
import { metricsPanelStakeholderGroups } from 'src/_cmp_mock/_metrics_panel/_stakeholder_groups';

const meta = {
  title: 'Display/CIDMetricsStakeholderTooltipContent',
  component: CIDMetricsStakeholderTooltipContent,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CIDMetricsStakeholderTooltipContent>;

export default meta;

type Story = StoryObj<typeof CIDMetricsStakeholderTooltipContent>;

export const Default: Story = {
  args: {
    stakeholderGroup: metricsPanelStakeholderGroups[0],
  },
  render: (args) => (
    <Provider store={store}>
      <CIDMetricsStakeholderTooltipContent {...args} />
    </Provider>
  ),
};
