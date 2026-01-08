import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '@mui/material';
import TextFieldAction from 'src/stories/components/TextFieldAction/TextFieldAction';

const meta = {
  title: 'Buttons/TextFieldAction',
  component: TextFieldAction,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof TextFieldAction>;

export default meta;
type Story = StoryObj<typeof TextFieldAction>;

export const DefaultTextFieldAction: Story = {
  args: {
    chooseId: 'sampleId',
    editState: false,
    commentState: false,
  },
  render: (args) => (
    <Box sx={{ position: 'fixed' }}>
      <TextFieldAction {...args} />
    </Box>
  ),
};
