import type { Meta, StoryObj } from '@storybook/react';
import { OutlinedChatButton } from 'src/stories/components/Button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/OutlinedChatButton',
  component: OutlinedChatButton,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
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
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof OutlinedChatButton>;

export default meta;
type Story = StoryObj<typeof OutlinedChatButton>;

export const DefaultButton: Story = {
  args: {
    children: 'Button',
    size: 'large',
    onClick: () => {
      alert('Clicked!');
    },
  },
};

export const DefaultLink: Story = {
  args: {
    children: 'Button',
    size: 'large',
    link: 'https://www.accenture.com',
    onClick: () => {
      alert('Clicked before going to link');
    },
  },
};

export const ButtonWithStartIcon: Story = {
  args: {
    children: 'Button',
    icon: 'ep:plus',
    onClick: () => {
      alert('Clicked!');
    },
  },
};

export const LinkWithStartIcon: Story = {
  args: {
    children: 'Button',
    icon: 'ep:plus',
    link: 'https://www.accenture.com',
    onClick: () => {
      alert('Clicked before going to link');
    },
  },
};

export const ButtonWithEndIcon: Story = {
  args: {
    children: 'Button',
    endIcon: 'ep:plus',
    onClick: () => {
      alert('Clicked!');
    },
  },
};

export const LinkWithEndIcon: Story = {
  args: {
    children: 'Button',
    endIcon: 'ep:plus',
    link: 'https://www.accenture.com',
    onClick: () => {
      alert('Clicked before going to link');
    },
  },
};

export const ButtonMedium: Story = {
  args: {
    children: 'Button',
    size: 'medium',
    icon: 'ep:plus',
    onClick: () => {
      alert('Clicked!');
    },
  },
};

export const LinkMedium: Story = {
  args: {
    children: 'Button',
    size: 'medium',
    icon: 'ep:plus',
    link: 'https://www.accenture.com',
    onClick: () => {
      alert('Clicked before going to link');
    },
  },
};

export const ButtonSmall: Story = {
  args: {
    children: 'Button',
    size: 'small',
    icon: 'ep:plus',
    onClick: () => {
      alert('Clicked!');
    },
  },
};

export const LinkSmall: Story = {
  args: {
    children: 'Button',
    size: 'small',
    icon: 'ep:plus',
    link: 'https://www.accenture.com',
    onClick: () => {
      alert('Clicked before going to link');
    },
  },
};

export const ButtonDisabled: Story = {
  args: {
    children: 'Button',
    disabled: true,
    onClick: () => {
      alert('It should not be clickable!');
    },
  },
};

export const LinkDisabled: Story = {
  args: {
    children: 'Button',
    disabled: true,
    link: 'https://www.accenture.com',
    onClick: () => {
      alert('It should not be clickable!');
    },
  },
};

export const ButtonDisabledWithStartIcon: Story = {
  args: {
    children: 'Button',
    icon: 'ep:arrow-left',
    disabled: true,
    onClick: () => {
      alert('It should not be clickable!');
    },
  },
};

export const LinkDisabledWithStartIcon: Story = {
  args: {
    children: 'Button',
    icon: 'ep:arrow-left',
    disabled: true,
    link: 'https://www.accenture.com',
    onClick: () => {
      alert('It should not be clickable!');
    },
  },
};
