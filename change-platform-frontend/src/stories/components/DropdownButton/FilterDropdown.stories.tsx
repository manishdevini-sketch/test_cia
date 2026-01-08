// react
import { useState, useMemo } from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import { FilterDropdown } from 'src/stories/components/DropdownButton';

// types
import { CommonFiltersProps } from 'src/stories/components/TableListSearch';

// redux
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export

const meta = {
  title: 'Buttons/DropdownButton/FilterDropdown',
  component: FilterDropdown,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  decorators: [
    (Story) => (
      <Provider store={store}>
        <Story />
      </Provider>
    ),
  ],
  tags: ['autodocs'],
} satisfies Meta<typeof FilterDropdown>;

export default meta;
type Story = StoryObj<typeof FilterDropdown>;

interface FilterOptions {
  columnName: string;
  options: string[];
  type: 'checkbox';
  subtitle: string;
}

const filterOptions: FilterOptions[] = [
  {
    columnName: 'stakeholderGroups',
    options: ['test1', 'test2', 'test3'],
    type: 'checkbox',
    subtitle: 'Stakeholder Groups',
  },
  {
    columnName: 'numStakeholders',
    options: ['500', '200-300', '10+'],
    type: 'checkbox',
    subtitle: 'No. of Stakeholders',
  },
  {
    columnName: 'riskScore',
    options: ['TBD', 'Low', 'Medium', 'High', 'Very high'],
    type: 'checkbox',
    subtitle: 'Risk Score',
  },
];

const FilterDropdownComponent = (args) => {
  const [isOpenDropdowns, setIsOpenDropdowns] = useState({
    isOpenManageImpacts: false,
    isOpenFilter: false,
    isOpenAttribute: false,
  });

  const setIsOpen = (evnt) => {
    setIsOpenDropdowns(evnt);
  };

  const [filters, setFilters] = useState<CommonFiltersProps | undefined>({ ids: [], query: '' });

  const { ids, query, ...definedFilters } = filters as CommonFiltersProps;

  const setFilter = (evnt) => {
    setFilters(evnt);
  };

  const definedFiltersCount = useMemo(
    () =>
      Object.values(definedFilters).filter((value) => Array.isArray(value) && value.length > 0)
        .length,
    [definedFilters]
  );

  const { title, isRadio, isOpen, disabled } = args;

  return (
    <FilterDropdown
      title={title}
      isRadio={isRadio}
      isOpen={isOpenDropdowns?.isOpenFilter || isOpen}
      setIsOpenDropdowns={setIsOpen!}
      filters={filters}
      definedFiltersCount={definedFiltersCount}
      filterOptions={filterOptions}
      setFilters={setFilter}
      disabled={disabled}
    />
  );
};

export const FilterDropdownButton: Story = {
  render: (args) => <FilterDropdownComponent {...args} />,
};

FilterDropdownButton.args = {
  title: 'Filter',
  isOpen: false,
};
