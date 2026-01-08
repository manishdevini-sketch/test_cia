import type { Meta, StoryObj } from '@storybook/react';
// mock
import { mockCIStakeholderPerceptionData } from 'src/_cmp_mock';

// components
import { CIStakeholderPerceptionGraph } from 'src/stories/components/CIStakeholderPerception/CIStakeholderPerceptionGraph';

const meta = {
  title: 'Graphs/CIStakeholderPerception/CIStakeholderPerceptionGraph',
  component: CIStakeholderPerceptionGraph,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof CIStakeholderPerceptionGraph>;

export default meta;
type Story = StoryObj<typeof CIStakeholderPerceptionGraph>;

const stakeholderPerceptionData = mockCIStakeholderPerceptionData;

export const StakeholderPerceptionGraph: Story = {
  args: {
    chartData: {
      labels: stakeholderPerceptionData?.labels || [],
      series: stakeholderPerceptionData?.series || [],
    },
    chartProps: {
      axisFontSize: '10px',
      axisFontColor: '#4F4B53',
      chartBackgroundColor: '#F5F5F5',
      chartScrollThumbColor: '#DCDCDB',
      maxX: 100,
      showX: true,
      showY: true,
      showDataLabels: false,
      showGridX: true,
      showGridY: false,
      enableVerticalScroll: true,
      chartHeight: 450,
      legendLocation: 'bottom',
      legendHAlign: 'center',
      xLabelSuffix: '%',
      legendOffSetX: 135,
    },
    sx: { width: '980px', height: '543px', backgroundColor: '#F5F5F5', borderRadius: '32px' },
    showNoData: false,
  },
};
