'use client';

// react
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

// components
import AddCategoryListModalClassifySelection from '@/stories/components/AddCategoryListModal/AddCategoryListModalClassifySelection';
import { classificationOptions } from '@/stories/components/AddCategoryListModal/AddStakeholderGroupsModal';

// types
import { ModalForm } from '@/stories/components/AddCategoryListModal/types';

const meta: Meta = {
  title: 'Input/AddCategoryListModal/ClassifySelection',
  component: AddCategoryListModalClassifySelection,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    title: {
      control: 'text',
    },
    description: {
      control: 'text',
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AddCategoryListModalClassifySelection>;

export default meta;
type Story = StoryObj<typeof AddCategoryListModalClassifySelection>;

const StoryRender = ({ errors: argsErrors, ...args }) => {
  const { errors: defaultErrors } = { errors: argsErrors || { selectedClassification: undefined } };
  const { selected = [], selectedClassification = null } = args;
  const formInitial = {
    selected,
    selectedClassification,
  };
  const [form, setForm] = useState<ModalForm>(formInitial);
  const [errors, setErrors] = useState(defaultErrors);

  return (
    <AddCategoryListModalClassifySelection
      title="Step 2: Choose a perception of change for selected stakeholder groups:"
      keyName="selectedClassification"
      options={classificationOptions}
      description="You will be able to edit individually once stakeholders are added."
      errors={errors}
      selected={form.selectedClassification}
      setErrors={setErrors}
      setForm={setForm}
      sx={{ width: 209 }}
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
      selectedClassification: 'This is a sample alert',
    },
  },
  render: StoryRender,
};
