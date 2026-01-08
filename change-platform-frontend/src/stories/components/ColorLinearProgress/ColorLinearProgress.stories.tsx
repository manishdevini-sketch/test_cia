import type { Meta, StoryObj } from '@storybook/react';

// mui
import { Box, Typography } from '@mui/material';

// components
import { ColorLinearProgress } from 'src/stories/components/ColorLinearProgress';

const meta = {
  title: 'Graphs/ColorLinearProgress',
  component: ColorLinearProgress,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ColorLinearProgress>;

export default meta;
type Story = StoryObj<typeof ColorLinearProgress>;

export const Error: Story = {
  args: {
    value: 13,
  },
  render: (args) => (
    <Box>
      <Typography>Error</Typography>
      <ColorLinearProgress {...args} />
    </Box>
  ),
};

export const Warning: Story = {
  args: {
    value: 35,
  },
  render: (args) => (
    <Box>
      <Typography>Warning</Typography>
      <ColorLinearProgress {...args} />
    </Box>
  ),
};

export const Info: Story = {
  args: {
    value: 65,
  },
  render: (args) => (
    <Box>
      <Typography>Info</Typography>
      <ColorLinearProgress {...args} />
    </Box>
  ),
};

export const Success: Story = {
  args: {
    value: 90,
  },
  render: (args) => (
    <Box width="100%">
      <Typography>Success</Typography>
      <ColorLinearProgress {...args} />
    </Box>
  ),
};
