import type { Meta, StoryObj } from '@storybook/react';
import { Iconify } from 'src/stories/components/Iconify';

const meta = {
  title: 'Display/Iconify',
  component: Iconify,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Iconify>;

export default meta;
type Story = StoryObj<typeof Iconify>;

export const DefaultIconify: Story = {
  render: () => <Iconify icon={'ic:outline-groups'} sx={{ width: '24px', height: '24px' }} />,
};
