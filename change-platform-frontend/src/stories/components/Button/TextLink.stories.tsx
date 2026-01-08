import type { Meta, StoryObj } from '@storybook/react';
import { TextLink } from 'src/stories/components/Button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/TextLink',
  component: TextLink,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof TextLink>;

export const JustTextLink: Story = {
  args: {
    children: 'View more',
    href: '/',
  },
};
export const TextLinkIcon: Story = {
  args: {
    children: 'View All Projects',
    icon: 'ph:arrow-right-bold',
    href: '/',
  },
};
