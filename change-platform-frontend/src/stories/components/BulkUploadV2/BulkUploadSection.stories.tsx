import type { Meta, StoryObj } from '@storybook/react';

// redux
import { store } from 'src/redux/store';
import { Provider } from 'react-redux';

// mui
import { Box } from '@mui/material';

// components
import { BulkUploadSection, DropzoneStates } from 'src/stories/components/BulkUploadV2';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

const meta: Meta = {
  title: 'BulkUploadV2/BulkUploadSection',
  component: BulkUploadSection,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <AuthProvider>
        <Story />
      </AuthProvider>
    ),
  ],
} satisfies Meta<typeof BulkUploadSection>;

export default meta;
type Story = StoryObj<typeof BulkUploadSection>;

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

const uploadCallbackMock = (data: unknown[]) => {
  console.log('Uploading data:', data);
};

const StoryRender = (args) => (
  <Provider store={store}>
    <Box sx={{ width: '1310px' }}>
      <BulkUploadSection {...args} />
    </Box>
  </Provider>
);

export const DefaultBulkUpload: Story = {
  args: {
    loading: false,
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    state: DropzoneStates.DEFAULT,
  },
  render: StoryRender,
};

export const ActiveBulkUpload: Story = {
  args: {
    loading: false,
    state: DropzoneStates.ACCEPTED,
    file: mockFile,
  },
  render: StoryRender,
};

export const UploadingBulkUpload: Story = {
  args: {
    loading: true,
    state: DropzoneStates.UPLOADING,
    file: mockFile,
  },
  render: StoryRender,
};

export const FailedBulkUpload: Story = {
  args: {
    loading: false,
    state: DropzoneStates.FAILED,
    file: mockFile,
  },
  render: StoryRender,
};

export const FailedBulkUploadSize: Story = {
  args: {
    loading: false,
    state: DropzoneStates.FAILED_SIZE,
    file: mockFile,
  },
  render: StoryRender,
};

export const SuccessBulkUpload: Story = {
  args: {
    loading: false,
    state: DropzoneStates.SUCCESSFUL,
    file: mockFile,
    bulkUploadTopic: 'Change Impacts',
  },
  render: StoryRender,
};
