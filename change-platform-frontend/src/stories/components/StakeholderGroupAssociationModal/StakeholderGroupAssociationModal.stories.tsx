// storybook
import { StoryObj, Meta } from '@storybook/react';

// components
import { StakeholderGroupAssociationModal } from 'src/stories/components/StakeholderGroupAssociationModal/StakeholderGroupAssociationModal';

// redux
import { store } from 'src/redux/store';
import { Provider } from 'react-redux';
import { selectComponent } from 'src/_cmp_static/_select';

const meta: Meta = {
  title: 'Input/StakeholderGroupAssociationModal/StakeholderGroupAssociationModal',
  component: StakeholderGroupAssociationModal,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

const StoryRender = (args) => (
  <Provider store={store}>
    <StakeholderGroupAssociationModal {...args} />
  </Provider>
);

const options = Array.isArray(selectComponent.selectDetails.options)
  ? selectComponent.selectDetails.options
  : [];

export const Default: Story = {
  args: {
    open: true,
    setIsOpen: () => {},
    shgToReassign: options,
    associatedCIs: ['CI1', 'CI2', 'CI3', 'CI4', 'CI5'],
    associatedComms: [
      'Comms1',
      'Comms2',
      'Comms3',
      'Global/Intercontinental/Comprehensive Talent Resource Options Resource Options Resource Options ',
      'Comms5',
      'Comms 6',
      'Comms 7',
    ],
    deleteAllWithoutReassigning: () => {
      // eslint-disable-next-line no-alert
      alert('Delete without reassigning');
    },
    reassignAndDelete: () => {
      // eslint-disable-next-line no-alert
      alert('Reassign and delete stakeholder group');
    },
  },
  render: StoryRender,
};
