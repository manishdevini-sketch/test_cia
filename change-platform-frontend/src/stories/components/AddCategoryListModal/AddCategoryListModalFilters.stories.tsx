'use client';

// react
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

// components
import AddCategoryListModalFilters, {
  Filter,
  FilterOption,
  FilterOptionTypes,
  AddCategoryListModalFiltersProps,
} from 'src/stories/components/AddCategoryListModal/AddCategoryListModalFilters';

// types
import { IOption } from 'src/@types/option';

const meta: Meta<typeof AddCategoryListModalFilters> = {
  title: 'Input/AddCategoryListModal/Filters',
  component: AddCategoryListModalFilters,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof AddCategoryListModalFilters>;

const mockOptions: IOption[] = [
  { id: '0', name: 'Option 1', value: 'option1' },
  { id: '1', name: 'Option 2', value: 'option2' },
  { id: '2', name: 'Option 3', value: 'option3' },
];

const filterCategoriesMockOption: IOption[] = [
  { id: '1', name: 'Organization', value: 'organization' },
  { id: '2', name: 'Persona', value: 'persona' },
];

const OrganizationStoryRender = (args: AddCategoryListModalFiltersProps) => {
  const defaultFilterCategory = 'organization';
  const [filters, setFilters] = useState<Filter[] | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(defaultFilterCategory);

  const personaOptions: FilterOption[] = [
    {
      options: mockOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: 'Persona',
      label: 'persona',
    },
  ];

  const organizationOptions: FilterOption[] = [
    {
      options: mockOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: 'Organization',
      label: 'organization',
    },
    {
      options: mockOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: 'Business area',
      label: 'businessArea',
    },
    {
      options: mockOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: 'Sub-business area',
      label: 'subBusinessArea',
    },
  ];

  return (
    <AddCategoryListModalFilters
      {...args}
      filters={filters}
      filterOptions={filterCategory === 'organization' ? organizationOptions : personaOptions}
      filterCategory={filterCategory}
      setFilters={setFilters}
      setFilterCategory={setFilterCategory}
    />
  );
};

const StoryRender = (args: AddCategoryListModalFiltersProps) => {
  const [filters, setFilters] = useState<Filter[] | null>(null);

  return <AddCategoryListModalFilters {...args} filters={filters} setFilters={setFilters} />;
};

export const Default: Story = {
  args: {
    title: 'Filter by:',
    sx: {
      width: '869px',
    },
    filterCategories: filterCategoriesMockOption,
  },
  render: OrganizationStoryRender,
};

export const Locations: Story = {
  args: {
    title: 'Search for and filter your locations using the following options:',
    sx: { width: '869px' },
    filterOptions: [
      {
        options: mockOptions,
        type: FilterOptionTypes.SINGLE_SELECT,
        title: 'Level 1',
        label: 'level1',
      },
      {
        options: mockOptions,
        type: FilterOptionTypes.SINGLE_SELECT,
        title: 'Level 2',
        label: 'level2',
      },
    ],
  },
  render: StoryRender,
};

export const BusinessProcess: Story = {
  args: {
    title: 'Search for and filter your sub-processes using the following options:',
    sx: { width: '869px' },
    filterOptions: [
      {
        options: mockOptions,
        type: FilterOptionTypes.SINGLE_SELECT,
        title: 'Module',
        label: 'module',
      },
      {
        options: mockOptions,
        type: FilterOptionTypes.SINGLE_SELECT,
        title: 'Process',
        label: 'process',
      },
    ],
  },
  render: StoryRender,
};
