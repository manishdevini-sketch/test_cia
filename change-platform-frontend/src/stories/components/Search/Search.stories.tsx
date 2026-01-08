// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { Search } from 'src/stories/components/Search/Search';

const meta: Meta = {
  title: 'Input/Search',
  component: Search,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof Search>;

export const Default: Story = {
  args: {},
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const Hovered: Story = {
  args: {},
};

export const Focused: Story = {
  args: {
    focused: true,
  },
};

export const ActiveFilled: Story = {
  args: {
    defaultValue: 'Text',
  },
};
