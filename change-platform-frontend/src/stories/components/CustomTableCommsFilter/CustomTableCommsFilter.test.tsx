import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import {
  TableType,
  sortDirection,
  changeImpactStatuses,
  changeImapctstates,
  sortOrderAssertedInvention,
  riskColumns,
} from 'src/constants/commonValues';
import { CustomTableCommsFilter } from 'src/stories/components/CustomTableCommsFilter/CustomTableCommsFilter';
import { CommonItemProps } from 'src/@types/tableData';

// Prepare MUI theme
const theme = createTheme();

// Mock FilterPanel
jest.mock('src/stories/components/FilterPanel/FilterPanel', () => {
  type MockProps = {
    onApply: (selected: string[], list: string[]) => void;
    list: string[];
    defaultSelected: string[];
    columnName: string;
  };
  const MockPanel: React.FC<MockProps> = ({ onApply, list, defaultSelected, columnName }) => (
    <div>
      <div data-testid="panel-data">{JSON.stringify({ list, defaultSelected, columnName })}</div>
      <button data-testid="apply-btn" onClick={() => onApply(['selected'], list)}>
        Apply
      </button>
    </div>
  );
  return { __esModule: true, default: MockPanel };
});

// Mock formatDate
jest.mock('src/utils/formatTime', () => ({ formatDate: (s: string) => s }));

type TestItem = CommonItemProps & { [key: string]: any };

const renderFilter = (overrides: Partial<Record<string, any>> = {}) => {
  const defaultProps = {
    column: 'col',
    items: [] as TestItem[],
    tableEntireData: [] as TestItem[],
    filterColumnsAllValue: [] as string[][],
    filterData: [] as string[][],
    filterColumn: [] as string[],
    open: true,
    type: '',
    postToServer: jest.fn(),
    updateFilterValueIfRecordDeleted: jest.fn(),
    sortBy: '',
    sortDir: sortDirection.ASC,
  };
  return render(
    <ThemeProvider theme={theme}>
      <CustomTableCommsFilter<TestItem> {...defaultProps} {...overrides} />
    </ThemeProvider>
  );
};

