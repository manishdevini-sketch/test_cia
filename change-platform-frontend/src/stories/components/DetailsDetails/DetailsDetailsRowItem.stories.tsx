import type { Meta, StoryObj } from '@storybook/react';
import { Grid } from '@mui/material';
import { DetailsDetailsRowItem } from 'src/stories/components/DetailsDetails/DetailsDetailsRowItem';

const meta: Meta = {
  title: 'Input/DetailsDetailsRowItem',
  component: DetailsDetailsRowItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const InSelectMode: Story = (args) => <DetailsDetailsRowItem {...args} />;

InSelectMode.args = {
  selectMode: true,
  columnTitle: 'Influence',
  isRequired: true,
  isEditMode: true,
  statusSelect: true,
  options: [
    {
      backgroundColor: '#DCDCDB',
      color: '#3B3944',
      id: '1',
      value: 'Not started',
      name: 'Not started',
    },
    {
      backgroundColor: '#A8DBFF',
      color: '#0044C0',
      id: '2',
      value: 'In Progress',
      name: 'In Progress',
    },
    {
      backgroundColor: '#DAEFF6',
      color: '#1A586B',
      id: '3',
      value: 'Under-Review',
      name: 'Under-Review',
    },
    {
      backgroundColor: '#E6DCFF',
      color: '#460073',
      id: '4',
      value: 'Sent for approval',
      name: 'Sent for approval',
    },
    {
      backgroundColor: '#C0FFC0',
      color: '#007B00',
      id: '5',
      value: 'Completed',
      name: 'Completed',
    },
    {
      backgroundColor: '#FFC9C0',
      color: '#610000',
      id: '6',
      value: 'Descoped',
      name: 'Descoped',
    },
  ],
};

function getValue(number: number) {
  const value = { name: `test number ${number}`, value: number };
  return value;
}

export const InMultiSelectMode: Story = (args) => <DetailsDetailsRowItem {...args} />;

InMultiSelectMode.args = {
  selectMode: false,
  multiSelectMode: true,
  columnTitle: 'Influence',
  isRequired: true,
  isEditMode: true,
  options: [
    { id: '1', value: getValue(1), name: 'Audio' },
    { id: '2', value: getValue(2), name: 'Video' },
    { id: '3', value: getValue(3), name: 'Presentation' },
    { id: '4', value: getValue(4), name: 'Article' },
    { id: '5', value: getValue(5), name: 'Announcement' },
    { id: '6', value: getValue(6), name: 'FAQ/job aid' },
    { id: '7', value: getValue(7), name: 'Newsletter' },
    { id: '8', value: getValue(8), name: '1:1 Meeting' },
    { id: '9', value: getValue(9), name: 'Small group meeting' },
    { id: '10', value: getValue(10), name: 'Townhall' },
    { id: '11', value: getValue(11), name: 'Other' },
  ],
};

export const InFreeTextMode: Story = (args) => <DetailsDetailsRowItem {...args} />;

InFreeTextMode.args = {
  freeTextMode: true,
  columnTitle: 'TGPS Link',
  isRequired: true,
  isEditMode: true,
  options: [],
};

export const MultipleRows: Story = (args) => (
  <Grid container>
    <DetailsDetailsRowItem
      columnTitle="Location"
      multiSelectMode="true"
      options={[
        { id: '1', value: getValue(1), name: 'Audio' },
        { id: '2', value: getValue(2), name: 'Video' },
        { id: '3', value: getValue(3), name: 'Presentation' },
        { id: '4', value: getValue(4), name: 'Article' },
        { id: '5', value: getValue(5), name: 'Announcement' },
        { id: '6', value: getValue(6), name: 'FAQ/job aid' },
        { id: '7', value: getValue(7), name: 'Newsletter' },
        { id: '8', value: getValue(8), name: '1:1 Meeting' },
        { id: '9', value: getValue(9), name: 'Small group meeting' },
        { id: '10', value: getValue(10), name: 'Townhall' },
        { id: '11', value: getValue(11), name: 'Other' },
      ]}
      {...args}
    />
    <DetailsDetailsRowItem
      columnTitle="Influence"
      selectMode="true"
      options={[
        {
          backgroundColor: '#E6DCFF',
          color: '#460073',
          id: '1',
          name: 'Low',
          value: 'low',
        },
        {
          backgroundColor: '#C0FFC0',
          color: '#007B00',
          id: '2',
          name: 'Medium',
          value: 'medium',
        },
        {
          backgroundColor: '#FFC9C0',
          color: '#610000',
          id: '3',
          name: 'High',
          value: 'high',
        },
      ]}
      {...args}
    />
    <DetailsDetailsRowItem
      columnTitle="Impact"
      selectMode="true"
      options={[
        {
          backgroundColor: '#DCDCDB',
          color: '#3B3944',
          id: '1',
          name: 'Low',
          value: 'low',
        },
        {
          backgroundColor: '#A8DBFF',
          color: '#0044C0',
          id: '2',
          name: 'Medium',
          value: 'medium',
        },
        {
          backgroundColor: '#DAEFF6',
          color: '#1A586B',
          id: '3',
          name: 'High',
          value: 'high',
        },
      ]}
      {...args}
    />
    <DetailsDetailsRowItem columnTitle="TGPS Link" freeTextMode="true" options={[]} {...args} />
  </Grid>
);

MultipleRows.args = {
  isRequired: true,
  isEditMode: true,
  statusSelect: true,
};
