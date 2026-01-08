// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import { PrioritizationGraph } from 'src/stories/components/StakeholderPrioritizationGraph/StakeholderPrioritizationGraph';

// mock
import { mockStakeholderPrioritizationData } from 'src/_cmp_mock';

const generateArgTypes = (prefix) => ({
  [`${prefix}x0`]: { control: { type: 'range', min: 0, max: 3, step: 0.01 } },
  [`${prefix}y0`]: { control: { type: 'range', min: 1, max: 3, step: 1 } },
  [`${prefix}z0`]: { control: { type: 'range', min: 0, max: 100, step: 10 } },
});

const generateInitialArgs = (data, prefix) => ({
  [`${prefix}x0`]: data[0].data[0].x,
  [`${prefix}y0`]: data[0].data[0].y,
  [`${prefix}z0`]: data[0].data[0].z,
});

const stakeholderArgTypes = generateArgTypes('stakeholder');
const personaArgTypes = generateArgTypes('persona');

const meta = {
  title: 'Graphs/StakeholderPrioritization',
  component: PrioritizationGraph,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
    layout: 'left',
  },
  tags: ['autodocs'],
  argTypes: {
    ...stakeholderArgTypes,
    ...personaArgTypes,
  },
} satisfies Meta<typeof PrioritizationGraph>;

export default meta;
type Story = StoryObj<typeof PrioritizationGraph>;

export const PrioritizationGraphStory: Story = (args) => {
  const { stakeholderGroups, impactCategorySelection, showNoData, showNoDataMatch, ...restArgs } =
    args;

  const updateFirstDataPoint = (data, prefix) =>
    data.map((item, index) => ({
      ...item,
      data: item.data.map((point, pointIndex) => ({
        ...point,
        ...(index === 0 && pointIndex === 0
          ? {
              x: restArgs[`${prefix}x0`],
              y: restArgs[`${prefix}y0`],
              z: restArgs[`${prefix}z0`],
            }
          : {}),
      })),
    }));

  const updatedStakeholderData = updateFirstDataPoint(
    mockStakeholderPrioritizationData.chartDataStakeholder,
    'stakeholder'
  );
  const updatedPersonaData = updateFirstDataPoint(
    mockStakeholderPrioritizationData.chartDataPersona,
    'persona'
  );

  return (
    <PrioritizationGraph
      stakeholderGroups={stakeholderGroups}
      impactCategorySelection={impactCategorySelection}
      showNoData={showNoData}
      stakeholderData={updatedStakeholderData}
      personasData={updatedPersonaData}
      programId={''}
      projectId={''}
      showNoDataMatch={showNoDataMatch}
    />
  );
};

PrioritizationGraphStory.args = {
  ...generateInitialArgs(mockStakeholderPrioritizationData.chartDataStakeholder, 'stakeholder'),
  ...generateInitialArgs(mockStakeholderPrioritizationData.chartDataPersona, 'persona'),
  stakeholderGroups: mockStakeholderPrioritizationData.stakeholderGroups,
  impactCategorySelection: [],
  showNoData: false,
};
