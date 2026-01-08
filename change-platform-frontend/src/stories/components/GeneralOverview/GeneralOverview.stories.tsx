import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import GeneralOverview from 'src/stories/components/GeneralOverview/GeneralOverview';
import { Grid } from '@mui/material';
import InputField from 'src/stories/components/InputField/InputField';
import { Field } from 'src/constants/projects';
import { Iconify } from 'src/stories/components/Iconify';
import { get } from 'lodash';

function getValue(number: number) {
  const value = { name: `test number ${number}`, value: number };
  return value;
}

const meta = {
  title: 'Display/GeneralOverview',
  component: GeneralOverview,
  tags: ['autodocs'],
} satisfies Meta<typeof GeneralOverview>;

const dividerData = {
  icon: <Iconify icon={'ic:outline-groups'} sx={{ width: '24px', height: '24px' }} />,
  title: 'General',
  value: '001',
  isRequired: true,
  showEditIcon: false,
  showInfoIcon: false,
  isErrorFree: true,
};

const selectFieldConfig = [
  {
    id: 'communication-status',
    name: 'communicationStatus',
    label: 'Communication status',
    options: [
      {
        id: '1',
        value: getValue(1),
        name: 'Not started',
      },
      {
        id: '2',
        value: getValue(2),
        name: 'In Progress',
      },
      {
        id: '3',
        value: getValue(3),
        name: 'Under-Review',
      },
      {
        id: '4',
        value: getValue(4),
        name: 'Sent for approval',
      },
      {
        id: '5',
        value: getValue(5),
        name: 'Completed',
      },
      {
        id: '6',
        value: get,
        name: 'Descoped',
      },
    ],
  },
  {
    id: 'channel-medium',
    name: 'channelMedium',
    label: 'Channel / Medium',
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
  },
  {
    id: 'content-event-type',
    name: 'contentEventType',
    label: 'Content / Event Type',
    options: [
      {
        id: '1',
        value: getValue(1),
        name: 'Event 1',
      },
      {
        id: '2',
        value: getValue(2),
        name: 'Event 2',
      },
      {
        id: '3',
        value: getValue(3),
        name: 'Event 3',
      },
    ],
  },
];

const textAreaConfig = [
  {
    id: 'summary',
    name: 'summary',
    label: 'Summary',
    characterLimit: 300,
    isEditable: true,
    hasError: false,
    maxWidth: 400,
  },
  {
    id: 'current-state',
    name: 'currentState',
    label: 'Current State',
    characterLimit: 250,
    isEditable: true,
    hasError: true,
    maxWidth: 400,
  },
  {
    id: 'future-state',
    name: 'futureState',
    label: 'Future State',
    characterLimit: 200,
    isEditable: false,
    hasError: false,
    maxWidth: 400,
  },
];

const textFieldConfig = [
  {
    id: 'lead',
    name: 'lead',
    label: 'Lead',
    placeholder: 'Enter the lead',
    characterLimit: 50,
    isRequired: false,
  },
  {
    id: 'sponsor',
    name: 'sponsor',
    label: 'Sponsor',
    placeholder: 'Enter the Sponsor',
    isRequired: true,
    characterLimit: 50,
  },
];

interface ISelectInitialState {
  communicationStatus: string;
  channelMedium: string[];
  contentEventType: string[];
}

interface ITextAreaInitialState {
  summary: string;
  currentState: string;
  futureState: string;
}

interface ITextFieldInitialState {
  lead: string;
  sponsor: string;
}

const selectInitialState = {
  communicationStatus: '',
  channelMedium: [],
  contentEventType: [],
};

