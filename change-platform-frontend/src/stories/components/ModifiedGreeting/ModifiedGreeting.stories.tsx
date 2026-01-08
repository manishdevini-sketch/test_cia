import type { Meta, StoryObj } from '@storybook/react';
import { ModifiedGreeting } from 'src/stories/components/ModifiedGreeting';

const meta: Meta = {
  title: 'Display/ModifiedGreeting',
  component: ModifiedGreeting,
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
  parameters: {
    // More on how to position stories at: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = (args) => <ModifiedGreeting {...args} />;

Default.args = {
  title: 'Welcome',
  description: 'Simple Description',
  logo: '/assets/logos/accenture-logo.svg',
};
