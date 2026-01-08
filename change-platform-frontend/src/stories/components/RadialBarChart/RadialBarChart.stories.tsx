import type { Meta, StoryObj } from '@storybook/react';
import { RadialBarChart } from 'src/stories/components/RadialBarChart';
import { useTheme } from '@mui/material';

const meta = {
  title: 'Graphs/RadialBarChart',
  component: RadialBarChart,
  tags: ['autodocs'],
} satisfies Meta<typeof RadialBarChart>;

export default meta;
type Story = StoryObj<typeof RadialBarChart>;

export const DefaultRadialBar: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const theme = useTheme();
    return (
      <RadialBarChart
        chartData={[
          { label: 'In Person', value: 70 },
          { label: 'Email', value: 50 },
          { label: 'Virtual', value: 65 },
          { label: 'Multi Channel', value: 30 },
        ]}
        chartColors={[
          theme.newPalette.teal[60],
          theme.newPalette.purple[40],
          theme.newPalette.purple[70],
          theme.newPalette.teal[40],
        ]}
        centerValue={0}
      />
    );
  },
};
