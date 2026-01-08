import { Provider } from 'react-redux';

// mui
import { Box, useTheme } from '@mui/material';

// types
import type { Meta, StoryObj } from '@storybook/react';

import {
  BulkUploadModalContent,
  IBulkUploadModalContent,
  DropzoneStates,
} from 'src/stories/components/BulkUploadV2';

// auth
import { AuthProvider } from 'src/contexts/MsalContext';

// redux
import { store } from 'src/redux/store';

const meta: Meta = {
  title: 'BulkUploadV2/BulkUploadModalContent',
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

const mockData = {
  topicName: 'Stakeholder',
  lastModifiedData: {
    transactionType: 'Download',
    type: 'application/pdf',
    fileName: 'TestFile1.csv',
    lastModifiedOn: '2022-01-01',
    lastModifiedBy: 'TestFirstname TestLastname',
    lastModifiedByTooltip: 'firstname.lastname@company.com',
    status: 'Success',
    emailId: 'testuser@example.com',
  },
  previousDownloads: [
    {
      type: 'application/pdf',
      transactionType: 'Download',
      fileName: 'TestFile1.csv',
      lastModifiedBy: 'TestUser1',
      lastModifiedOn: '2022-01-01',
      status: 'Success',
      userName: 'TestUser1',
      emailId: 'testuser1@example.com',
    },
    {
      type: 'application/pdf',
      transactionType: 'Download',
      fileName: null,
      lastModifiedBy: 'TestUser2',
      lastModifiedOn: '2022-01-02',
      status: 'Success',
      userName: 'TestUser2',
      emailId: 'testuser2@example.com',
    },
  ],
};

const readAndValidateMock = async () =>
  Promise.resolve({
    validationError: [],
    jsonArray: [],
  });

const uploadCallbackMock = () => {};

const StoryRender = (args) => {
  const theme = useTheme();
  return (
    <Box sx={{ background: theme.newPalette.surface[95], p: 4 }}>
      <BulkUploadModalContent
        {...args}
        sx={{ backgroundColor: theme.newPalette.surface[96] }}
        bulkUploadSx={{
          [theme.breakpoints.up('xl')]: {
            minWidth: '551px',
          },
          [theme.breakpoints.up('lg')]: {
            minWidth: '431px',
          },
          [theme.breakpoints.up('md')]: {
            minWidth: '322px',
          },
        }}
      />
    </Box>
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
    previousDownloads: mockData.previousDownloads,
    lastModifiedData: mockData.lastModifiedData,
  },
  render: (args) => <StoryRender {...args} />,
};
