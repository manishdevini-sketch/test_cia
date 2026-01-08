/* eslint-disable no-console */
'use client';

// react
import { useState } from 'react';

// storybook
import type { ArgTypes, Meta, StoryObj } from '@storybook/react';

// component
import { ChatSearchField } from '@/stories/components/SearchField/ChatSearchField';
import { ISelectProps } from '@/stories/components/Select/Select';

// static
import { programProjectDropdownOptions } from '@/stories/components/SearchField/ChatSearchField.data';

const meta: Meta<typeof ChatSearchField> = {
  title: 'Input/ChatSearchField',
  component: ChatSearchField,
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

type Story = StoryObj<typeof ChatSearchField>;

const StoryRender = ({ ...args }) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const handleSelectOnSelect = (value: string[]) => {
    setSelectedOptions(value);
    // eslint-disable-next-line no-console
    console.log('Select onSelect value:', value);
  };

  return (
    <ChatSearchField
      {...args}
      selectedOptions={selectedOptions}
      handleSelectOnSelect={handleSelectOnSelect}
      handleSearchSubmit={(e) => e.preventDefault()}
      handleSearchOnChange={(e) => e.target.value}
      handleSearchSelect={({ value, programName: _programName }) => {
        console.log('Value: ', value);
        console.log('Program Name: ', _programName);
      }}
    />
  );
};

export const DefaultSearchBar: Story = {
  args: {
    options: programProjectDropdownOptions,
    isProgram: true,
  },
  render: StoryRender,
};

export const ProgramSearchBar: Story = {
  args: {
    options: programProjectDropdownOptions,
    isProgram: true,
  },
  render: StoryRender,
};

export const ProjectSearchBar: Story = {
  args: {
    options: programProjectDropdownOptions,
    isProject: true,
  },
  render: StoryRender,
};
