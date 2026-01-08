import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ReduxProvider from 'src/providers/ReduxProvider';
import MultiTextFieldLayout from 'src/stories/components/MultiTextFieldLayout/MultiTextFieldLayout';
import InputField from 'src/stories/components/InputField/InputField';

const meta = {
  title: 'Display/MultiTextFieldLayout',
  component: MultiTextFieldLayout,
  tags: ['autodocs'],
} satisfies Meta<typeof MultiTextFieldLayout>;

export default meta;
type Story = StoryObj<typeof MultiTextFieldLayout>;

export const Default: Story = {
  render: () => (
    <ReduxProvider>
      <MultiTextFieldLayout>
        <InputField
          isEditMode={false}
          name="firstInput"
          label="First Input"
          isRequired
          value="First Value"
          onChange={() => null}
        />
        <InputField
          isEditMode={false}
          name="secondInput"
          label="Second Input"
          isRequired
          value="Second Value"
          onChange={() => null}
        />
        <InputField
          isEditMode={false}
          name="thirdInput"
          label="Third Input"
          isRequired
          value="Third Value"
          onChange={() => null}
        />
      </MultiTextFieldLayout>
    </ReduxProvider>
  ),
};