describe('CustomTableCommsFilter Expanded Coverage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('splits and sorts owner (pipe separated)', async () => {
    renderFilter({
      column: 'owner',
      items: [{ id: '1', owner: 'Alice|Charlie|Bob' }],
      sortBy: 'owner',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['Alice', 'Bob', 'Charlie']);
    });
  });

  it('splits and sorts approver', async () => {
    renderFilter({
      column: 'approver',
      items: [{ id: '1', approver: 'Z|Y|X' }],
      sortBy: 'approver',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['X', 'Y', 'Z']);
    });
  });

  it('generic string sorts alphabetically', async () => {
    renderFilter({
      column: 'title',
      items: [
        { id: '1', title: 'delta' },
        { id: '2', title: 'alpha' },
      ],
      sortBy: 'title',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['alpha', 'delta']);
    });
  });

  it('number column sorts desc', async () => {
    renderFilter({
      column: 'numCommsPlanned',
      items: [
        { id: '1', numCommsPlanned: 5 },
        { id: '2', numCommsPlanned: 1 },
      ],
      sortBy: 'numCommsPlanned',
      sortDir: sortDirection.DESC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['5', '1']);
    });
  });

  it('date column ASC/DESC', async () => {
    renderFilter({
      column: 'date',
      items: [
        { id: '1', date: '2020-01-02' },
        { id: '2', date: '2020-01-01' },
      ],
      sortBy: 'date',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['2020-01-01', '2020-01-02']);
    });
    renderFilter({
      column: 'date',
      items: [
        { id: '1', date: '2020-01-02' },
        { id: '2', date: '2020-01-01' },
      ],
      sortBy: 'date',
      sortDir: sortDirection.DESC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['2020-01-02', '2020-01-01']);
    });
  });

  it('risk column logic', async () => {
    const col = 'riskLikelihood';
    expect(riskColumns).toContain(col);
    renderFilter({
      column: col,
      items: [
        { id: '1', riskLikelihood: 'High' },
        { id: '2', riskLikelihood: 'Low' },
      ],
      sortBy: col,
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['Low', 'High']);
    });
  });

  it('generic array sorts alphabetically', async () => {
    renderFilter({
      column: 'contentEventType',
      items: [{ id: '1', contentEventType: ['beta', 'alpha'] }],
      sortBy: 'contentEventType',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['alpha', 'beta']);
    });
  });

  it('assignedInterventions insertion order', async () => {
    renderFilter({
      column: 'assignedInterventions',
      items: [
        { id: '1', assignedInterventions: ['C', 'A'] },
        { id: '2', assignedInterventions: ['B'] },
      ],
      sortBy: 'assignedInterventions',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['C', 'A', 'B']);
    });
  });

  it('changeImpactStatus ordering', async () => {
    renderFilter({
      column: 'changeImpactStatus',
      items: [
        { id: '1', changeImpactStatus: ['Medium', 'High'] },
        { id: '2', changeImpactStatus: ['Low'] },
      ],
      sortBy: 'changeImpactStatus',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['Medium', 'High', 'Low']);
    });
  });

  it('changeImpactState ordering desc', async () => {
    renderFilter({
      column: 'changeImpactState',
      items: [{ id: '1', changeImpactState: ['StateB', 'StateA'] }],
      sortBy: 'changeImpactState',
      sortDir: sortDirection.DESC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['StateA', 'StateB']);
    });
  });

  it('noOfEmployees asc/desc', async () => {
    renderFilter({
      column: 'noOfEmployees',
      items: [
        { id: '1', noOfEmployees: '[11-50]' },
        { id: '2', noOfEmployees: '5001+' },
      ],
      sortBy: 'noOfEmployees',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['[11-50]', '5001+']);
    });
    renderFilter({
      column: 'noOfEmployees',
      items: [
        { id: '1', noOfEmployees: '[11-50]' },
        { id: '2', noOfEmployees: '5001+' },
      ],
      sortBy: 'noOfEmployees',
      sortDir: sortDirection.DESC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['5001+', '[11-50]']);
    });
  });

  it('objectArray tags returns hyphen', async () => {
    renderFilter({
      column: 'tags',
      items: [{ id: '1', tags: [{ name: 'X' }, { name: 'Y' }] }],
      sortBy: 'tags',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['—']);
    });
  });

  it('objectArray stakeholder type', async () => {
    renderFilter({
      column: 'persona',
      type: TableType.STAKEHOLDER,
      items: [
        { id: '1', persona: [{ name: 'P1' }] },
        { id: '2', persona: [{ name: 'P2' }] },
      ],
      sortBy: 'persona',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['P1', 'P2']);
    });
  });

  it('PersonaName splits comma and lists unique', async () => {
    renderFilter({
      column: 'PersonaName',
      items: [{ id: '1', PersonaName: 'A,B,C' }],
      sortBy: 'PersonaName',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list.sort()).toEqual(['A', 'B', 'C']);
    });
  });

  it('PersonaName with filterColumn returns filtered tableEntireData values', async () => {
    renderFilter({
      column: 'PersonaName',
      items: [{ id: '1', PersonaName: 'A,B' }],
      tableEntireData: [{ id: '2', PersonaName: 'X,Y' }],
      filterColumnsAllValue: [['X', 'Y']],
      filterData: [['X', 'Y']],
      filterColumn: ['PersonaName'],
      sortBy: 'PersonaName',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      const panels = screen.getAllByTestId('panel-data');
      const { list } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['X', 'Y']);
    });
  });

  it('filter deletion and defaultSelected', async () => {
    const updateMock = jest.fn();
    renderFilter({
      column: 'owner',
      items: [{ id: '1', owner: 'A' }],
      tableEntireData: [
        { id: '1', owner: 'A' },
        { id: '2', owner: 'B' },
      ],
      filterColumnsAllValue: [['A', 'B', 'C']],
      filterData: [['A', 'B', 'C']],
      filterColumn: ['owner'],
      updateFilterValueIfRecordDeleted: updateMock,
      sortBy: 'owner',
      sortDir: sortDirection.ASC,
    });
    await waitFor(() => {
      expect(updateMock).toHaveBeenCalledWith('owner', ['A', 'B'], ['A', 'B']);
      const panels = screen.getAllByTestId('panel-data');
      const { list, defaultSelected } = JSON.parse(panels[panels.length - 1].textContent || '{}');
      expect(list).toEqual(['A', 'B']);
      expect(defaultSelected).toEqual(['A', 'B']);
    });
  });

  it('postToServer triggers', () => {
    const postMock = jest.fn();
    renderFilter({ column: 'any', items: [], postToServer: postMock });
    fireEvent.click(screen.getByTestId('apply-btn'));
    expect(postMock).toHaveBeenCalledWith(['selected'], []);
  });
});
