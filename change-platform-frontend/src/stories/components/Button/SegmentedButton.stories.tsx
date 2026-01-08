'use client';

// react
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

// component
import { SegmentedButton, ISegmentedButton } from 'src/stories/components/Button/SegmentedButton';

const meta = {
  title: 'Buttons/SegmentedButton',
  component: SegmentedButton,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SegmentedButton>;

export default meta;
type Story = StoryObj<typeof SegmentedButton>;

function StoryRender(props: ISegmentedButton) {
  // eslint-disable-next-line react/destructuring-assignment
  const [activeIndex, setActiveIndex] = useState(props.activeIndex);

  return <SegmentedButton {...props} activeIndex={activeIndex} handleClick={setActiveIndex} />;
}

export const Default: Story = {
  args: {
    titles: ['Label 1', 'Label 2', 'Label 3'],
    icon: 'material-symbols:flip-to-front',
    activeIndex: 0,
    surface: true,
  },
  render: (args) => <StoryRender {...args} />,
};
