import { Meta, StoryObj } from '@storybook/react';

// components
import { CIDMetricsStakeholderGroupRow } from '@/app/(global)/insights-dashboard/metrics/CIDMetricsStakeholderGroupRow';

// redux
import { store } from 'src/redux/store';
import { Provider } from 'react-redux';

// mock
import { metricsPanelStakeholderGroups } from 'src/_cmp_mock/_metrics_panel/_stakeholder_groups';

const meta = {
  title: 'Display/CIDMetricsStakeholderGroupRow',
  component: CIDMetricsStakeholderGroupRow,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CIDMetricsStakeholderGroupRow>;

export default meta;

type Story = StoryObj<typeof CIDMetricsStakeholderGroupRow>;

export const Default: Story = {
  args: {
    stakeholderGroup: metricsPanelStakeholderGroups[0],
  },
  render: (args) => (
    <Provider store={store}>
      <CIDMetricsStakeholderGroupRow {...args} />
    </Provider>
  ),
};
