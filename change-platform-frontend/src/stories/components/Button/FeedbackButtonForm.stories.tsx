import type { Meta, StoryObj } from '@storybook/react';

// components
import { FeedbackButtonForm } from 'src/stories/components/Button';

const meta = {
  title: 'Buttons/FeedbackButton/FeedbackButtonForm',
  component: FeedbackButtonForm,
  tags: ['autodocs'],
} satisfies Meta<typeof FeedbackButtonForm>;

export default meta;
type Story = StoryObj<typeof FeedbackButtonForm>;

export const Default: Story = {
  args: {
    sx: {
      paddingTop: '50px',
    },
    messageIndex: 1,
    handleFeedback: () => {},
  },
};
