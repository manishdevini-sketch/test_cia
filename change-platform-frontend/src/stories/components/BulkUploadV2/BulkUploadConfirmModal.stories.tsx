// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { BulkUploadConfirmModal } from '@/stories/components/BulkUploadV2';

const meta: Meta = {
  title: 'BulkUploadV2/BulkUploadConfirmModal',
  component: BulkUploadConfirmModal,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof BulkUploadConfirmModal>;

export const Default: Story = {
  args: {
    open: true,
    okTitleButton: 'Exit',
    cancelTitleButton: 'Go Back',
    title: 'Are you sure you want to exit without downloading the file?',
    body: `We noticed you haven't downloaded the updated file with error descriptions. If you close the window or dismiss the message, you will need to upload the file again.`,
  },
};
