import type { Meta, StoryObj } from '@storybook/react';

// component
import FilterPanel from '@/stories/components/FilterPanel/FilterPanel';

const meta = {
  title: 'Buttons/FilterPanel',
  component: FilterPanel,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof FilterPanel>;

export default meta;
type Story = StoryObj<typeof FilterPanel>;

const mockUpList: string[] = [
  'Stakeholder group 1',
  'Stakeholder group 2',
  'Stakeholder group 3',
  'Stakeholder group 4, with a very long name that extends to two lines and after it will be truncated and have ellipsis.',
  'Stakeholder group 5',
  'Stakeholder group 6',
  'Stakeholder group 7',
  'Stakeholder group 8',
  'Stakeholder group 9',
];

const mockUpListSelected: string[] = [
  'Stakeholder group 1',
  'Stakeholder group 2',
  'Stakeholder group 3',
];

export const Default: Story = {
  args: {
    list: mockUpList,
    onApply: () => {},
  },
  render: (args) => <FilterPanel {...args} />,
};

export const NoData: Story = {
  args: {
    list: [],
    onApply: () => {},
  },
  render: (args) => <FilterPanel {...args} />,
};

export const WithSelected: Story = {
  args: {
    list: mockUpList,
    onApply: () => {},
    defaultSelected: mockUpListSelected,
  },
  render: (args) => <FilterPanel {...args} />,
};
