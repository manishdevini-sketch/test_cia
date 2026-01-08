// storybook
import type { Meta, StoryObj } from '@storybook/react';
import { ClientLabel } from 'src/stories/components/ClientLabel/ClientLabel';

// components

const meta = {
  title: 'Components/ClientLabel/ClientLabel',
  component: ClientLabel,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ClientLabel>;

export default meta;
type Story = StoryObj<typeof ClientLabel>;

export const Default: Story = {
  args: {},
};
