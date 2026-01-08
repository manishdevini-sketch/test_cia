import type { Meta, StoryObj } from '@storybook/react';

// components
import { AccentureLogo } from 'src/stories/components/Logo';

const meta = {
  title: 'Display/AccentureLogo',
  component: AccentureLogo,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AccentureLogo>;

export default meta;
type Story = StoryObj<typeof AccentureLogo>;

export const DefaultLogo: Story = {
  render: () => <AccentureLogo />,
};
