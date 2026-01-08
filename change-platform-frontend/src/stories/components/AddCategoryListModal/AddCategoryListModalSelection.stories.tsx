'use client';

// react
import { useState } from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import AddCategoryListModalSelection, {
  Option,
} from '@/stories/components/AddCategoryListModal/AddCategoryListModalSelection';

// types
import { ModalForm } from '@/stories/components/AddCategoryListModal/types';

const meta: Meta<typeof AddCategoryListModalSelection> = {
  title: 'Input/AddCategoryListModal/Selection',
  component: AddCategoryListModalSelection,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof AddCategoryListModalSelection>;

const mockUpList: Option[] = [
  { id: '0', name: 'Option 1', filters: [] },
  { id: '1', name: 'Option 2', filters: [] },
  { id: '2', name: 'Option 3', filters: [] },
  {
    id: '3',
    name: 'Option 4, This is an example of a very long name that extends to two lines and after it will be truncated and have ellipsis',
    filters: [],
  },
  { id: '4', name: 'Option 5', filters: [] },
  { id: '5', name: 'Option 6', filters: [] },
  { id: '6', name: 'Option 7', filters: [] },
  { id: '7', name: 'Option 8', filters: [] },
  { id: '8', name: 'Option 9', filters: [] },
  { id: '9', name: 'Option 5', filters: [] },
  { id: '10', name: 'Option 6', filters: [] },
  { id: '11', name: 'Option 7', filters: [] },
  { id: '12', name: 'Option 8', filters: [] },
  { id: '13', name: 'Option 9', filters: [] },
];

const StoryRender = ({ errors: argsErrors, ...args }) => {
  const { errors: defaultErrors } = { errors: argsErrors || { selected: undefined } };
  const { selected = [], selectedClassification } = args;
  const formInitial = {
    selected,
    selectedClassification,
  };
  const [form, setForm] = useState<ModalForm>(formInitial);
  const [errors, setErrors] = useState(defaultErrors);

  return (
    <AddCategoryListModalSelection
      title="Step 1:  Select one or more stakeholder groups"
      keyName="selected"
      options={mockUpList}
      errors={errors}
      selected={form.selected}
      setErrors={setErrors}
      setForm={setForm}
      sx={{ width: '869px' }}
      {...args}
    />
  );
};

export const Default: Story = {
  args: {},
  render: StoryRender,
};

export const WithAlert: Story = {
  args: {
    errors: {
      selected: 'This is a sample alert',
    },
  },
  render: StoryRender,
};
