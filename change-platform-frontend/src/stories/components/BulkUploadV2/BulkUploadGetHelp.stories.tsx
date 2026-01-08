// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { BulkUploadGetHelp } from '@/stories/components/BulkUploadV2';
import { SnackbarProvider } from 'notistack';

const meta: Meta = {
  title: 'BulkUploadV2/BulkUploadGetHelp',
  component: BulkUploadGetHelp,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    (Story) => (
      <SnackbarProvider>
        <Story />
      </SnackbarProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof BulkUploadGetHelp>;

export const Default: Story = {
  args: {
    sx: { width: '100%' },
  },
};
