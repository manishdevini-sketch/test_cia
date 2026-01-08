import type { Meta, StoryObj } from '@storybook/react';
import { LinearProgress } from 'src/stories/components/BulkUpload';
import { LinearProgressProps } from '@mui/material/LinearProgress';
import { Box } from '@mui/material';

const meta: Meta = {
  title: 'BulkUpload/LinearProgress',
  component: LinearProgress,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<LinearProgressProps & { value: number }>;

export const DefaultLinearProgress: Story = {
  args: { variant: 'determinate', value: 50 },
  render: (args) => (
    <Box sx={{ width: '500px' }}>
      <LinearProgress {...args} />
    </Box>
  ),
};

export const ZeroProgress: Story = {
  args: { variant: 'determinate', value: 0 },
  render: (args) => (
    <Box sx={{ width: '500px' }}>
      <LinearProgress {...args} />
    </Box>
  ),
};

export const FullProgress: Story = {
  args: { variant: 'determinate', value: 100 },
  render: (args) => (
    <Box sx={{ width: '500px' }}>
      <LinearProgress {...args} />
    </Box>
  ),
};
