// storybook
import { Meta, StoryObj } from '@storybook/react';

// components
import { FilledButton } from 'src/stories/components/Button';

const meta: Meta<typeof FilledButton> = {
  title: 'Buttons/FilledButton',
  component: FilledButton,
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

type Story = StoryObj<typeof FilledButton>;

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
    ...commonButtonArgs,
    hovered: true,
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
    ...commonButtonArgs,
    disabled: true,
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
    ...commonButtonArgs,
    icon: 'ep:right',
  },
};
export const ButtonWithEndIcon: Story = {
  args: {
    ...commonButtonArgs,
    endIcon: 'material-symbols:add',
  },
};
export const LinkWithStartIcon: Story = {
  args: {
    ...commonLinkArgs,
    icon: 'material-symbols:add',
    link: 'https://www.accenture.com',
  },
};
export const LinkWithEndIcon: Story = {
  args: {
    ...commonLinkArgs,
    endIcon: 'material-symbols:add',
    link: 'https://www.accenture.com',
  },
};

export const LinkDisabled: Story = {
  args: {
    ...commonLinkArgs,
    disabled: true,
    link: 'https://www.accenture.com',
  },
};

export const ButtonDisabledWithStartIcon: Story = {
  args: {
    ...commonButtonArgs,
    disabled: true,
    icon: 'material-symbols:add',
  },
};

export const LinkDisabledWithStartIcon: Story = {
  args: {
    ...commonLinkArgs,
    disabled: true,
    icon: 'material-symbols:add',
    link: 'https://www.accenture.com',
  },
};
