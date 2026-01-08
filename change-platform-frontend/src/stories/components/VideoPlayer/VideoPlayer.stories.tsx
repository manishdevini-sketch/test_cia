// @mui
import { Box } from '@mui/material';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// component
import VideoPlayer from 'src/stories/components/VideoPlayer/VideoPlayer';

const meta = {
  title: 'Display/Video',
  component: VideoPlayer,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof VideoPlayer>;

export default meta;
type Story = StoryObj<typeof VideoPlayer>;

export const DefaultVideo: Story = {
  args: {
    url: 'https://bitdash-a.akamaihd.net/content/MI201109210084_1/m3u8s/f08e80da-bf1d-4e3d-8899-f0f6155f6efa.m3u8',
  },
  render: (args) => (
    <Box sx={{ width: '1024px' }}>
      <VideoPlayer {...args} />
    </Box>
  ),
};
