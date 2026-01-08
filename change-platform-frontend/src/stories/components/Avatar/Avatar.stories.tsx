import type { Meta, StoryObj } from '@storybook/react';
import Avatar from 'src/stories/components/Avatar/Avatar';
import { userEvent, within } from '@storybook/testing-library';

const meta = {
  title: 'Display/Avatar',
  component: Avatar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof Avatar>;

export const DefaultMyAvatar: Story = {
  render: () => <Avatar src="assets/chat/corbis_avatar.jpg" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const avatarElement = canvas.getByTestId('avatar-test');
    await userEvent.hover(avatarElement);
    await userEvent.click(avatarElement);
  },
};
