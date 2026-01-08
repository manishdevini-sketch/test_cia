// storybook
import { Meta, StoryObj } from '@storybook/react';

// @mui
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';

// components
import { MetricsCTAButton } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsCTAButton';

const meta = {
  title: 'Display/MetricsCTAButton',
  component: MetricsCTAButton,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MetricsCTAButton>;

export default meta;

type Story = StoryObj<typeof MetricsCTAButton>;

export const Default: Story = {
  args: {
    onClick: () => alert('Clicked'),
    label: 'Ask Corbis',
    icon: <ForumOutlinedIcon sx={{ marginLeft: '6px', width: '16px' }} />,
  },
  render: (args) => <MetricsCTAButton {...args} />,
};
