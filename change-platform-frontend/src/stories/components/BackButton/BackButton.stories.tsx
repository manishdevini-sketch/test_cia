import type { Meta, StoryObj } from '@storybook/react';

// components
import BackButton from 'src/stories/components/BackButton/BackButton';

const meta = {
  title: 'Buttons/BackButton',
  component: BackButton,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof BackButton>;

export default meta;
type Story = StoryObj<typeof BackButton>;

export const DefaultBackButton: Story = {
  render: () => <BackButton />,
};

export const CustomTitle: Story = {
  args: { title: 'Previous' },
  render: (args) => <BackButton {...args} />,
};
