import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '@mui/material';
import { CommentTextFieldAction } from 'src/stories/components/CommentTextFieldAction';

const meta = {
  title: 'Buttons/CommentTextFieldAction',
  component: CommentTextFieldAction,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CommentTextFieldAction>;

export default meta;
type Story = StoryObj<typeof CommentTextFieldAction>;

export const DefaultCommentTextFieldAction: Story = {
  args: {
    chooseId: 'sample-id',
    commId: 'comm-01',
    editState: false,
    isMod: false,
    isComment: true,
  },
  render: (args) => (
    <Box sx={{ position: 'fixed' }}>
      <CommentTextFieldAction {...args} />
    </Box>
  ),
};
