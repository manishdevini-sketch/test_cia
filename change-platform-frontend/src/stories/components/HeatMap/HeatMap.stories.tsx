// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import ToggleTextButton from 'src/stories/components/Button/ToggleTextButton';
import HeatMap from 'src/stories/components/HeatMap/HeatMap';
import { heatMap } from 'src/stories/components/HeatMap/HeatMap.data';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Graphs/HeatMap',
  component: HeatMap,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'left',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof HeatMap>;

export default meta;
type Story = StoryObj<typeof HeatMap>;

export const HeatMapExample: Story = {
  args: {},
  render: () => {
    const heatMapData = heatMap();

    return (
      <HeatMap
        title={
          <ToggleTextButton
            titles={['Stakeholder groups', 'Location']}
            icons={['ic:outline-people', 'material-symbols:map-outline']}
            activeIndex={0}
          />
        }
        colors={heatMapData.colors}
        colorFilterValues={heatMapData.colorFilterValues}
        tableHead={heatMapData.tableHead}
        tableRows={heatMapData.tableRows}
        styles={{
          table: {
            width: 'fit-content',
          },
          cells: {
            minWidth: '88px',
            width: '88px',
          },
          filterButton: {
            px: 0,
          },
          filterSx: {
            gap: 0,
          },
          formatCellTooltip: (val: number) =>
            `${(Math.floor(val - 1) + 0.01).toFixed(2)} - ${Math.ceil(val).toFixed(2)}`,
        }}
        sx={{
          width: 'fit-content',
        }}
      />
    );
  },
};

export const HeatMapHalfPage: Story = {
  args: {},
  render: () => {
    const heatMapData = heatMap();

    return (
      <HeatMap
        colors={heatMapData.colors}
        colorFilterValues={heatMapData.colorFilterValues}
        tableHead={heatMapData.tableHead}
        tableRows={heatMapData.tableRows}
        title="Heatmap"
        styles={{
          table: {
            minWidth: 'none',
          },
          labels: {
            last: {
              transform: 'rotate(-90deg) translate(-680%, 50%)',
              width: '10px',
              height: '150px',
              whiteSpace: 'nowrap',
            },
          },
          cells: {
            minWidth: '0px',
          },
          filterButton: {
            px: 0,
            fontSize: '12px',
          },
          filterSx: {
            gap: 1,
          },
        }}
        sx={{
          width: '50%',
        }}
      />
    );
  },
};
