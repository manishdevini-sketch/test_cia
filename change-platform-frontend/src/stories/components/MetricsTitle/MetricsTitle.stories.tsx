import { Meta, StoryObj } from '@storybook/react';

// components
import { MetricsTitle } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsTitle';

const meta = {
  title: 'Display/MetricsTitle',
  component: MetricsTitle,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MetricsTitle>;

export default meta;

type Story = StoryObj<typeof MetricsTitle>;

export const Default: Story = {
  args: {
    cardTitle: 'Title',
    ariaLabel: 'aria-label',
    tooltipContent: <div>Tool content here</div>,
  },
  render: (args) => <MetricsTitle {...args} />,
};
