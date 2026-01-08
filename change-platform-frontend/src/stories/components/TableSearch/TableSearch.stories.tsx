// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { TableSearch } from 'src/stories/components/TableSearch/TableSearch';

const meta: Meta = {
  title: 'Input/TableSearch',
  component: TableSearch,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof TableSearch>;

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
