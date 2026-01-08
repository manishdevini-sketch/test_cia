import React, { ChangeEvent, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import InputField, { TInputField } from 'src/stories/components/InputField/InputField';
import { Field } from 'src/constants/projects';

const meta = {
  title: 'Input/InputField',
  component: InputField,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof InputField>;

export default meta;
type Story = StoryObj<typeof InputField>;

const input = {
  label: 'Label',
  placeholder: 'Enter text here',
  isRequired: true,
};

const StoryRender = (props: TInputField) => {
  const [text, setText] = useState('');

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setText(value);
  };

  return <InputField {...props} value={text} onChange={handleChange} />;
};

export const OptionalField: Story = {
  args: {
    ...input,
    isRequired: false,
    isEditMode: true,
    type: 'textField' as Field,
  },
  render: (args) => <StoryRender {...args} />,
};

export const RequiredField: Story = {
  args: {
    ...input,
    isEditMode: true,
    type: 'textField' as Field,
  },
  render: (args) => <StoryRender {...args} />,
};

export const CharacterLimitField: Story = {
  args: {
    ...input,
    characterLimit: 50,
    isEditMode: true,
    type: 'textField' as Field,
  },
  render: (args) => <StoryRender {...args} />,
};

export const TextAreaField: Story = {
  args: {
    ...input,
    characterLimit: 300,
    multiline: true,
    isEditMode: true,
    type: 'textArea' as Field,
  },
  render: (args) => <StoryRender {...args} />,
};

export const FreeTextField: Story = {
  args: {
    ...input,
    multiline: true,
    isLargeLabel: true,
    hasError: false,
    isEditMode: true,
    width: 320,
    height: 300,
    type: 'freeTextField' as Field,
  },
  render: (args) => <StoryRender {...args} />,
};

export const NumberInputField: Story = {
  args: {
    ...input,
    // TODO this is no longer supported
    // isNumberInput: true,
    isEditMode: true,
    placeholder: 'Enter engagement level in %',
    type: 'textField' as Field,
  },
  render: (args) => <StoryRender {...args} />,
};
