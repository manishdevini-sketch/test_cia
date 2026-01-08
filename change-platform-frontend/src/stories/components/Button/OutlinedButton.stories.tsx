// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import { OutlinedButton } from 'src/stories/components/Button';

const meta: Meta<typeof OutlinedButton> = {
  title: 'Buttons/OutlinedButton',
  component: OutlinedButton,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    size: {
      options: ['large', 'medium', 'small'],
      control: { type: 'radio' },
    },
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof OutlinedButton>;

const commonButtonArgs = {
  children: 'Button',
  onClick: () => {
    alert('Clicked!');
  },
};

export const DefaultButton: Story = {
  args: commonButtonArgs,
};
export const Hovered: Story = {
  args: {
    hovered: true,
    ...commonButtonArgs,
  },
};
export const Pressed: Story = {
  args: {
    ...commonButtonArgs,
    pressed: true,
  },
};
export const Focused: Story = {
  args: {
    ...commonButtonArgs,
    focused: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    ...commonButtonArgs,
  },
};

const commonLinkArgs = {
  ...commonButtonArgs,
  onClick: () => {
    alert('Clicked before going to link');
  },
};

export const DefaultButtonWithLink: Story = {
  args: {
    ...commonLinkArgs,
    link: 'https://www.accenture.com',
  },
};

export const ButtonWithStartIcon: Story = {
  args: {
    icon: 'ep:right',
    ...commonButtonArgs,
  },
};

export const LinkWithStartIcon: Story = {
  args: {
    icon: 'material-symbols:add',
    link: 'https://www.accenture.com',
    ...commonLinkArgs,
  },
};

export const ButtonWithEndIcon: Story = {
  args: {
    children: 'Button',
    endIcon: 'material-symbols:add',
    onClick: () => {
      alert('Clicked!');
    },
  },
};

export const LinkWithEndIcon: Story = {
  args: {
    endIcon: 'material-symbols:add',
    link: 'https://www.accenture.com',
    ...commonLinkArgs,
  },
};

export const LinkDisabled: Story = {
  args: {
    disabled: true,
    link: 'https://www.accenture.com',
    ...commonLinkArgs,
  },
};

export const ButtonDisabledWithStartIcon: Story = {
  args: {
    icon: 'ep:arrow-left',
    disabled: true,
    ...commonButtonArgs,
  },
};

export const LinkDisabledWithStartIcon: Story = {
  args: {
    ...commonLinkArgs,
    icon: 'ep:arrow-left',
    disabled: true,
    link: 'https://www.accenture.com',
  },
};
