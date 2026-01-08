import type { Meta, StoryObj } from '@storybook/react';
import InputNumberField, { TInputField } from 'src/stories/components/InputField/InputNumberField';
import { Field } from 'src/constants/projects';

const meta: Meta = {
  title: 'Input/InputField/InputNumberField',
  component: InputNumberField,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof InputNumberField>;

export default meta;

type Story = StoryObj<typeof InputNumberField>;

const input = {
  label: 'Label',
  isRequired: false,
};

const StoryRender = (props: TInputField) => <InputNumberField {...props} />;

export const NumberInputField: Story = {
  args: {
    ...input,
    type: 'textField' as Field,
  },
  render: (args) => <StoryRender {...args} />,
};
