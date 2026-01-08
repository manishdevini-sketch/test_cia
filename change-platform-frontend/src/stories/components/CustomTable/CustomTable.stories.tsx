/* eslint-disable no-alert */
import type { Meta, StoryObj } from '@storybook/react';

// hooks
import useSearch from 'src/hooks/useSearch';
import { useSelection } from 'src/hooks/useSelection';

// components
import { CustomTable } from 'src/stories/components/CustomTable/CustomTable';

// types
import { Filters, StakeholderState } from 'src/@types/stakeholder';
import { ChangeImpactState } from 'src/@types/changeImpact';
import { ChangeImpactTableData } from 'src/validator/change-impacts';
import { Stakeholder } from 'src/validator/stakeholder';

// redux
import { Provider, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { store } from 'src/redux/store';

// sections
import { useChangeImpactsIds } from '@/[projectId]/change-impacts-analysis/(ci-table)/ChangeImpactsTable';
import { cellStylesStakeholder } from '@/[projectId]/stakeholder-analysis/(stakeholder-table)/TableStyles';
import { cellStylesChangeImpact } from '@/[projectId]/change-impacts-analysis/(ci-table)/TableStyles';

// mock
import { ciFallbackTable } from 'src/_cmp_mock';

const meta = {
  title: 'Table/CustomTable',
  component: CustomTable,
  argTypes: {
    showAttributesInfo: { control: { type: 'boolean' } },
  },
  decorators: [
    (Story) => (
      <Provider store={store}>
        <Story />
      </Provider>
    ),
  ],
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof CustomTable>;

export default meta;

interface Props {
  showAttributesInfo?: boolean;
}

const CustomTableStakeholder = ({ showAttributesInfo }: Props) => {
  const stakeholderSearch = useSearch<Filters>();
  const stakeholderState = useSelector((state: TRootState) => state.stakeholder);
  const { page, rowsPerPage } = stakeholderSearch.state;
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  return (
    <CustomTable<Stakeholder, StakeholderState>
      count={stakeholderState.stakeholderTable.length}
      items={stakeholderSearch.applySorting(
        stakeholderState.stakeholderTable?.slice(startIndex, endIndex)
      )}
      state={stakeholderState}
      showEditButtons={false}
      onPageChange={stakeholderSearch.handlePageChange}
      onRowsPerPageChange={stakeholderSearch.handleRowsPerPageChange}
      onSortChange={stakeholderSearch.handleSortChange}
      sortBy={stakeholderSearch.state.sortBy}
      sortDir={stakeholderSearch.state.sortDir}
      page={stakeholderSearch.state.page}
      showAttributesInfo={showAttributesInfo}
      rowsPerPage={stakeholderSearch.state.rowsPerPage}
      cellStyles={cellStylesStakeholder()}
      showResultPerPage
    />
  );
};

const CustomTableChangeImpact = ({ showAttributesInfo }: Props) => {
  const changeImpactsSearch = useSearch<Filters>();
  const changeImpactState = useSelector((state: TRootState) => state.changeImpact);
  const changeImpactsIds = useChangeImpactsIds(changeImpactState.changeImpactTable || []);
  const changeImpactsSelection = useSelection<string>(changeImpactsIds);

  const { page, rowsPerPage } = changeImpactsSearch.state;
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  return (
    <CustomTable<ChangeImpactTableData, ChangeImpactState>
      count={changeImpactState.changeImpactTable?.length ?? 0}
      items={changeImpactsSearch.applySorting(ciFallbackTable?.slice(startIndex, endIndex))}
      state={changeImpactState}
      onDeselectOne={changeImpactsSelection.handleDeselectOne}
      onSelectOne={changeImpactsSelection.handleSelectOne}
      onSortChange={changeImpactsSearch.handleSortChange}
      onDeleteSelected={() => {
        alert('Clicked to delete');
      }}
      onPageChange={changeImpactsSearch.handlePageChange}
      onRowsPerPageChange={changeImpactsSearch.handleRowsPerPageChange}
      sortBy={changeImpactsSearch.state.sortBy}
      sortDir={changeImpactsSearch.state.sortDir}
      page={changeImpactsSearch.state.page}
      rowsPerPage={changeImpactsSearch.state.rowsPerPage}
      selected={changeImpactsSelection.selected}
      showAttributesInfo={showAttributesInfo}
      showPagination={false}
      cellStyles={cellStylesChangeImpact()}
      showResultPerPage
    />
  );
};

type Story = StoryObj<typeof CustomTable>;

export const StakeholderTable: Story = {
  render: (args) => <CustomTableStakeholder {...args} />,
};

export const ChangeImpactTable: Story = {
  render: (args) => <CustomTableChangeImpact {...args} />,
};
