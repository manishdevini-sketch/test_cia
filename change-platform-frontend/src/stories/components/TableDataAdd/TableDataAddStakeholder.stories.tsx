'use client';

// React
import React, { useState } from 'react';

// Storybook
import { StoryFn, Meta } from '@storybook/react';

// Components
import {
  ITableData,
  TableDataAddStakeholder,
  TableDataAddStakeholderProps,
} from 'src/stories/components/TableDataAdd';

// mui
import { Grid } from '@mui/material';

export default {
  title: 'Table/TableDataAdd/TableDataAddStakeholder',
  component: TableDataAddStakeholder,
  parameters: {
    layout: 'centered',
    nextjs: { appDirectory: true },
  },
  tags: ['autodocs'],
} as Meta;

const defaultItems = [
  {
    id: '1',
    text: 'Operations Risk and Compliance - (Sending Entity) - Operations (Future Enterprise)',
    subtext: 'Organization / Business Area / Sub-business Area /',
  },
  {
    id: '2',
    text: 'Stakeholder 2',
    subtext: 'Organization / Business Area / Sub-business Area /',
    personaText: ['Analyst'],
  },
  {
    id: '3',
    text: 'Operations Risk and Compliance - (Sending Entity) - Operations (Future Enterprise)',
    subtext: 'Organization / Business Area / Sub-business Area /',
  },
  {
    id: '4',
    text: 'Stakeholder 2',
    subtext: 'Organization / Business Area / Sub-business Area /',
    personaText: ['Analyst'],
  },
  {
    id: '5',
    text: 'Operations Risk and Compliance - (Sending Entity) - Operations (Future Enterprise)',
    subtext: 'Organization / Business Area / Sub-business Area /',
  },
  {
    id: '6',
    text: 'Stakeholder 2',
    subtext: 'Organization / Business Area / Sub-business Area /',
    personaText: ['Analyst'],
  },
  {
    id: '7',
    text: 'Operations Risk and Compliance - (Sending Entity) - Operations (Future Enterprise)',
    subtext: 'Organization / Business Area / Sub-business Area /',
  },
  {
    id: '8',
    text: 'Stakeholder 2',
    subtext: 'Organization / Business Area / Sub-business Area /',
    personaText: ['Analyst'],
  },
];

const selectOptions = [
  {
    backgroundColor: '#DCDCDB',
    color: '#3B3944',
    id: '1',
    name: 'Option 1',
    value: 'Option 1',
  },
  {
    backgroundColor: '#A8DBFF',
    color: '#0044C0',
    id: '2',
    name: 'Charlie Option 2',
    value: 'Option 2',
  },
  {
    backgroundColor: '#DAEFF6',
    color: '#1A586B',
    id: '3',
    name: 'This project with an extra long title that should force the megamenu to display elipsis',
    value: 'Option 3',
  },
  {
    backgroundColor: '#E6DCFF',
    color: '#460073',
    id: '4',
    name: 'Alpha Option 4',
    value: 'Option 4',
  },
  {
    backgroundColor: '#C0FFC0',
    color: '#007B00',
    id: '5',
    name: 'Beta Option 5',
    value: 'Option 5',
  },
  {
    backgroundColor: '#FFC9C0',
    color: '#610000',
    id: '6',
    name: 'Option 6',
    value: 'Option 6',
  },
];

const alreadySelectedValues = {
  '1': ['Option 1'],
  '2': ['Option 2'],
};

const Template: StoryFn<TableDataAddStakeholderProps> = (args) => {
  const [items, setItems] = useState<ITableData[]>(defaultItems.slice(0, 2));

  const [selectedValues, setSelectedValues] = useState<{ [key: string]: string[] }>(
    alreadySelectedValues
  );

  const handleSelect = (item: ITableData, selectedValue: string | string[]) => {
    setSelectedValues((prevValues) => ({
      ...prevValues,
      [item.id]: Array.isArray(selectedValue) ? selectedValue : [selectedValue],
    }));
  };

  const handleRemove = (item) => {
    setItems((prevItems) => prevItems.filter((prevItem) => prevItem !== item));
  };
  const onButtonClick = () => {
    const randId = crypto.randomUUID();
    const randIndex = Math.floor(Math.random() * defaultItems.length);
    setItems((prevItems) => [
      ...prevItems,
      {
        ...defaultItems[randIndex],
        id: randId,
      },
    ]);
  };
  return (
    <Grid container width={'850px'}>
      <Grid item xs={12}>
        <TableDataAddStakeholder
          {...args}
          items={items}
          handleRemoveItem={handleRemove}
          onButtonClick={onButtonClick}
          onChange={handleSelect}
          selectedValues={selectedValues}
        />
      </Grid>
    </Grid>
  );
};

export const Default = Template.bind({});
Default.args = {
  noDataText: 'A minimum of one stakeholder is needed per change impact.',
  buttonText: 'Add stakeholder group',
  selectOptions,
};

export const Error = Template.bind({});
Error.args = {
  noDataText: 'A minimum of one stakeholder is needed per change impact.',
  errorText: 'Please add a stakeholder to continue',
  buttonText: 'Add stakeholder group',
  isError: true,
  selectOptions,
};

export const NoSelect = Template.bind({});
NoSelect.args = {
  noDataText: 'A minimum of one stakeholder is needed per change impact.',
  errorText: 'Please add a stakeholder to continue',
  buttonText: 'Add stakeholder group',
  selectOptions: [],
};
