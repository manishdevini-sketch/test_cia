// react
import React, { useState } from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// mui
import { useTheme } from '@mui/material';

// component
import CustomMenuItem from 'src/stories/components/CustomMenu/CustomMenuItem';

// mock
import { getCommunicationStatusOption } from 'src/_cmp_mock';

const meta = {
  title: 'Display/CustomMenuItem',
  component: CustomMenuItem,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CustomMenuItem>;

export default meta;
type Story = StoryObj<typeof CustomMenuItem>;

const StoryRender = (props) => {
  const { isCheckbox } = props;
  const theme = useTheme();
  const communicationStatusOption = getCommunicationStatusOption(theme);

  const [selectedOption, setSelectedOption] = useState(communicationStatusOption.status[0]);

  const handleOption = (option) => {
    setSelectedOption((prevOption) => (prevOption && prevOption.id === option.id ? null : option));
  };

  return (
    <>
      {communicationStatusOption.status.map((option) => (
        <CustomMenuItem
          key={option.id}
          option={option}
          isCheckbox={isCheckbox}
          selectedValue={selectedOption ? selectedOption.id : ''}
          handleOption={() => handleOption(option)}
        />
      ))}
    </>
  );
};

export const RadioMenuItem: Story = {
  render: () => <StoryRender />,
};

export const CheckBoxMenuItem: Story = {
  args: {
    isCheckbox: true,
  },
  render: (args) => <StoryRender {...args} />,
};
