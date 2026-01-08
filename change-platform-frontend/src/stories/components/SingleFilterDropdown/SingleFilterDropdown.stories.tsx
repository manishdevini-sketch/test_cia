// react
import { useState } from 'react';

// component
import SingleFilterDropdown from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';

// type
import type { Meta, StoryObj } from '@storybook/react';
import type { Item } from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';

const meta = {
  title: 'Buttons/SingleFilterDropdown/SingleFilterDropdown',
  component: SingleFilterDropdown,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SingleFilterDropdown>;

export default meta;
type Story = StoryObj<typeof SingleFilterDropdown>;

const mockUpList: Item[] = [
  { id: '0', name: 'Stakeholder group 1', selected: true },
  { id: '1', name: 'Stakeholder group 2', selected: false },
  { id: '2', name: 'Stakeholder group 3', selected: true },
  {
    id: '3',
    name: 'Stakeholder group 4, with a very long name that extends to two lines and after it will be truncated and have ellipsis.',
    selected: true,
  },
  { id: '4', name: 'Stakeholder group 5', selected: false },
  { id: '5', name: 'Stakeholder group 6', selected: true },
  { id: '6', name: 'Stakeholder group 7', selected: true },
  { id: '7', name: 'Stakeholder group 8', selected: false },
  { id: '8', name: 'Stakeholder group 9', selected: true },
];

export const Default: Story = {
  args: {
    title: 'Stakeholders',
    items: mockUpList,
    onClick: () => {
      alert('Clicked on results');
    },
  },
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <SingleFilterDropdown
        {...args}
        open={open}
        onToggle={() => {
          setOpen(!open);
        }}
      />
    );
  },
};
