import type { Meta, StoryObj } from '@storybook/react';

// mui
import { Typography } from '@mui/material';

// components
import { Metadata } from 'src/stories/components/Metadata';

const meta = {
  title: 'Utilities/Metadata',
  component: Metadata,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Metadata>;

export default meta;
type Story = StoryObj<typeof Metadata>;

export const DefaultMetadata: Story = {
  args: {
    title: 'Sample Title',
    meta: 'Sample Meta',
  },
  render: (args) => (
    <Metadata {...args}>
      <Typography>
        Note: This component focuses on meta and title information and doesn't have a significant
        visual representation.
      </Typography>
    </Metadata>
  ),
};
