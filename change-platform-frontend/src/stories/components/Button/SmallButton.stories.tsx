import type { Meta, StoryObj } from '@storybook/react';

// icons
import DeleteIcon from 'src/icons/deleteIcon';
import EditIcon from 'src/icons/editIcon';

// components
import { SmallButton } from 'src/stories/components/Button';

const meta = {
  title: 'Buttons/SmallButton',
  component: SmallButton,
  tags: ['autodocs'],
} satisfies Meta<typeof SmallButton>;

export default meta;
type Story = StoryObj<typeof SmallButton>;

const iconColor = '#454F5B';
const iconEditColor = '#3280FC';
const buttonBgColor = '#F5F9FF';

export const DefaultButton: Story = {
  args: {
    handleClick: () => null,
  },
  render: (args) => (
    <SmallButton {...args}>
      <EditIcon color={iconColor} />
    </SmallButton>
  ),
};

export const ButtonWithBackground: Story = {
  args: {
    handleClick: () => null,
    sx: {
      backgroundColor: buttonBgColor,
    },
  },
  render: (args) => (
    <SmallButton {...args}>
      <EditIcon color={iconColor} />
    </SmallButton>
  ),
};

export const ButtonWithEditModeIcon: Story = {
  args: {
    handleClick: () => null,
    sx: {
      backgroundColor: buttonBgColor,
    },
  },
  render: (args) => (
    <SmallButton {...args}>
      <EditIcon color={iconEditColor} />
    </SmallButton>
  ),
};
