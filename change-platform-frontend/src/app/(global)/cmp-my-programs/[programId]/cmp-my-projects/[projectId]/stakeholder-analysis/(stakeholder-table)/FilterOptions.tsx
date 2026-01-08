import { FilterOptionProps } from 'src/stories/components/DropdownButton/FilterDropdownElement';

const filterOptions: FilterOptionProps[] = [
  {
    columnName: 'stakeholderGroups',
    options: [
      'Technology',
      'IT Managers and Directors',
      'Growth and Strategy',
      'Delivery Teams',
      'Customer Relations',
      'HR',
      'Finance',
    ],
    type: 'checkbox',
    subtitle: 'Stakeholder Groups',
  },
  {
    columnName: 'location',
    options: ['APAC', 'North America', 'Global', 'EMEA'],
    type: 'checkbox',
    subtitle: 'Location',
  },
  {
    columnName: 'tgpsStatus',
    options: ['On Track', 'High Performance', 'Unsustainable'],
    type: 'checkbox',
    subtitle: 'TGPS Zone Map',
  },
];

export default filterOptions;
