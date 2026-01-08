/* eslint-disable react-hooks/rules-of-hooks */
// mui
import { SortDirection } from '@mui/material';

// storybook
import type { Meta, StoryObj } from '@storybook/react';

// react
import { useState } from 'react';

// components
import SearchAndFilters, {
  Filter,
  Focus,
} from 'src/stories/components/SearchAndFilters/SearchAndFilters';

// utils
import applySort from 'src/utils/applySort';
import { ProjectOverviewArray } from 'src/validator/project';
import { RiskLevel, Status } from 'src/constants/projects';

const meta = {
  title: 'Input/SearchAndFilters',
  component: SearchAndFilters,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof SearchAndFilters>;

export default meta;
type Story = StoryObj<typeof SearchAndFilters>;

export const Default: Story = {
  args: {},
  render: () => {
    const [filters, setFilters] = useState<Filter>({ status: [], stakeholderGroup: [] });
    const [focus, setFocus] = useState<Focus>(Focus.None);
    const [activeProjects, setActiveProjects] = useState<ProjectOverviewArray>([
      {
        id: '4CEA6E1E-AB22-4E8E-ACF0-D39A401AB693',
        title: 'Security and Compliance',
        description:
          'Fortify the organizations cybersecurity posture, ensure adherence to regulatory standards, and safeguard sensitive data.',
        riskLevel: RiskLevel.Medium,
        percentCompleted: 28,
        status: Status.InProgress,
        modifiedOn: '2023-11-09',
      },
      {
        id: '9379F6D6-DABE-4FFF-A9A4-CCA9B83C2788',
        title: 'Cost Optimization',
        description: 'test',
        riskLevel: RiskLevel.Medium,
        percentCompleted: 0,
        status: Status.InProgress,
        modifiedOn: '2023-11-09',
      },
      {
        id: '1E9A6B04-31BB-4EA4-8941-2958FE6B8C30',
        title: 'Leadership Nodes Optimization',
        description: 'lno',
        riskLevel: RiskLevel.Low,
        percentCompleted: 0,
        status: Status.InProgress,
        modifiedOn: '2023-11-09',
      },
      {
        id: '0D640685-8498-4704-A1C0-021E2693A705',
        title: 'S&C Reinvention',
        description: null,
        riskLevel: RiskLevel.Low,
        percentCompleted: 0,
        status: Status.InProgress,
        modifiedOn: '2023-11-09',
      },
      {
        id: '92DBDB72-FB83-47E4-A61E-DB3E3B194D9B',
        title: 'Technology Transformation (Tech Model Evolution)',
        description: null,
        riskLevel: RiskLevel.Medium,
        percentCompleted: 0,
        status: Status.InProgress,
        modifiedOn: '2023-11-09',
      },
      {
        id: 'DAEF0085-16A5-4B03-9F9F-DD8D76748E81',
        title: 'Integrated Talent Planning',
        description: null,
        riskLevel: RiskLevel.Low,
        percentCompleted: 0,
        status: Status.InProgress,
        modifiedOn: '2023-11-09',
      },
      {
        id: 'E7852951-AF3C-41AD-B493-702E8EBF1AB7',
        title: 'USTEST001',
        description: 'Test calc',
        riskLevel: RiskLevel.Medium,
        percentCompleted: 0,
        status: Status.InProgress,
        modifiedOn: '2023-12-28',
      },
      {
        id: '14C02BF9-ABF8-4458-84BC-4D7020054C71',
        title: 'USINSEpr001',
        description: null,
        riskLevel: RiskLevel.Low,
        percentCompleted: 0,
        status: Status.InProgress,
        modifiedOn: '2024-02-16',
      },
    ]);

    return (
      <SearchAndFilters
        filters={filters}
        setFilters={setFilters}
        focus={focus}
        setFocus={setFocus}
        applySort={(columntitle: string, sortDir: SortDirection) => {
          setActiveProjects(applySort(activeProjects, columntitle, sortDir));
        }}
      />
    );
  },
};
