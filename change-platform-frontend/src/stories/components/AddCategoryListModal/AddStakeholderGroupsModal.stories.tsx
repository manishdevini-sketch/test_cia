// react
import { Meta, StoryObj } from '@storybook/react';

// components
import AddStakeholderGroupsModal from 'src/stories/components/AddCategoryListModal/AddStakeholderGroupsModal';

// data
import {
  MOCK_DATA_ORGANIZATIONS,
  MOCK_DATA_PERSONA,
} from 'src/_cmp_mock/_cmp_add_category_list_modal';

const meta: Meta = {
  title: 'Input/AddCategoryListModal',
  component: AddStakeholderGroupsModal,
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

export const StakeholderGroups: Story = {
  args: {
    showClassifySelection: true,
    isOpen: true,
    data: MOCK_DATA_ORGANIZATIONS,
    personaOptions: MOCK_DATA_PERSONA,
    handleConfirm: () => {
      // eslint-disable-next-line no-alert
      alert('saved!');
    },
  },
};

export const StakeholderGroupsWithoutPerception: Story = {
  args: {
    showClassifySelection: false,
    isOpen: true,
    data: MOCK_DATA_ORGANIZATIONS,
    personaOptions: MOCK_DATA_PERSONA,
    handleConfirm: () => {
      // eslint-disable-next-line no-alert
      alert('saved!');
    },
  },
};
