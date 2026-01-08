import type { Meta, StoryObj } from '@storybook/react';
import { MultiActionButton } from 'src/stories/components/Button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/MultiActionButton',
  component: MultiActionButton,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof MultiActionButton>;

export default meta;
type Story = StoryObj<typeof MultiActionButton>;

export const DefaultDisabledMultiActionButton: Story = {
  args: {
    isAddMode: false,
    isEditMode: false,
    hideDelete: true,
    showSaveForLater: true,
    buttonTitle: 'Publish',
  },
  render: (args) => <MultiActionButton {...args} />,
};
export const AddStateMultiActionButton: Story = {
  args: {
    isAddMode: true,
    isEditMode: true,
    buttonTitle: 'Publish',
  },
  render: (args) => <MultiActionButton {...args} />,
};

export const AddStateMultiActionWithSaveForLaterButton: Story = {
  args: {
    isAddMode: true,
    isEditMode: true,
    showSaveForLater: true,
    buttonTitle: 'Publish',
  },
  render: (args) => <MultiActionButton {...args} />,
};

export const EditStateMultiActionButton: Story = {
  args: {
    isAddMode: false,
    isEditMode: true,
    isCreateMode: false,
    buttonTitle: 'Save Changes',
  },
  render: (args) => <MultiActionButton {...args} />,
};

export const EditStateMultiActionWithSaveForLaterButton: Story = {
  args: {
    isAddMode: false,
    isEditMode: true,
    isCreateMode: false,
    showSaveForLater: true,
    buttonTitle: 'Save Changes',
  },
  render: (args) => <MultiActionButton {...args} />,
};
