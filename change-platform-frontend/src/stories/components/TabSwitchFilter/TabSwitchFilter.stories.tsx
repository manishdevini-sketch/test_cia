import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent } from '@storybook/testing-library';
import { useState } from 'react';

import {
  FilterOption,
  TabSwitchFilter,
  TabSwitchFilterProps,
} from 'src/stories/components/TabSwitchFilter/TabSwitchFilter';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/TabSwitchFilter',
  component: TabSwitchFilter,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof TabSwitchFilter>;

export default meta;
type Story = StoryObj<typeof TabSwitchFilter>;

const optionData: FilterOption[] = [
  { label: 'inProgress', displayName: 'In Progresss' },
  { label: 'completed', displayName: 'Completed' },
  { label: 'drafts', displayName: 'Drafts' },
];
const filterData: FilterOption[] = [
  { label: 'inProgress', displayName: 'Item 1' },
  { label: 'inProgress', displayName: 'Item 2' },
  { label: 'inProgress', displayName: 'Item 3' },
  { label: 'inProgress', displayName: 'Item 4' },
  { label: 'inProgress', displayName: 'Item 5' },
  { label: 'inProgress', displayName: 'Item 6' },
  { label: 'inProgress', displayName: 'Item 7' },
  { label: 'completed', displayName: 'Item 8' },
  { label: 'completed', displayName: 'Item 9' },
  { label: 'completed', displayName: 'Item 10' },
  { label: 'completed', displayName: 'Item 11' },
  { label: 'drafts', displayName: 'Item 12' },
  { label: 'drafts', displayName: 'Item 13' },
];

function StoryRender(props: Omit<TabSwitchFilterProps, 'selectedIndex' | 'onSelectIndex'>) {
  const [index, setIndex] = useState(0);

  return (
    <TabSwitchFilter {...props} selectedIndex={index} onSelectIndex={(idx) => setIndex(idx)} />
  );
}

export const ThreeOptions: Story = {
  args: {
    options: optionData,
    filterArray: filterData,
    selectedIndex: 0, // will be ignored
    // Omit onChange, selectedValue, those are handled in render fn.
  },
  render: (args) => <StoryRender {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const tab1 = canvas.getByText(/In Progress/i);
    const tab2 = canvas.getByText(/Completed/i);
    const tab3 = canvas.getByText(/Drafts/i);

    await userEvent.click(tab1);
    await userEvent.click(tab2);
    await userEvent.click(tab3);
  },
};