const textAreaInitialState = {
  summary:
    'Lorem ipsum dolor, sit amet consectetur adipisicing elit. Dolorem vel amet provident doloribus, repudiandae tempora quaerat nisi nobis veritatis necessitatibus perspiciatis enim, omnis nesciunt earum explicabo. Non, voluptatibus quidem. Tempora numquam ab sequi eaque esse, repellat architecto',
  currentState: 'Lorem ipsum dolor sit amet.',
  futureState:
    'Lorem ipsum dolor, sit amet consectetur adipisicing elit. Dolorem vel amet provident doloribus, repudiandae tempora quaerat nisi nobis veritatis necessitatibus perspiciatis enim, omnis nesciunt earum explicabo. Non, voluptatibus quidem. Tempora numquam ab sequi eaque esse, repellat architecto maiores temporibus minima aspernatur perspiciatis vitae suscipit minus voluptatum distinctio sapiente sint non! Distinctio aliquid quam porro consectetur corporis enim natus quis et! Enim velit numquam ab expedita fugiat doloremque dolorum in temporibus distinctio assumenda molestias ratione sapiente, odio praesentium. Reiciendis sed temporibus aliquam eos commodi nam! Qui libero voluptate neque consequuntur, fugiat placeat aperiam, incidunt vitae porro atque nesciunt dolorem iure! Qui?',
};

const textFieldInitialState = {
  lead: '',
  sponsor: '',
};

export default meta;
type Story = StoryObj<typeof GeneralOverview>;

const CommonComponent = (props) => (
  <GeneralOverview {...props}>
    <Grid
      container
      pt={2}
      spacing={{ xs: 2, sm: 2, md: 3 }}
      direction={{ sm: 'column', md: 'row' }}
    >
      {props.children}
    </Grid>
  </GeneralOverview>
);

export const SelectFieldOverview: Story = {
  args: {
    ...dividerData,
  },
  render: (args) => {
    const [selectForm, setSelectForm] = useState<ISelectInitialState>(selectInitialState);

    const handleSelect = ({ value, name }) => {
      setSelectForm({ ...selectForm, [name]: value });
    };
    return (
      <CommonComponent {...args}>
        {selectFieldConfig.map((field) => (
          <Grid item xs={2} sm={4} md={4} key={field.id}>
            {/* <FormSelect
              id={field.id}
              name={field.name}
              label={field.label}
              onSelect={handleSelect}
              value={selectForm[field.name]}
              placeholder="Select"
              options={field.options}
            /> */}
          </Grid>
        ))}
      </CommonComponent>
    );
  },
};

export const TextAreaOverview: Story = {
  args: {
    ...dividerData,
  },
  render: (args) => {
    const [textAreaForm, setTextAreaForm] = useState<ITextAreaInitialState>(textAreaInitialState);

    const handleTextAreaForm = (e) => {
      const { name, value } = e.target;
      setTextAreaForm({ ...textAreaForm, [name]: value });
    };

    return (
      <CommonComponent {...args}>
        {textAreaConfig.map((field) => (
          <Grid item key={field.id} xs={2} sm={2} md={3}>
            <InputField
              keyName={field.label}
              label={field.label}
              name={field.name}
              isRequired
              value={textAreaForm[field.name]}
              onChange={handleTextAreaForm}
              placeholder="Enter description here"
              characterLimit={field.characterLimit}
              type={Field.TextArea}
              multiline
              isEditMode={field.isEditable}
              hasError={field.hasError}
              height={150}
              width={field.maxWidth}
            />
          </Grid>
        ))}
      </CommonComponent>
    );
  },
};

export const TextFieldOverview: Story = {
  args: {
    ...dividerData,
  },
  render: (args) => {
    const [textFieldForm, setTextFieldForm] =
      useState<ITextFieldInitialState>(textFieldInitialState);

    const handleTexFieldForm = (e) => {
      const { name, value } = e.target;
      setTextFieldForm({ ...textFieldForm, [name]: value });
    };

    return (
      <CommonComponent {...args}>
        {textFieldConfig.map((field) => (
          <Grid item xs={1} sm={2} md={4} key={field.id}>
            <InputField
              label={field.label}
              name={field.name}
              isRequired={field.isRequired}
              value={textFieldForm[field.name]}
              onChange={handleTexFieldForm}
              placeholder={field.placeholder}
              characterLimit={field.characterLimit}
              type={Field.TextField}
              sx={{ maxWidth: '340px' }}
            />
          </Grid>
        ))}
      </CommonComponent>
    );
  },
};
