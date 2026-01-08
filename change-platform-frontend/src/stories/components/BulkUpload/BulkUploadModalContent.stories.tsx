// BulkUploadModalContent.stories.tsx
import { Provider } from 'react-redux';

// mui
import { useTheme } from '@mui/material';

// types
import type { Meta, StoryObj } from '@storybook/react';

// components
import {
  BulkUploadModalContent,
  DropzoneStates,
  IBulkUploadModalContent,
} from 'src/stories/components/BulkUpload';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

// redux
import { store } from 'src/redux/store';

const meta: Meta = {
  title: 'BulkUpload/BulkUploadModalContent',
  component: BulkUploadModalContent,
  parameters: {
    layout: 'centered',
    width: '500px',
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    (Story) => (
      <AuthProvider>
        <Provider store={store}>
          <Story />
        </Provider>
      </AuthProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<IBulkUploadModalContent>;

const mockFile = [
  {
    name: 'document1.pdf',
    size: 1024,
    type: 'application/pdf',
    lastModified: Date.now(),
  },
  {
    name: 'image.jpg',
    size: 2048,
    type: 'image/jpeg',
    lastModified: Date.now(),
  },
] as File[];

const readAndValidateMock = async () =>
  Promise.resolve({
    validationError: [],
    jsonArray: [],
  });

const uploadCallbackMock = () => {};

const StoryRender = (args) => {
  const theme = useTheme();
  return (
    <BulkUploadModalContent {...args} sx={{ backgroundColor: theme.newPalette.surface[96] }} />
  );
};

export const Default: Story = {
  args: {
    loading: false,
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    state: DropzoneStates.DEFAULT,
    bulkUploadSx: { width: '800px', minWidth: 0 },
    shouldShowModalContent: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const Active: Story = {
  args: {
    loading: false,
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    state: DropzoneStates.ACCEPTED,
    file: mockFile,
    bulkUploadSx: { width: '800px', minWidth: 0 },
    shouldShowModalContent: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const Uploading: Story = {
  args: {
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    loading: true,
    file: mockFile,
    state: DropzoneStates.UPLOADING,
    bulkUploadSx: { width: '800px', minWidth: 0 },
    shouldShowModalContent: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const Failed: Story = {
  args: {
    loading: false,
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    state: DropzoneStates.FAILED,
    bulkUploadSx: { width: '800px', minWidth: 0 },
    shouldShowModalContent: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const FailedWithSize: Story = {
  args: {
    loading: false,
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    state: DropzoneStates.FAILED_SIZE,
    bulkUploadSx: { width: '800px', minWidth: 0 },
    shouldShowModalContent: true,
  },
  render: (args) => <StoryRender {...args} />,
};

export const Success: Story = {
  args: {
    loading: false,
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    state: DropzoneStates.SUCCESSFUL,
    bulkUploadTopic: 'Change Impacts',
    bulkUploadSx: { width: '800px', minWidth: 0 },
    shouldShowModalContent: true,
  },
  render: (args) => <StoryRender {...args} />,
};
