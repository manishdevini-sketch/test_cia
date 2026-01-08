// storybook
import { Meta, StoryObj } from '@storybook/react';

// component
import { MetricsChatButton } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsChatButton';

const meta = {
  title: 'Buttons/MetricsChatButton',
  component: MetricsChatButton,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MetricsChatButton>;

export default meta;

type Story = StoryObj<typeof MetricsChatButton>;

export const Default: Story = {
  args: {
    text: 'Text',
  },
  render: (args) => <MetricsChatButton {...args} />,
};
