// storybook
import type { Meta, StoryObj } from '@storybook/react';

// component
import { SectionTitle } from 'src/stories/components/SectionTitle/SectionTitle';
import StakeholderPerceptionInformationButton from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-stakeholder-perception)/StakeholderPerceptionInformationButton';

const meta: Meta = {
  title: 'Display/SectionTitle',
  component: SectionTitle,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const SectionTitleDefault: Story = (args) => <SectionTitle {...args} />;

SectionTitleDefault.args = {
  title: 'Welcome',
  subtitle:
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ',
};

export const SectionTitleWithTooltip: Story = (args) => <SectionTitle {...args} />;

SectionTitleWithTooltip.args = {
  title: 'Welcome',
  subtitle:
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ',
  tooltip: <StakeholderPerceptionInformationButton />,
};
