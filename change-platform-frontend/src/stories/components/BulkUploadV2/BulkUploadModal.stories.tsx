// types
import type { Meta, StoryObj } from '@storybook/react';
import { RiskLevel, Status } from 'src/constants/projects';

// components
import { BulkUploadModal, IBulkUploadModal } from 'src/stories/components/BulkUploadV2';
import { SnackbarProvider } from 'notistack';

// contexts
import { BulkUploadModalProvider } from 'src/contexts/BulkUploadModalContext';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

const meta: Meta = {
  title: 'BulkUploadV2/BulkUploadModal',
  component: BulkUploadModal,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    (Story) => (
      <Provider store={store}>
        <BulkUploadModalProvider>
          <SnackbarProvider>
            <Story />
          </SnackbarProvider>
        </BulkUploadModalProvider>
      </Provider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<IBulkUploadModal>;

const readAndValidateMock = async () =>
  Promise.resolve({
    validationError: [],
    jsonArray: [],
  });

// TODO: Fix the ESLint error below due to the use of 'any'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const uploadCallbackMock = (data: any[]) => {
  console.log('Uploading data:', data);
};

const handleBulkUploadOpen = (isOpen: boolean) => {
  console.log('Bulk Upload is:', isOpen);
};

export const DefaultBulkUploadModal: Story = {
  args: {
    open: false,
    onClose: () => handleBulkUploadOpen(false),
    programs: [
      {
        id: '4B10CED5-E7C8-44AE-9BCD-1206CB44A007',
        title: 'TestProgram1234',
        description: 'test',
        modifiedOn: '2023-12-07',
        riskLevel: RiskLevel.Low,
        percentCompleted: 0,
        status: Status.InProgress,
        ciCount: 1,
        sgCount: 2,
        commsCount: 3,
      },
      {
        id: '7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16',
        title: 'Accenture23-24FYfg',
        description: 'testing101Demo',
        modifiedOn: '2023-11-09',
        riskLevel: RiskLevel.Medium,
        percentCompleted: 0,
        status: Status.InProgress,
        ciCount: 3,
        sgCount: 2,
        commsCount: 1,
      },
      {
        id: 'B73E39FC-D585-41B2-9636-F073CE0145D2',
        title: 'TestProgram123',
        description: 'test',
        modifiedOn: '2023-11-23',
        riskLevel: RiskLevel.Low,
        percentCompleted: 0,
        status: Status.InProgress,
        ciCount: 1,
        sgCount: 3,
        commsCount: 2,
      },
    ],
    projects: [
      {
        id: '66EE7EE7-097B-4DC7-931B-3E4CF37842F4',
        title: 'k',
        description: 'b',
        modifiedOn: '2024-03-01',
        riskLevel: RiskLevel.Low,
        percentCompleted: 7,
        status: Status.Complete,
      },
      {
        id: '629B364B-CB30-4382-807C-4E0C0A6DA68A',
        title: 'test123',
        description: 'for testing only',
        modifiedOn: '2024-03-01',
        riskLevel: RiskLevel.High,
        percentCompleted: 0,
        status: Status.Complete,
      },
      {
        id: 'ACAAA096-9E97-48A6-A94B-7C5EE9814B08',
        title: 'test12345',
        description: 'for testing only',
        modifiedOn: '2024-03-01',
        riskLevel: RiskLevel.High,
        percentCompleted: 0,
        status: Status.Draft,
      },
      {
        id: '5DB2A401-C132-4E73-B9C8-8ED05D34D8C3',
        title: 'Accenture_2022_23',
        description: '2022_23 project',
        modifiedOn: '2024-03-01',
        riskLevel: RiskLevel.High,
        percentCompleted: 0,
        status: Status.Complete,
      },
      {
        id: 'A6BD1EBC-B6B9-4FEF-9038-FD13212032FD',
        title: 'test project 3 1 9 49',
        description: 'test from web',
        modifiedOn: '2024-03-01',
        riskLevel: RiskLevel.Low,
        percentCompleted: 3,
        status: Status.Complete,
      },
      {
        id: 'F997D365-8FD7-42D6-AFCB-277C6744F0B8',
        title: 'Project Draft 12.',
        description: 'test',
        modifiedOn: '2024-02-29',
        riskLevel: RiskLevel.High,
        percentCompleted: 100,
        status: Status.Complete,
      },
    ],
    readAndValidate: readAndValidateMock,
    uploadCallback: uploadCallbackMock,
    companyName: 'XYZ Company',
  },
  render: (args) => <BulkUploadModal {...args} />,
};
