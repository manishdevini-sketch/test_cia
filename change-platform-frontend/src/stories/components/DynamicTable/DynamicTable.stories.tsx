// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import {
  DynamicTable,
  DynamicTableDataProps,
  DynamicTableProps,
} from 'src/stories/components/DynamicTable/DynamicTable';

// interface
const data1: DynamicTableDataProps[] = [
  {
    id: 'anvv',
    name: 'sgtitle',
    impactScoreScale: 'Medium',
    impactScore: 2.14,
    ciCount: 242,
    perception: 'Neutral',
  },
];

const table: DynamicTableProps = {
  tableHeaders: ['Stakeholder Group', 'Impacts', 'CIs', 'Perception'],
  tableData: data1,
};

const meta = {
  title: 'Table/DynamicTable',
  component: DynamicTable,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DynamicTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const CustomDynamicTable = () => (
  <DynamicTable tableHeaders={table.tableHeaders} tableData={table.tableData} />
);

export const Primary: Story = {
  render: () => <CustomDynamicTable />,
  args: {
    tableHeaders: table.tableHeaders,
    tableData: table.tableData,
  },
};
