// DropzoneState.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';

// components
import { DropzoneState, DropzoneStates } from 'src/stories/components/BulkUpload';

const meta: Meta = {
  title: 'BulkUpload/DropzoneState',
  component: DropzoneState,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof DropzoneState>;

// Create a mock File object for demonstration
const mockFile = new File(['content'], 'ChangeImpact_23-12-2023.csv', {
  type: 'text/csv',
});

export const DefaultState: Story = {
  args: {
    state: DropzoneStates.DEFAULT,
    file: mockFile,
    removeFile: () => console.log('Remove file clicked'),
  },
};

export const AcceptedState: Story = {
  args: {
    state: DropzoneStates.ACCEPTED,
    file: mockFile,
    removeFile: () => console.log('Remove file clicked'),
  },
};

export const UploadingState: Story = {
  args: {
    state: DropzoneStates.UPLOADING,
    file: mockFile,
    removeFile: () => console.log('Remove file clicked'),
  },
};

export const FailedState: Story = {
  args: {
    state: DropzoneStates.FAILED,
    file: mockFile,
    removeFile: () => console.log('Remove file clicked'),
  },
};
export const FailedStateSize: Story = {
  args: {
    state: DropzoneStates.FAILED_SIZE,
    file: mockFile,
    removeFile: () => console.log('Remove file clicked'),
  },
};

export const SuccessfulState: Story = {
  args: {
    state: DropzoneStates.SUCCESSFUL,
    file: mockFile,
    removeFile: () => console.log('Remove file clicked'),
    topic: 'Change Impacts',
  },
};
