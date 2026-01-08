// react
import { Meta, StoryObj } from '@storybook/react';

// components
import AddSubBusinessAreaModal from 'src/stories/components/AddCategoryListModal/AddSubBusinessAreaModal';

// data
import { MOCK_DATA_ORGANIZATIONS } from 'src/_cmp_mock/_cmp_add_category_list_modal';

const meta: Meta = {
  title: 'Input/AddCategoryListModal',
  component: AddSubBusinessAreaModal,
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

export const SubBusinessArea: Story = {
  args: {
    isOpen: true,
    data: MOCK_DATA_ORGANIZATIONS,
    handleConfirm: () => {
      alert('saved!');
    },
  },
};
