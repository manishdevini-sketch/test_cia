// mui
import { Stack } from '@mui/material';

// type
import type { Meta, StoryObj } from '@storybook/react';
import { GraphName } from 'src/@types/organizationFilters';

// component
import FilterDropdownCollection from 'src/stories/components/SingleFilterDropdown/FilterDropdownCollection/FilterDropdownCollection';

// validator
import { OrganizationOptions } from 'src/validator/organization-filters';

const meta = {
  title: 'Buttons/SingleFilterDropdown/FilterDropdownCollection',
  component: FilterDropdownCollection,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof FilterDropdownCollection>;

export default meta;
type Story = StoryObj<typeof FilterDropdownCollection>;

const mockUpOrganizationOptions: OrganizationOptions = {
  stakeholders: [
    {
      id: '1',
      name: 'CEO',
      level: 1,
    },
    {
      id: '2',
      name: 'Change team',
      level: 2,
    },
    {
      id: '3',
      name: 'Accountants',
      level: 3,
    },
    {
      id: '4',
      name: 'CFO',
      level: 4,
    },
  ],
  locations: [
    { id: 'ED3353E1-32CF-4B97-AE25-2ACOB317A3F7', level: 1, name: 'North America' },
    { id: 'DA093B47-4009-4F4F-997E-BE078986A705', level: 2, name: 'North America →> Canada' },
    {
      id: 'COC794B9-9E3B-48FA-8847-7A0B5EE54E24',
      level: 3,
      name: 'North America →> Canada →> Ontario',
    },
    { id: 'B92CBC48-90A8-4B41-955F-DD8008A63822', level: 2, name: 'North America -> Mexico' },
    {
      id: '0F16E7C3-49E0-40D8-9A45-226D94F38D89',
      level: 3,
      name: 'North America →> Mexico →> Mexico City',
    },
    { id: '0FD6B759-35A4-446F-84AF-EB58548851A', level: 2, name: 'North America →> USA' },
    {
      id: 'B805566C-3971-47E1-917E-7A9E772632F1',
      level: 3,
      name: 'North America →> USA →> Detroit',
    },
    {
      id: '34DEACOE-DE7F-41FB-B6FA-BE79FB582F7A',
      level: 3,
      name: 'North America →> USA →> Michigan ',
    },
    { id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5', level: 1, name: 'Asia' },
    { id: '2833329E-A620-41F6-B432-53346A60EA00', level: 2, name: 'Asia →> China' },
    { id: 'ABDF5A9F-1BED-4ED7-BB19-3256A83CB065', level: 3, name: 'Asia →> China →> Beijing' },
    { id: 'CBBDDAA4-6FB2-41FC-8F07-C45A1FCOFD1C', level: 3, name: 'Asia →> China →> Shanghai' },
    { id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA', level: 2, name: 'Asia →> India' },
    { id: '7C060C5B-47D5-455C-8D3F-54F41EDEEEC1', level: 3, name: 'Asia →> India →> Mumbai' },
    { id: '7D1827A4-CE59-421-B58B-C96278211DFF', level: 3, name: 'Asia →> India →> Delhi' },
  ],
  bph: [
    {
      id: '1',
      name: 'Business Process 1',
      level: 1,
    },
    {
      id: '2',
      name: 'Business Process 2',
      level: 2,
    },
  ],
  workstreams: [
    {
      id: '1',
      name: 'Workstreams 1',
    },
    {
      id: '2',
      name: 'Workstreams 2',
    },
  ],
  shgMapping: [
    {
      id: '1',
      name: 'CEO',
      locations: [
        { id: 'ED3353E1-32CF-4B97-AE25-2ACOB317A3F7', level: 1, name: 'North America' },
        { id: 'DA093B47-4009-4F4F-997E-BE078986A705', level: 2, name: 'North America →> Canada' },
        {
          id: 'COC794B9-9E3B-48FA-8847-7A0B5EE54E24',
          level: 3,
          name: 'North America →> Canada →> Ontario',
        },
        { id: 'B92CBC48-90A8-4B41-955F-DD8008A63822', level: 2, name: 'North America -> Mexico' },
        {
          id: '0F16E7C3-49E0-40D8-9A45-226D94F38D89',
          level: 3,
          name: 'North America →> Mexico →> Mexico City',
        },
        { id: '0FD6B759-35A4-446F-84AF-EB58548851A', level: 2, name: 'North America →> USA' },
        {
          id: 'B805566C-3971-47E1-917E-7A9E772632F1',
          level: 3,
          name: 'North America →> USA →> Detroit',
        },
        {
          id: '34DEACOE-DE7F-41FB-B6FA-BE79FB582F7A',
          level: 3,
          name: 'North America →> USA →> Michigan ',
        },
      ],
      workstreams: [
        {
          id: '1',
          name: 'Workstreams 1',
        },
      ],
      bph: [
        {
          id: '2',
          name: 'Business Process 2',
          level: 2,
        },
      ],
    },
    {
      id: '2',
      name: 'Change team',
      locations: [
        { id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5', level: 1, name: 'Asia' },
        { id: '2833329E-A620-41F6-B432-53346A60EA00', level: 2, name: 'Asia →> China' },
        { id: 'ABDF5A9F-1BED-4ED7-BB19-3256A83CB065', level: 3, name: 'Asia →> China →> Beijing' },
        { id: 'CBBDDAA4-6FB2-41FC-8F07-C45A1FCOFD1C', level: 3, name: 'Asia →> China →> Shanghai' },
        { id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA', level: 2, name: 'Asia →> India' },
        { id: '7C060C5B-47D5-455C-8D3F-54F41EDEEEC1', level: 3, name: 'Asia →> India →> Mumbai' },
        { id: '7D1827A4-CE59-421-B58B-C96278211DFF', level: 3, name: 'Asia →> India →> Delhi' },
      ],
      workstreams: [
        {
          id: '2',
          name: 'Workstreams 2',
        },
      ],
      bph: [
        {
          id: '1',
          name: 'Business Process 1',
          level: 1,
        },
      ],
    },
    {
      id: '3',
      name: 'Accountants',
      locations: [
        { id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5', level: 1, name: 'Asia' },
        { id: '2833329E-A620-41F6-B432-53346A60EA00', level: 2, name: 'Asia →> China' },
        { id: 'ABDF5A9F-1BED-4ED7-BB19-3256A83CB065', level: 3, name: 'Asia →> China →> Beijing' },
        { id: 'CBBDDAA4-6FB2-41FC-8F07-C45A1FCOFD1C', level: 3, name: 'Asia →> China →> Shanghai' },
        { id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA', level: 2, name: 'Asia →> India' },
        { id: '7C060C5B-47D5-455C-8D3F-54F41EDEEEC1', level: 3, name: 'Asia →> India →> Mumbai' },
        { id: '7D1827A4-CE59-421-B58B-C96278211DFF', level: 3, name: 'Asia →> India →> Delhi' },
      ],
      workstreams: [
        {
          id: '2',
          name: 'Workstreams 2',
        },
      ],
      bph: [
        {
          id: '1',
          name: 'Business Process 1',
          level: 1,
        },
      ],
    },
    {
      id: '4',
      name: 'CFO',
      locations: [
        { id: 'ED3353E1-32CF-4B97-AE25-2ACOB317A3F7', level: 1, name: 'North America' },
        { id: 'DA093B47-4009-4F4F-997E-BE078986A705', level: 2, name: 'North America →> Canada' },
        {
          id: 'COC794B9-9E3B-48FA-8847-7A0B5EE54E24',
          level: 3,
          name: 'North America →> Canada →> Ontario',
        },
        { id: 'B92CBC48-90A8-4B41-955F-DD8008A63822', level: 2, name: 'North America -> Mexico' },
        {
          id: '0F16E7C3-49E0-40D8-9A45-226D94F38D89',
          level: 3,
          name: 'North America →> Mexico →> Mexico City',
        },
        { id: '0FD6B759-35A4-446F-84AF-EB58548851A', level: 2, name: 'North America →> USA' },
        {
          id: 'B805566C-3971-47E1-917E-7A9E772632F1',
          level: 3,
          name: 'North America →> USA →> Detroit',
        },
        {
          id: '34DEACOE-DE7F-41FB-B6FA-BE79FB582F7A',
          level: 3,
          name: 'North America →> USA →> Michigan ',
        },
      ],
      workstreams: [
        {
          id: '1',
          name: 'Workstreams 1',
        },
      ],
      bph: [
        {
          id: '2',
          name: 'Business Process 2',
          level: 2,
        },
      ],
    },
  ],
  years: [2023, 2025],
};

export const Default: Story = {
  args: {
    filterMetaData: mockUpOrganizationOptions,
    sectionName: GraphName.CEPlanned,
    projectId: 'projectId',
    postToServer: (data) => {
      // eslint-disable-next-line no-console
      console.log('api data: ', data);
      // alert('Clicked save changes');
    },
  },
  render: (args) => (
    <Stack direction={'row'} gap={1.25} flexWrap={'wrap'}>
      <FilterDropdownCollection {...args} />
    </Stack>
  ),
};
