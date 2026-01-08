import type { Meta, StoryObj } from '@storybook/react';
import ProgressTracker from 'src/stories/components/ProgressTracker/ProgressTracker';

const meta = {
  title: 'Display/ProgressTracker',
  component: ProgressTracker,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ProgressTracker>;

export default meta;
type Story = StoryObj<typeof ProgressTracker>;

export const ProgressTrackerDefault: Story = {
  args: {
    confidence: 'Low',
    effort: 'High',
  },
};
