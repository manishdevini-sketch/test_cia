import { Box } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react';
import DropdownElement from 'src/stories/components/DropdownButton/DropdownElement';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/DropdownElement',
  component: DropdownElement,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof DropdownElement>;

export default meta;
type Story = StoryObj<typeof DropdownElement>;

const filterOptions = [
  {
    id: 'first',
    subtitle: 'First Col',
    options: [
      {
        id: 'first_column_1',
        displayName: 'Column 1',
        columnName: 'col_1',
      },
      {
        id: 'first_column_2',
        displayName: 'Column 2',
        columnName: 'col_2',
      },
      {
        id: 'first_column_3',
        displayName: 'Column 3',
        columnName: 'col_3',
      },
      {
        id: 'first_column_4',
        displayName: 'Column 4',
        columnName: 'col_4',
      },
      {
        id: 'first_column_5',
        displayName: 'Column 5',
        columnName: 'col_5',
      },
      {
        id: 'first_column_6',
        displayName: 'Column 6',
        columnName: 'col_6',
      },
      {
        id: 'first_column_7',
        displayName: 'Column 7',
        columnName: 'col_7',
      },
      {
        id: 'first_column_8',
        displayName: 'Column 8',
        columnName: 'col_8',
      },
      {
        id: 'first_column_9',
        displayName: 'Column 9',
        columnName: 'col_9',
      },
    ],
  },
  {
    id: 'second',
    subtitle: 'Second Col',
    options: [
      {
        id: 'second_column_1',
        displayName: 'Column 1',
        columnName: 'col_1',
      },
      {
        id: 'second_column_2',
        displayName: 'Column 2',
        columnName: 'col_2',
      },
      {
        id: 'second_column_3',
        displayName: 'Column 3',
        columnName: 'col_3',
      },
      {
        id: 'second_column_4',
        displayName: 'Column 4',
        columnName: 'col_4',
      },
      {
        id: 'second_column_5',
        displayName: 'Column 5',
        columnName: 'col_5',
      },
      {
        id: 'second_column_6',
        displayName: 'Column 6',
        columnName: 'col_6',
      },
    ],
  },
  {
    id: 'third',
    subtitle: 'Third Col',
    options: [
      {
        id: 'third_column_1',
        displayName: 'Column 1',
        columnName: 'col_1',
      },
      {
        id: 'third_column_2',
        displayName: 'Column 2',
        columnName: 'col_2',
      },
      {
        id: 'third_column_3',
        displayName: 'Column 3',
        columnName: 'col_3',
      },
      {
        id: 'third_column_4',
        displayName: 'Column 4',
        columnName: 'col_4',
      },
      {
        id: 'third_column_5',
        displayName: 'Column 5',
        columnName: 'col_5',
      },
      {
        id: 'third_column_6',
        displayName: 'Column 6',
        columnName: 'col_6',
      },
    ],
  },
];

export const FilterElement: Story = {
  args: { filterOptions },
  render: (args) => (
    <Box display="relative">
      <DropdownElement {...args} />
    </Box>
  ),
};

const sortOptions = [
  {
    id: 'sort',
    options: [
      {
        id: 'statusAsc',
        displayName: 'Ascending',
        columnName: 'status',
      },
      {
        id: 'statusDesc',
        displayName: 'Descending',
        columnName: 'status',
      },
      {
        id: 'percentage',
        displayName: 'Percentage completed',
        columnName: 'progress',
      },
    ],
  },
];

export const SortElement: Story = {
  args: { filterOptions: sortOptions, showCheckboxes: false },
  render: (args) => (
    <Box display="relative">
      <DropdownElement {...args} />
    </Box>
  ),
};

export const WithResultsButton: Story = {
  args: {
    filterOptions,
    buttonText: 'Show 110 Results',
    handleButtonClick: () => {
      alert('Clicked');
    },
  },
  render: (args) => (
    <Box display="relative">
      <DropdownElement {...args} />
    </Box>
  ),
};
