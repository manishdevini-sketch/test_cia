/* eslint-disable @typescript-eslint/no-explicit-any */
import type { StoryObj } from '@storybook/react';

// mui
import { Stack } from '@mui/material';

// components
import SummaryCard from '@/stories/components/SummaryCard/SummaryCard';

// constant
import { StatusEnum } from 'src/constants/commonValues';

const meta = {
  title: 'Card/SummaryCardComponent',
  component: SummaryCard,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    cardData: {
      control: {
        title: 'string',
        description: 'string',
        pillText: 'string',
      },
    },
    selected: 'boolean',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof SummaryCard>;

const defaultData: any = [
  {
    title: 'People',
    chipLabel: 'Very high | 4.42',
    status: StatusEnum.VeryHigh,
    chipColor: '#FFFFFF',
    bgColor: '#3D0099',
    impactsText: '80 impacts | XXX%',
    aIGenerated:
      'People has the highest influence on the project, especially in areas like culture and behavior, employee experience, and leadership. These subcategories are critical, as they significantly affect stakeholders such as HR and leadership teams, who are integral to driving change and ensuring employee engagement during the transformation.',
    handleCategoryClick: () => {},
    data: [
      {
        label: 'Governance',
        levelValue: 'Medium | 3.18',
        impactValue: '60 impacts | 60%',
        chipLabel: 'Medium | 3.18',
        status: StatusEnum.Medium,
      },
      {
        label: 'Operational model',
        levelValue: 'Medium | 3.18',
        impactValue: '60 impacts | 60%',
        chipLabel: 'Medium | 3.18',
        status: StatusEnum.Medium,
      },
      {
        label: 'Process procedures',
        levelValue: 'Medium | 3.18',
        impactValue: '60 impacts | 60%',
        chipLabel: 'Medium | 3.18',
        status: StatusEnum.Medium,
      },
    ],
  },
  {
    title: 'Process',
    chipLabel: 'Medium | 2.18',
    status: StatusEnum.Medium,
    chipColor: '#FFFFFF',
    impactsText: '80 impacts | XXX%',
    aIGenerated:
      'Process shows a moderate level of influence, particularly in governance, operational model, and process procedures. Stakeholders in operations and sustainability are experiencing noticeable challenges, as aspects like Sustainability and ways of working are still evolving, impacting their ability to maintain smooth, efficient processes.',
    handleCategoryClick: () => {},
    data: [
      {
        label: 'Culture and behaviour',
        levelValue: 'Very high | 5.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Very high | 4.42',
        status: StatusEnum.VeryHigh,
      },
      {
        label: 'Employee experience',
        levelValue: 'High | 4.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'High | 4.42',
        status: StatusEnum.High,
      },
      {
        label: 'Inclusion and diversity',
        levelValue: 'Medium | 3.30',
        impactValue: '70 impacts | 75%',
        chipLabel: 'Medium | 3.00',
        status: StatusEnum.Medium,
      },
      {
        label: 'Leadership',
        levelValue: 'Low | 2.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Low | 2.30',
        status: StatusEnum.Low,
      },
      {
        label: 'Learning skills',
        levelValue: 'Very Low | 1.30',
        impactValue: '80 impacts | 100%',
        chipLabel: 'Very Low | 1.42',
        status: StatusEnum.VeryLow,
      },
    ],
  },
  {
    title: 'Technology',
    chipLabel: 'Very Low | 0.67',
    status: StatusEnum.VeryLow,
    impactsText: '80 impacts | XXX%',
    aIGenerated:
      'In contrast, Technology has a relatively low impact. This highlights the need for more focus on areas like data analytics, security, and systems and platforms, which are critical for IT teams. These stakeholders are significantly impacted by the underdevelopment of the technological infrastructure, which is essential for integrating SAP systems with evolving business needs.',
    handleCategoryClick: () => {},
    data: [
      {
        label: 'Data analytics',
        levelValue: 'Low | 2.67',
        impactValue: '50 impacts | 50%',
        chipLabel: 'Low | 2.67',
        status: StatusEnum.Low,
      },
      {
        label: 'Security',
        levelValue: 'Low | 2.67',
        impactValue: '50 impacts | 50%',
        chipLabel: 'Low | 2.67',
        status: StatusEnum.Low,
      },
      {
        label: 'Systems and platforms',
        levelValue: 'Low | 2.67',
        impactValue: '50 impacts | 50%',
        chipLabel: 'Low | 2.67',
        status: StatusEnum.Low,
      },
    ],
  },
  {
    title: 'No Impact',
    chipLabel: 'No Impact ',
    status: StatusEnum.NoImpact,
    impactsText: '0 impacts | 0%',
    aIGenerated: 'No Impact',
    handleCategoryClick: () => {},
    data: [
      {
        label: 'Data analytics',
        levelValue: 'No Impact | 0',
        impactValue: '0 impacts | 0%',
        chipLabel: 'No Impact | 0',
        status: StatusEnum.NoImpact,
      },
    ],
  },
];

const SummaryCardList = () => (
  <Stack direction="row" justifyContent="space-between" sx={{ width: '1262px' }}>
    <SummaryCard
      data={defaultData}
      programId={1}
      projectId={1}
      overAllSummary={'consolidated text'}
      defaultCollapse
      onChangeCollapse={(val) => !val}
    />
  </Stack>
);

export const Default: Story = {
  args: defaultData[0],
  render: () => <SummaryCardList />,
};
