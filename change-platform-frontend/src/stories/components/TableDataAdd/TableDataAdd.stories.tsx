'use client';

// react
import React, { useState } from 'react';

// Storybook
import { StoryFn, Meta } from '@storybook/react';

// Components
import { ITableData, TableDataAdd, TableDataAddProps } from 'src/stories/components/TableDataAdd';

// mui
import { Grid } from '@mui/material';

export default {
  title: 'Table/TableDataAdd',
  component: TableDataAdd,
  parameters: {
    layout: 'centered',
    nextjs: { appDirectory: true },
  },
  tags: ['autodocs'],
} as Meta;

const Template: StoryFn<TableDataAddProps> = (args) => {
  const defaultItems = [
    {
      id: '1',
      text: 'Level 3',
      subtext: 'Level 1 / Level 2',
    },
    {
      id: '4',
      text: 'Location 2C',
      subtext: 'Location 2A / Location 2B',
    },
  ];

  const [items, setItems] = useState<ITableData[]>(defaultItems);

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
        <TableDataAdd
          {...args}
          items={items}
          handleRemoveItem={handleRemove}
          onButtonClick={onButtonClick}
        />
      </Grid>
    </Grid>
  );
};

export const Default = Template.bind({});
Default.args = {
  noDataText: 'A minimum of one location is needed per change impact.',
  buttonText: 'Add Location',
};

export const Error = Template.bind({});
Error.args = {
  noDataText: 'A minimum of one location is needed per change impact.',
  errorText: 'Please add a stakeholder to continue',
  buttonText: 'Add Location',
  isError: true,
};
