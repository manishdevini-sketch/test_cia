import type { Meta, StoryObj } from '@storybook/react';
import Label from '@/stories/components/Text/Label';

const meta = {
  title: 'Display/Label',
  component: Label,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof Label>;

export const SimpleLabel: Story = {
  args: {
    name: 'Project Name',
  },
};

export const RequiredFieldLabel: Story = {
  args: {
    name: 'Project Name',
    isRequired: true,
  },
};
