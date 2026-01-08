import { Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { EmojiPicker } from 'src/stories/components/EmojiPicker';

const meta = {
  title: 'Buttons/EmojiPicker',
  component: EmojiPicker,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof EmojiPicker>;

export default meta;
type Story = StoryObj<typeof EmojiPicker>;

export const DefaultEmojiPicker: Story = {
  args: {
    chooseId: '',
  },
  render: (args) => {
    const [emoji, setEmoji] = useState('');

    const handleSelect = (emoji) => {
      setEmoji(emoji.native);
    };

    return (
      <>
        <EmojiPicker {...args} value={emoji} setValue={setEmoji} onEmojiSelect={handleSelect} />
        <Typography ml={1} mt={1}>
          {emoji}
        </Typography>
      </>
    );
  },
};
