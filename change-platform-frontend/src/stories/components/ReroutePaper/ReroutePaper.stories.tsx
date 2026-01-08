// react
import React from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// component
import { ReroutePaper } from 'src/stories/components/ReroutePaper';

const meta = {
  title: 'Display/ReroutePaper',
  component: ReroutePaper,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ReroutePaper>;

export default meta;
type Story = StoryObj<typeof ReroutePaper>;

export const DefaultReroutePaper: Story = {
  args: {
    content: {
      description:
        "Now that you've conducted the baseline assessment of change readiness, it's time to select your change team.",
    },
    image: {
      imageIcon: '/assets/logos/assessment_logo.svg',
      imageStyle: {
        backgroundColor: 'blue',
        padding: 3,
        borderRadius: 4,
      },
    },
    button: {
      text: 'Read more',
      handleClick: () => null,
      icon: 'mdi:arrow-right',
    },
  },
  render: (args) => <ReroutePaper {...args} />,
};
