import type { Meta, StoryObj } from '@storybook/react';
import { OptionButtons } from 'src/stories/components/Button/OptionButtons';

const meta = {
  title: 'Buttons/OptionButtons',
  component: OptionButtons,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof OptionButtons>;

export default meta;
type Story = StoryObj<typeof OptionButtons>;

export const DefaultDisabledMultiActionButton: Story = {
  args: {
    labels: [
      'What else can you do?',
      'How do you learn?',
      'Tell me more about the Data Migration project',
    ],
  },
  render: (args) => <OptionButtons {...args} />,
};
