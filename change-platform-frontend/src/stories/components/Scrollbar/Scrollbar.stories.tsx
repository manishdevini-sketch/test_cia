import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Scrollbar from 'src/stories/components/Scrollbar/Scrollbar';
import { Box } from '@mui/material';

const meta = {
  title: 'Display/Scrollbar',
  component: Scrollbar,
  tags: ['autodocs'],
} satisfies Meta<typeof Scrollbar>;

export default meta;
type Story = StoryObj<typeof Scrollbar>;

export const ScrollBar: Story = {
  render: () => (
    <Scrollbar>
      <Box sx={{ maxWidth: 400, maxHeight: 150, overflowY: 'scroll' }}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
        ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
        laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
        voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
        cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
      </Box>
    </Scrollbar>
  ),
};
