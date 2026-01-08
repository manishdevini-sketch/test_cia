'use client';

// react
import type { Meta, StoryObj } from '@storybook/react';

// component
import { NoDataMessage } from 'src/stories/components/NoDataMessage';
import { SnackbarProvider } from 'notistack';

const meta = {
  title: 'Display/NoDataMessage',
  component: NoDataMessage,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <SnackbarProvider>
        <Story />
      </SnackbarProvider>
    ),
  ],
} satisfies Meta<typeof NoDataMessage>;

export default meta;
type Story = StoryObj<typeof NoDataMessage>;

export const Default: Story = {
  args: {
    content: 'communications',
    isViewerOnly: false,
  },
};
export const WithContactSupportButton: Story = {
  args: {
    isLoadingError: true,
  },
};
export const CreateMode: Story = {
  args: {
    content: 'projects',
    isCreateMode: true,
    isErrorLoadingMode: false,
  },
};

export const TableErrorState: Story = {
  args: {
    content: 'communications',
    isTableLoading: true,
    sx: {
      width: 1310,
      height: 663,
    },
  },
};
