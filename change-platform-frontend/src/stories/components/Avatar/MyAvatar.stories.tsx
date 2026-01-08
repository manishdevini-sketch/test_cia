import type { Meta, StoryObj } from '@storybook/react';
import MyAvatar from 'src/stories/components/Avatar/MyAvatar';

const meta = {
  title: 'Display/MyAvatar',
  component: MyAvatar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MyAvatar>;

export default meta;
type Story = StoryObj<typeof MyAvatar>;

export const DefaultMyAvatar: Story = {
  render: () => <MyAvatar src="assets/chat/ai_avatar_image.png" />,
};
