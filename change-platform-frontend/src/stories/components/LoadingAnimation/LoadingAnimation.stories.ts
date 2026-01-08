import type { Meta, StoryObj } from '@storybook/react';
import LoadingAnimation from 'src/stories/components/LoadingAnimation/LoadingAnimation';

const meta = {
  title: 'Display/LoadingAnimation',
  component: LoadingAnimation,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof LoadingAnimation>;

export default meta;
type Story = StoryObj<typeof LoadingAnimation>;

export const LoadingAnimationDefault: Story = {
  args: {},
};
