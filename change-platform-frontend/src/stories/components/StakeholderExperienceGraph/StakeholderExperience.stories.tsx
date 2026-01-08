// react
import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

// components
import { ExperienceGraph, IDataProps } from 'src/stories/components/StakeholderExperienceGraph';

// mock
import { experienceGraph } from 'src/_cmp_mock';

const meta: Meta = {
  title: 'Graphs/StakeholderExperience',
  component: ExperienceGraph,
  parameters: {
    layout: 'left',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ExperienceGraph>;

export default meta;

type Story = StoryObj<typeof ExperienceGraph>;

export const ExperienceGraphStory: Story = (args: { data: IDataProps }) => (
  <ExperienceGraph {...args} />
);

ExperienceGraphStory.args = {
  data: {
    title: experienceGraph.title,
    yAxisLabels: experienceGraph.yAxisLabels,
    trend: experienceGraph.trend,
    overallScore: experienceGraph.overallScore,
    months: experienceGraph.months,
    years: experienceGraph.years,
    mostAffectedMonthSeries: experienceGraph.mostAffectedMonthSeries,
    remainingMonthSeries: experienceGraph.remainingMonthSeries,
    mostAffectedYearSeries: experienceGraph.mostAffectedYearSeries,
    remainingYearSeries: experienceGraph.remainingYearSeries,
  },
};
