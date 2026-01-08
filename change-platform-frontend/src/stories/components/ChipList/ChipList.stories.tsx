import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import ChipList, { ChipListProps } from 'src/stories/components/ChipList/ChipList';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/ChipList',
  component: ChipList,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof ChipList>;

export default meta;
type Story = StoryObj<typeof ChipList>;

function StoryRender(props: ChipListProps) {
  const [content, setContent] = useState(props.content);

  return (
    <ChipList
      {...props}
      content={content}
      onDelete={(word) => setContent(content.filter((every) => every !== word))}
      onButtonClick={() => setContent([])}
    />
  );
}

export const ChipListExample: Story = {
  args: {
    content: ['Ascending', 'Completed', 'Low'],
    buttonText: 'Clear all',
  },
  render: (args) => <StoryRender {...args} />,
};
