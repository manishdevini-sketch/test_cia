/* eslint-disable no-alert */
import {
  MOCK_DATA_LOCATIONS,
  MOCK_DATA_LOCATIONS_ONE_LEVEL,
  MOCK_DATA_LOCATIONS_TWO_LEVELS,
} from 'src/_cmp_mock/_cmp_add_category_list_modal';
import { Meta, StoryObj } from '@storybook/react';
import AddLocationsModal from 'src/stories/components/AddCategoryListModal/AddLocationsModal';

const meta: Meta = {
  title: 'Input/AddCategoryListModal',
  component: AddLocationsModal,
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

export const Locations: Story = {
  args: {
    showClassifySelection: false,
    isOpen: true,
    data: MOCK_DATA_LOCATIONS,
    handleConfirm: () => {
      alert('saved!');
    },
  },
};

export const LocationsWithTwoLevels: Story = {
  args: {
    showClassifySelection: false,
    isOpen: true,
    data: MOCK_DATA_LOCATIONS_TWO_LEVELS,
    handleConfirm: () => {
      alert('saved!');
    },
  },
};

export const LocationsWithOneLevel: Story = {
  args: {
    showClassifySelection: false,
    isOpen: true,
    data: MOCK_DATA_LOCATIONS_ONE_LEVEL,
    handleConfirm: () => {
      alert('saved!');
    },
  },
};
