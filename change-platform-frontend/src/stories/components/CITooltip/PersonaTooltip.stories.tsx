// storybook
import type { Meta, StoryObj } from '@storybook/react';
import PersonaTooltip from 'src/stories/components/CITooltip/PersonaTooltip';

// components

const meta = {
  title: 'Components/CITooltip/PersonaTooltip',
  component: PersonaTooltip,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof PersonaTooltip>;

export default meta;
type Story = StoryObj<typeof PersonaTooltip>;

export const Default: Story = {
  args: {},
};
