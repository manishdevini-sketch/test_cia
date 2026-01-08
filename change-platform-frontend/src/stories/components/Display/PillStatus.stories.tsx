// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import PillStatus from '@/stories/components/Display/PillStatus';

// constant
import { StatusEnum } from 'src/constants/commonValues';

const meta = {
  title: 'Display/PillStatus',
  component: PillStatus,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof PillStatus>;

export default meta;
type Story = StoryObj<typeof PillStatus>;

export const Default: Story = {
  args: {
    label: 'Very High | 4.42',
    status: StatusEnum.VeryHigh,
  },
};

export const NoBackgroundColor: Story = {
  args: {
    label: 'Very High | 4.42',
    status: StatusEnum.VeryHigh,
    pillColor: 'transparent',
    textColor: 'black',
  },
};
