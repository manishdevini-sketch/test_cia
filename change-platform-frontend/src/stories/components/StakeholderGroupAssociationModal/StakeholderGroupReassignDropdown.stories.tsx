// storybook
import { StoryObj, Meta } from '@storybook/react';

// components
import StakeholderGroupReassignDropdown from 'src/stories/components/StakeholderGroupAssociationModal/StakeholderGroupReassignDropdown';

// static
import { selectComponent } from 'src/_cmp_static/_select';

const meta: Meta = {
  title: 'Input/StakeholderGroupAssociationModal/StakeholderGroupReassignDropdown',
  component: StakeholderGroupReassignDropdown,
  parameters: {
    layout: 'centered',
  },
} as Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const options = Array.isArray(selectComponent.selectDetails.options)
  ? selectComponent.selectDetails.options
  : [];

export const Default: Story = {
  args: {
    header: 'Current stakeholder group',
    subHeader: 'Stakeholder group name',
    options,
  },
};
