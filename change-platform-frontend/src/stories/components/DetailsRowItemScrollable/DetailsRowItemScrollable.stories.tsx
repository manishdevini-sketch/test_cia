// storybook
import type { Meta, StoryObj } from '@storybook/react';

// components
import DetailsRowItemScrollable from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

// mock
import {
  mockCommsStakeholdersPersonasDetailData,
  mockSGNoPersonaOrNoPerceptionsDetailData,
  mockSGPersonaPerceptionsDetailData,
} from 'src/_cmp_mock';

const meta = {
  title: 'Display/DetailsRowItemScrollable',
  component: DetailsRowItemScrollable,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DetailsRowItemScrollable>;

export default meta;

type Story = StoryObj<typeof DetailsRowItemScrollable>;

export const Default: Story = {
  args: {
    label: 'Stakeholder Groups and their Perception of Change',
    items: mockSGPersonaPerceptionsDetailData,
  },
};

export const LessThanFiveNotScrollable: Story = {
  args: {
    label: 'Stakeholder Groups and their Perception of Change',
    items: mockSGPersonaPerceptionsDetailData.slice(0, 3),
  },
};

export const CommsTwoColumns: Story = {
  args: {
    label: 'Stakeholder Groups',
    items: mockCommsStakeholdersPersonasDetailData,
  },
};

export const Loading: Story = {
  args: {
    label: 'Stakeholder Groups',
    items: [],
    isLoading: true,
  },
};

export const noItems: Story = {
  args: {
    label: 'Stakeholder Groups',
    items: [],
    isLoading: false,
  },
};

export const CIThreeColumnsNoPersonaData: Story = {
  args: {
    label: 'Stakeholder Groups',
    items: mockSGNoPersonaOrNoPerceptionsDetailData,
    isLoading: false,
  },
};
