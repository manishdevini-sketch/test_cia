import type { Meta, StoryObj } from '@storybook/react';
import { Notification, NotificationAlert, SIZES } from '@/stories/components/Notification';

const meta = {
  title: 'Display/Notification',
  component: Notification,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Notification>;

export default meta;
type Story = StoryObj<typeof Notification>;

export const SuccessState: Story = {
  args: {
    title: 'Add the success title notification here',
    description: 'Insert the success description of the notification here',
    state: NotificationAlert.SUCCESS,
    size: SIZES.MEDIUM,
  },
};

export const WarningState: Story = {
  args: {
    title: 'Add the warning title notification here',
    description: 'Insert the warning description of the notification here',
    state: NotificationAlert.WARNING,
    size: SIZES.MEDIUM,
  },
};

export const AlertState: Story = {
  args: {
    title: 'Add the alert title notification here',
    description: 'Insert the alert description of the notification here',
    state: NotificationAlert.ALERT,
    size: SIZES.MEDIUM,
  },
};

export const InfoState: Story = {
  args: {
    title: 'Add the info title notification here',
    description: 'Insert the info description of the notification here',
    state: NotificationAlert.INFO,
    size: SIZES.MEDIUM,
  },
};

export const Info2State: Story = {
  args: {
    title: 'Add the info title notification here',
    description: 'Insert the info description of the notification here',
    state: NotificationAlert.INFO2,
    size: SIZES.MEDIUM,
  },
};

export const LargeNotificationState: Story = {
  args: {
    title: 'Add the large title notification here',
    description: 'Insert the large description of the notification here',
    state: NotificationAlert.SUCCESS,
    size: SIZES.LARGE,
  },
};

export const MediumNotificationState: Story = {
  args: {
    title: 'Add the medium title notification here',
    description: 'Insert the medium description of the notification here',
    state: NotificationAlert.SUCCESS,
    size: SIZES.MEDIUM,
  },
};

export const SmallNotificationState: Story = {
  args: {
    title: 'Add the small title notification here',
    state: NotificationAlert.SUCCESS,
    size: SIZES.SMALL,
  },
};

export const ExtraSmallNotificationState: Story = {
  args: {
    title: 'Add the small title notification here',
    state: NotificationAlert.SUCCESS,
    size: SIZES.XSMALL,
  },
};

export const NotificationWithCloseIcon: Story = {
  args: {
    title: 'Add the notification with close icon title notification here',
    description: 'Insert the small description of the notification here',
    state: NotificationAlert.SUCCESS,
    hasCloseIcon: true,
    size: SIZES.MEDIUM,
  },
};

export const NotificationWithButtonAndCloseIcon: Story = {
  args: {
    title: 'Add the notification with button title notification here',
    description: 'Insert the description of the notification here',
    buttonText: 'Button',
    state: NotificationAlert.SUCCESS,
    hasButton: true,
    hasCloseIcon: true,
    size: SIZES.MEDIUM,
    buttonDisabled: false,
  },
};
