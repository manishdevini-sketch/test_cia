'use-client';

// react
import { useState } from 'react';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import { TableListSearch } from 'src/stories/components/TableListSearch';

// redux
import { Provider, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { store } from 'src/redux/store';
import { updateActiveColumns } from 'src/redux/slices/changeImpact';

// types
import { ChangeImpactState, Filters } from 'src/@types/changeImpact';

const meta = {
  title: 'Table/TableListSearch',
  component: TableListSearch,
  decorators: [
    (Story) => (
      <Provider store={store}>
        <Story />
      </Provider>
    ),
  ],
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof TableListSearch>;

export default meta;
type Story = StoryObj<typeof TableListSearch>;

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

const DefaultTableListSearchComponent = (args) => {
  const { showManageImpact, showSearch } = args;

  const [isOpenDropdowns, updateIsDropdown] = useState({
    isOpenManageImpacts: false,
    isOpenFilter: false,
    isOpenAttribute: false,
  });

  const updateDropdown = (evnt) => {
    updateIsDropdown({ ...evnt });
  };

  const changeImpactState = useSelector((state: TRootState) => state.changeImpact);

  return (
    <TableListSearch<Filters, ChangeImpactState>
      updateActiveColumns={updateActiveColumns}
      onFiltersChange={undefined}
      showManageImpact={showManageImpact}
      filterOptions={filterOptions}
      state={changeImpactState}
      isOpenDropdowns={isOpenDropdowns}
      setIsOpenDropdowns={updateDropdown}
      showSearch={showSearch}
    />
  );
};

export const DefaultTableListSearch: Story = {
  render: (args) => <DefaultTableListSearchComponent {...args} />,
};

DefaultTableListSearch.args = {
  showManageImpact: true,
  showSearch: true,
};
