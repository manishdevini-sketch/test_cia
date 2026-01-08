/* eslint-disable no-console */

'use client';

// react
import { useState } from 'react';

// storybook
import type { ArgTypes, Meta, StoryObj } from '@storybook/react';

// component
import { ChatResponseSearchField } from '@/stories/components/SearchField/ChatResponseSearchField';
import { ISelectProps } from '@/stories/components/Select/Select';

// static
import {
  options,
  programMockData,
  programProjectDropdownOptions,
  projectMockData,
} from '@/stories/components/SearchField/ChatSearchField.data';

const meta: Meta<typeof ChatResponseSearchField> = {
  title: 'Input/ChatResponseSearchField',
  component: ChatResponseSearchField,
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

type Story = StoryObj<typeof ChatResponseSearchField>;

const StoryRender = ({ ...args }) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const handleSelectOnSelect = (value: string[]) => {
    setSelectedOptions(value);
  };

  const handleButtonClick = (val) => {
    console.log('Project:', val.name);
    console.log('Program:', val.programName);
  };
  return (
    <ChatResponseSearchField
      {...args}
      handleClick={handleButtonClick}
      selectedOptions={selectedOptions}
      handleSelectOnSelect={handleSelectOnSelect}
      options={programProjectDropdownOptions}
      selectOptions={options}
      handleSearchSubmit={(e) => e.preventDefault()}
      handleSearchOnChange={(e) => e.target.value}
      handleSearchSelect={({ value, programName: _programName }) => {
        console.log('Value: ', value);
        console.log('Program Name:', _programName);
      }}
    />
  );
};

export const DefaultChatResponses: Story = {
  args: {
    isProgram: true,
    topFivePrograms: programMockData,
  },
  render: StoryRender,
};

export const ProgramChatResponse: Story = {
  args: {
    isProgram: true,
    topFivePrograms: programMockData,
  },
  render: StoryRender,
};

export const ProjectChatResponse: Story = {
  args: {
    isProject: true,
    topFiveProjects: projectMockData,
  },
  render: StoryRender,
};
