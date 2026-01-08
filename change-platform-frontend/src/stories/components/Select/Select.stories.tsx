'use client';

// react
import { useState } from 'react';

// storybook
import { ArgTypes, Meta, StoryFn } from '@storybook/react';

// component
import { ISelectProps, SelectComponent } from 'src/stories/components/Select/Select';

// static
import { selectComponent } from 'src/_cmp_static/_select';

const meta: Meta<typeof SelectComponent> = {
  title: 'Input/Select',
  component: SelectComponent,
  parameters: {
    layout: 'centered',
    nextjs: { appDirectory: true },
  },
  argTypes: {
    value: {
      control: {
        type: 'array',
      },
    },
  } as unknown as Partial<ArgTypes<ISelectProps>>,
  tags: ['autodocs'],
};

export default meta;

const useSelect = (initialValue: string[] = []) => {
  const [value, setValue] = useState<string[]>(initialValue);
  const handleSelect = (selectedValue: string | string[]) => {
    setValue(Array.isArray(selectedValue) ? selectedValue : [selectedValue]);
  };
  return { value, handleSelect };
};

const Template: StoryFn = ({ value = [], ...args }) => {
  const { value: selectedValue, handleSelect } = useSelect(value);
  const options = Array.isArray(selectComponent.selectDetails.options)
    ? selectComponent.selectDetails.options
    : [];
  return (
    <SelectComponent
      width={340}
      height={48}
      multiple={false}
      options={options}
      {...args}
      value={selectedValue}
      titleText="Title"
      onSelect={handleSelect}
    />
  );
};

export const Default = Template.bind({});
Default.args = {
  width: 340,
  height: 48,
  isEditMode: true,
  isRequired: true,
  hasError: false,
  options: selectComponent.selectDetails.options,
  helperText: 'Possible hint text',
  enableTooltip: true,
  value: [],
};

export const Enabled = Template.bind({});
Enabled.args = {
  ...Default.args,
  value: ['Option 1'],
  helperText: 'Possible hint text',
};

export const Disabled = Template.bind({});
Disabled.args = {
  ...Default.args,
  isDisabled: true,
};

export const SelectWithTruncatedAndTooltip = Template.bind({});
SelectWithTruncatedAndTooltip.args = {
  ...Default.args,
  value: [
    'This project with an extra long title that should force the megamenu to display elipsis and clamp it down to a specific number of lines so that the text does not overflow',
  ],
};

export const SelectWithError = Template.bind({});
SelectWithError.args = {
  ...Default.args,
  hasError: true,
};

export const SelectWithErrorSelected = Template.bind({});
SelectWithErrorSelected.args = {
  ...Default.args,
  hasError: true,
  isErrorSelected: true,
  value: ['Option 1'],
};

export const ViewOnly = Template.bind({});
ViewOnly.args = {
  ...Default.args,
  isEditMode: false,
  helperText: '',
};

export const ViewWithValue = Template.bind({});
ViewWithValue.args = {
  ...Default.args,
  isEditMode: false,
  value: ['Option 1'],
  helperText: '',
};

export const SingleSelectWithStatus = Template.bind({});
SingleSelectWithStatus.args = {
  ...Default.args,
  statusMode: true,
  value: '',
};

export const MultiSelect = Template.bind({});
MultiSelect.args = {
  ...Default.args,
  multiple: true,
  value: [],
};

export const MultiSelectWithSearchBar = Template.bind({});
MultiSelectWithSearchBar.args = {
  ...Default.args,
  multiple: true,
  value: [],
  showSearchBar: true,
};

export const SingleSelectWithSearchBar = Template.bind({});
SingleSelectWithSearchBar.args = {
  ...Default.args,
  statusMode: true,
  value: '',
  showSearchBar: true,
};
