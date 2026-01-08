import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import ToggleTextButton, {
  IToggleTextButton,
} from 'src/stories/components/Button/ToggleTextButton';

const meta = {
  title: 'Buttons/ToggleTextButton',
  component: ToggleTextButton,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ToggleTextButton>;

export default meta;
type Story = StoryObj<typeof ToggleTextButton>;

function StoryRender(props: IToggleTextButton) {
  const [activeIndex, setActiveIndex] = useState(props.activeIndex);

  return <ToggleTextButton {...props} activeIndex={activeIndex} handleClick={setActiveIndex} />;
}

export const SimpleToggleTextButton: Story = {
  args: {
    titles: ['Stakeholder groups', 'Location'],
    icons: ['ic:outline-people', 'material-symbols:map-outline'],
    activeIndex: 0,
  },
  render: (args) => <StoryRender {...args} />,
};
export const ThreeToggleTextButton: Story = {
  args: {
    titles: ['One', 'Two', 'Three'],
    icons: ['mdi:one', 'mdi:two', 'mdi:three'],
    activeIndex: 0,
  },
  render: (args) => <StoryRender {...args} />,
};
