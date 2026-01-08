// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { Recommendations } from '@/stories/components/Recommendations/Recommendations';

// mock data
import { MOCK_DATA_RECOMMENDATIONS } from 'src/_cmp_mock';

const meta: Meta = {
  title: 'Display/Recommendations',
  component: Recommendations,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Recommendations>;

export default meta;
type Story = StoryObj<typeof Recommendations>;

export const Default: Story = {
  args: {
    recommendations: MOCK_DATA_RECOMMENDATIONS,
    visible: true,
  },
};
