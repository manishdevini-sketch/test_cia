import type { Meta, StoryObj } from '@storybook/react';

// components
import type { IPrimaryButton } from 'src/stories/components/Button/PrimaryButton';
import PrimaryButton from 'src/stories/components/Button/PrimaryButton';

const meta = {
  title: 'Buttons/PrimaryButton',
  component: PrimaryButton,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof PrimaryButton>;

export default meta;
type Story = StoryObj<typeof PrimaryButton>;

const textButtonData: IPrimaryButton = {
  variant: 'text',
  children: 'Text',
  onClick: () => {
    alert('Clicked');
  },
};

export const Link: Story = {
  args: textButtonData,
  render: (args: IPrimaryButton) => <PrimaryButton {...args} />,
};
