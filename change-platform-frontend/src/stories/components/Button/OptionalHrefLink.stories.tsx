import type { Meta, StoryObj } from '@storybook/react';
import { OptionalHrefLink } from 'src/stories/components/Button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Buttons/OptionalHrefLink',
  component: OptionalHrefLink,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof OptionalHrefLink>;

export default meta;
type Story = StoryObj<typeof OptionalHrefLink>;

export const LinkWithHref: Story = {
  args: {
    children: 'Click me to refresh',
    href: '/',
  },
};
export const LinkWithoutHref: Story = {
  args: {
    children: 'Just text',
  },
};
