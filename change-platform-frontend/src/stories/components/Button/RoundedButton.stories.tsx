import type { Meta, StoryObj } from '@storybook/react';
import { RoundedButton } from 'src/stories/components/Button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/RoundedButton',
  component: RoundedButton,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof RoundedButton>;

export default meta;
type Story = StoryObj<typeof RoundedButton>;

export const CasualRoundedButton: Story = {
  args: {
    children: 'RoundedButton',
  },
};

export const IconRoundedButton: Story = {
  args: {
    children: 'IconRoundedButton',
    icon: 'ep:arrow-left',
  },
};

export const EndIconRoundedButton: Story = {
  args: {
    children: 'EndIconRoundedButton',
    icon: 'ep:arrow-right',
    iconPosition: 'right',
  },
};

export const DisabledCasualRoundedButton: Story = {
  args: {
    children: 'DisabledCasualRoundedButton',
    disabled: true,
  },
};

export const DisabledIconRoundedButton: Story = {
  args: {
    children: 'DisabledIconRoundedButton',
    icon: 'ep:arrow-left',
    disabled: true,
  },
};
