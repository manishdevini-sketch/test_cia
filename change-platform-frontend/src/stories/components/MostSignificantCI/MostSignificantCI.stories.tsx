import type { Meta, StoryObj } from '@storybook/react';
import { MostSignificantCI } from '@/stories/components/MostSignificantCI';

const meta = {
  title: 'Display/Most Significant Change Impacts',
  component: MostSignificantCI,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof MostSignificantCI>;

export default meta;
type Story = StoryObj<typeof MostSignificantCI>;

const mockData = {
  mostImpactedLevel03Data: {
    id: 'E4456EC7-43B4-48AA-81A8-2F130C797673',
    name: 'Cultural Awareness and Diversity Advocates Promoting Cross-Cultural Understanding in Business',
  },
  mostImpactedLevel04Data: {
    id: 'E4456EC7-43B4-48AA-81A8-2F130C797673',
    name: 'Cultural Awareness and Diversity Advocates Promoting Cross-Cultural Understanding in Business',
  },
  highestCICurrMonth: [
    {
      id: '62794771-31DC-43F7-BA2D-A67A4016B90F',
      name: 'Understanding the Ripple Effect: Analyzing Change Impact',
      projectId: '7A371E4C-DB0D-4325-8B9E-5B7745656C39',
      impactScore: 2.6666666666666665,
      impactCategory: 'Medium',
      finalScore: 96,
      riskScore: 16,
      riskCategory: 'High',
      impactStakeholderGroups: 1,
      estimatedNoOfEmployees: '2001-5000',
      plannedCommunicationCount: 0,
      assignedInterventionsCount: 0,
      mostImpactedSubCategory: 'Technology',
    },
    {
      id: '4EC578D2-3A57-4521-90EF-5DE20CF4BB27',
      name: 'Harnessing the Power of Change: Understanding Its Ripple Effects Across the Organization',
      projectId: '7A371E4C-DB0D-4325-8B9E-5B7745656C39',
      impactScore: 2.3333333333333335,
      impactCategory: 'Medium',
      finalScore: 28,
      riskScore: 9.333333333333334,
      riskCategory: 'Medium',
      impactStakeholderGroups: 1,
      estimatedNoOfEmployees: '51-100',
      plannedCommunicationCount: 3,
      assignedInterventionsCount: 0,
      mostImpactedSubCategory: 'People',
    },
    {
      id: '9BAA786C-AB42-4796-B107-45048101BC93',
      name: 'Mastering Organizational Transformation: Techniques to Accurately Assess the Impact of Change',
      projectId: '7A371E4C-DB0D-4325-8B9E-5B7745656C39',
      impactScore: 1.6666666666666667,
      impactCategory: 'Low',
      finalScore: 6.666666666666667,
      riskScore: 6.666666666666667,
      riskCategory: 'Medium',
      impactStakeholderGroups: 1,
      estimatedNoOfEmployees: '1-10',
      plannedCommunicationCount: 2,
      assignedInterventionsCount: 0,
      mostImpactedSubCategory: 'Process',
    },
    {
      id: 'AB4A71D3-7DDC-4236-AB0E-7F54314288E3',
      name: 'Mastering Change: How to Assess Its Impact',
      projectId: '7A371E4C-DB0D-4325-8B9E-5B7745656C39',
      impactScore: 1,
      impactCategory: 'Very Low',
      finalScore: 6,
      riskScore: 1,
      riskCategory: 'Low',
      impactStakeholderGroups: 2,
      estimatedNoOfEmployees: 'TBD,2001-5000',
      plannedCommunicationCount: 0,
      assignedInterventionsCount: 0,
      mostImpactedSubCategory: 'People',
    },
    {
      id: '7B521C65-ED37-4644-A430-79D558DA24EF',
      name: 'sferferff',
      projectId: '7A371E4C-DB0D-4325-8B9E-5B7745656C39',
      impactScore: 0.3333333333333333,
      impactCategory: 'Very Low',
      finalScore: 4,
      riskScore: 1.3333333333333333,
      riskCategory: 'Medium',
      impactStakeholderGroups: 1,
      estimatedNoOfEmployees: '51-100',
      plannedCommunicationCount: 0,
      assignedInterventionsCount: 1,
      mostImpactedSubCategory: 'Process',
    },
  ],
  mostImpactedCategoryCurrMonth: {
    name: 'Process',
    count: 6,
  },
};

export const Default: Story = {
  args: {
    data: mockData,
    // data: [],
  },
  render: (args) => <MostSignificantCI {...args} />,
};

export const NoImpactError: Story = {
  args: {
    data: mockData,
    noImpactError: true,
  },
  render: (args) => <MostSignificantCI {...args} />,
};

export const insufficientError: Story = {
  args: {
    data: mockData,
    hasSufficientData: true,
  },
  render: (args) => <MostSignificantCI {...args} />,
};

export const serverSideError: Story = {
  args: {
    data: mockData,
    serverSideError: true,
  },
  render: (args) => <MostSignificantCI {...args} />,
};

export const SkeletonLoading: Story = {
  args: {
    data: mockData,
    isSkeletonLoading: false,
  },
  render: (args) => <MostSignificantCI {...args} />,
};
