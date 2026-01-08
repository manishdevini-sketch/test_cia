// storybook
import { Meta, StoryFn } from '@storybook/react';

// components
import StakeholderGroupUniqueAssociations from 'src/stories/components/StakeholderGroupAssociationModal/StakeholderGroupUniqueAssociations';

const meta: Meta = {
  title: 'Input/StakeholderGroupAssociationModal/StakeholderGroupUniqueAssociations',
  component: StakeholderGroupUniqueAssociations,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
} as Meta;

export default meta;

const Template: StoryFn = ({ ...args }) => (
  <StakeholderGroupUniqueAssociations
    header={args.header}
    ciOptions={args.ciOptions}
    commsOptions={args.ciOptions}
  />
);
export const Default = Template.bind({});

Default.args = {
  header: 'Unique associations to: ',
  ciOptions: ['CI1', 'CI2', 'CI3', 'CI4', 'CI5'],
  commsOptions: ['Comms1', 'Comms2', 'Comms3', 'Comms4', 'Comms5'],
};
