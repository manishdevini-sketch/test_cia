'use client';

// react
import React from 'react';

// storybook
import { StoryObj, Meta } from '@storybook/react';

// components
import { StakeholderGroupAssociationModalHeader } from 'src/stories/components/StakeholderGroupAssociationModal';

const meta: Meta = {
  title: 'Input/StakeholderGroupAssociationModal/StakeholderGroupAssociationModalHeader',
  component: StakeholderGroupAssociationModalHeader,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    leftHeading: 'Option 1',
    rightHeading: 'Option 2',
    leftDescription: (
      <div>
        Either select <strong>“Delete all without reassigning”</strong> below, to delete the
        stakeholder group. If you choose this option all the change impacts, and the communications
        associated to this stakeholder group will also be deleted. You cannot undo this action.
      </div>
    ),
    rightDescription:
      'Or select “Reassign and delete stakeholder group” below, to assign a new stakeholder group to the change impacts and communications, and then delete the current stakeholder group.',
  },
};
