import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ThreeDotsDropdown from 'src/stories/components/DropdownButton/ThreeDotsDropdown';

const meta = {
  title: 'Buttons/DropdownButton/ThreeDotsDropdown',
  component: ThreeDotsDropdown,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ThreeDotsDropdown>;

export default meta;
type Story = StoryObj<typeof ThreeDotsDropdown>;

const options = [
  {
    value: 1,
    name: 'Delete',
  },
  {
    value: 2,
    name: 'Duplicate',
  },
];

const StoryRender = (props) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <ThreeDotsDropdown
      {...props}
      anchorEl={anchorEl}
      open={open}
      handleSelectOption={() => {
        alert('Clicked');
      }}
      handleClose={handleClose}
      handleClick={(e) => setAnchorEl(e.currentTarget)}
    />
  );
};

export const SimpleThreeDotsDropdown: Story = {
  args: {
    options,
  },
  render: (args) => <StoryRender {...args} />,
};
