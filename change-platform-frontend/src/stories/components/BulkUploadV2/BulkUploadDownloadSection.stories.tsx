// storybook
import { Meta, StoryObj } from '@storybook/react';
// components
import { BulkUploadDownloadSection } from '@/stories/components/BulkUploadV2';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

const meta: Meta = {
  title: 'BulkUploadV2/BulkUploadDownloadSection',
  component: BulkUploadDownloadSection,
  argTypes: {
    programs: {
      control: {
        type: 'object',
      },
    },
    projects: {
      control: {
        type: 'object',
      },
    },
  },
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    (Story) => (
      <Provider store={store}>
        <Story />
      </Provider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof BulkUploadDownloadSection>;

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
    emailId: 'example@email.com',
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
      fileName: 'TestFile2.csv',
      lastModifiedBy: 'TestUser2',
      lastModifiedOn: '2022-01-02',
      status: 'Success',
      userName: 'TestUser2',
      emailId: 'testuser2@example.com',
    },
    {
      type: 'application/pdf',
      transactionType: 'Download',
      fileName: 'TestFile3.csv',
      lastModifiedBy: 'TestUser3 very very long name',
      lastModifiedOn: '2022-01-02',
      status: 'Success',
      userName: 'TestUser3',
      emailId: 'testuser3@example.com',
    },
  ],
};

export const DefaultState: Story = {
  args: { ...mockData, isExportError: false },
};
export const ExportErrorState: Story = {
  args: { ...mockData, isExportError: true },
};
export const DownloadErrorState: Story = {
  args: { ...mockData, isDownloadError: true },
};
