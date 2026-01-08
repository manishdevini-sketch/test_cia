import type { Meta, StoryObj } from '@storybook/react';

// components
import { PlannedCommsAndEngagement } from 'src/stories/components/PlannedCommsAndEngagement/PlannedCommsAndEngagement';

// mock
import { plannedCommsAndEngagementData } from 'src/_cmp_mock';

const meta = {
  title: 'Graphs/PlannedCommsAndEngagement',
  component: PlannedCommsAndEngagement,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof PlannedCommsAndEngagement>;

export default meta;
type Story = StoryObj<typeof PlannedCommsAndEngagement>;

export const PlannedCommsAndEngagementExample: Story = {
  args: {
    chartData: {
      title: plannedCommsAndEngagementData.title,
      labels: plannedCommsAndEngagementData.labels,
      series: plannedCommsAndEngagementData.series,
    },
    chartProps: {
      axisFontSize: '10px',
      maxX: 100,
      showX: true,
      showY: true,
      showDataLabels: false,
      showGridX: true,
      showGridY: false,
      enableVerticalScroll: true,
      chartHeight: 450,
      xLabelSuffix: '',
    },
    sx: { width: '980px', height: '543px' },
    showNoData: false,
  },
};
