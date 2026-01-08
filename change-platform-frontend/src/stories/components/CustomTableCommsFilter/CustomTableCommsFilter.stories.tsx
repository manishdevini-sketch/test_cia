import React from 'react';
import { Meta, StoryFn } from '@storybook/react';
import { CustomTableCommsFilter } from 'src/stories/components/CustomTableCommsFilter/CustomTableCommsFilter';
import { Item } from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';

export default {
  title: 'Components/CustomTableCommsFilter',
  component: CustomTableCommsFilter,
  parameters: {
    layout: 'centered',
    nextjs: { appDirectory: true },
  },
  argTypes: {
    column: {
      control: {
        type: 'select',
        options: [
          'title',
          'communicationStatus',
          'channelMedium',
          'owner',
          'senderOrganizer',
          'projectName',
          'approver',
          'priority',
          'engagement',
          'contentSources',
          'legalPOC',
          'internalExternal',
          'frequency',
          'communicationId',
          'date',
          'endDate',
          'contentEventType',
          'stakeholderGroups',
          'level03Ids',
          'level02Ids',
          'level01Ids',
          'locations',
          'location2Ids',
          'languages',
          'persona',
        ],
      },
    },
    open: { control: 'boolean' },
  },
} as Meta;

const Template: StoryFn = ({ column, items, open, postToServer, ...args }) => (
  <CustomTableCommsFilter
    column={column}
    items={items}
    open={open}
    filterColumnsAllValue={[]}
    filterColumn={[]}
    filterData={[]}
    postToServer={postToServer}
    {...args}
    sortBy=""
    sortDir="asc"
  />
);

export const Default = Template.bind({});
Default.args = {
  column: 'title',
  items: [
    {
      id: '1',
      title: 'Event A',
      communicationStatus: 'Active',
      channelMedium: 'Email',
      owner: 'John Doe',
      senderOrganizer: 'Jane Smith',
      projectName: 'Project Alpha',
      approver: 'Manager A',
      priority: 'High',
      engagement: 'Medium',
      contentSources: 'Internal',
      legalPOC: 'Legal A',
      internalExternal: 'Internal',
      frequency: 'Weekly',
      communicationId: '12345',
      date: '2024-12-01',
      endDate: '2024-12-05',
      contentEventType: ['Webinar'],
      stakeholderGroups: ['Group A', 'Group B'],
      level03Ids: ['ID1', 'ID2'],
      level02Ids: ['ID3', 'ID4'],
      level01Ids: ['ID5', 'ID6'],
      locations: ['Location A'],
      location2Ids: ['Location2 B'],
      languages: ['English'],
      persona: [{ name: 'John Doe' }],
    },
    {
      id: '2',
      title: 'Event B',
      communicationStatus: 'Inactive',
      channelMedium: 'SMS',
      owner: 'Jane Doe',
      senderOrganizer: 'John Smith',
      projectName: 'Project Beta',
      approver: 'Manager B',
      priority: 'Low',
      engagement: 'High',
      contentSources: 'External',
      legalPOC: 'Legal B',
      internalExternal: 'External',
      frequency: 'Monthly',
      communicationId: '67890',
      date: '2024-12-10',
      endDate: '2024-12-15',
      contentEventType: ['Conference'],
      stakeholderGroups: ['Group C', 'Group D'],
      level03Ids: ['ID7', 'ID8'],
      level02Ids: ['ID9', 'ID10'],
      level01Ids: ['ID11', 'ID12'],
      locations: ['Location B'],
      location2Ids: ['Location2 C'],
      languages: ['Spanish'],
      persona: [{ name: 'Jane Doe' }],
    },
  ],
  open: true,
  onToggle: (e: boolean) => console.log('Dropdown toggled:', e),
  postToServer: (data: Item[]) => console.log('Selected items:', data),
};
