import { Box } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

// components
import CheckboxList from 'src/stories/components/CheckboxList/CheckboxList';

const meta = {
  title: 'Input/CheckboxList',
  component: CheckboxList,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CheckboxList>;

export default meta;
type Story = StoryObj<typeof CheckboxList>;

export const DefaultCheckboxList: Story = {
  args: {
    title: 'Filter Options Sample',
    subtitle: 'Workstream',
    nameMapping: {
      training: 'Training',
      operation: 'Operation',
      contentDevelopment: 'Content Development',
    },
    handleButtonClick: () => null,
  },
  render: (args) => {
    const [selectedValue, setSelectedValue] = useState<string[]>(['training']);

    const handleCheckbox = (value) => {
      const isIncluded = selectedValue.includes(value);
      isIncluded
        ? setSelectedValue(selectedValue.filter((val) => val !== value))
        : setSelectedValue([...selectedValue, value]);
    };

    return (
      <Box>
        <CheckboxList
          {...args}
          sx={{ width: '700px' }}
          handleCheckboxClick={handleCheckbox}
          checked={selectedValue}
        />
        ;
      </Box>
    );
  },
};
