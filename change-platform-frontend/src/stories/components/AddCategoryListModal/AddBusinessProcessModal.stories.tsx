import { Meta, StoryObj } from '@storybook/react';

// components
import AddBusinessProcessModal from 'src/stories/components/AddCategoryListModal/AddBusinessProcessModal';

// mock data
import {
  MOCK_DATA_BUSINESS_PROCESS,
  mockDataWithOneLevel,
  mockDataWithTwoLevels,
} from 'src/_cmp_mock/_cmp_add_category_list_modal';

const meta: Meta = {
  title: 'Input/AddCategoryListModal',
  component: AddBusinessProcessModal,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    links: {
      control: {
        type: 'object',
      },
    },
    lastChar: {
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const BusinessProcesses: Story = {
  args: {
    showClassifySelection: false,
    isOpen: true,
    data: MOCK_DATA_BUSINESS_PROCESS,
    handleConfirm: () => {
      // eslint-disable-next-line no-alert
      alert('saved!');
    },
  },
};

export const BusinessProcessesWithTwoLevels: Story = {
  args: {
    showClassifySelection: false,
    isOpen: true,
    data: mockDataWithTwoLevels,
    handleConfirm: () => {
      // eslint-disable-next-line no-alert
      alert('saved!');
    },
  },
};

export const BusinessProcessesWithOneLevel: Story = {
  args: {
    showClassifySelection: false,
    isOpen: true,
    data: mockDataWithOneLevel,
    handleConfirm: () => {
      // eslint-disable-next-line no-alert
      alert('saved!');
    },
  },
};
