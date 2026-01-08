// storybook
import type { Meta, StoryObj } from '@storybook/react';
import { ClientLabel } from 'src/stories/components/ClientLabelV2/ClientLabel';

// components

const meta = {
  title: 'Components/ClientLabelV2/ClientLabel',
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
