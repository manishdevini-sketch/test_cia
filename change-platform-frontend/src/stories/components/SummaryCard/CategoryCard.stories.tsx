import type { StoryObj } from '@storybook/react';

// components
import CategoryCard from 'src/stories/components/SummaryCard/CategoryCard';
import { SummaryCardItemProps } from 'src/stories/components/SummaryCard/SummaryCard';

// constant
import { StatusEnum } from 'src/constants/commonValues';

const meta = {
  title: 'Card/CategoryCardComponent',
  component: CategoryCard,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    cardData: {
      control: {
        title: 'string',
        description: 'string',
        bodyPillText: 'string',
      },
    },
    selected: 'boolean',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof CategoryCard>;

const defaultData: SummaryCardItemProps = {
  handleCategoryClick: () => {}, // Add this line
  title: 'People',
  chipLabel: 'Very high | 4.42',
  status: StatusEnum.VeryHigh,
  chipColor: '#FFFFFF',
  bgColor: '#3D0099',
  aIGenerated:
    'People has the highest influence on the project, especially in areas like culture and behavior, employee experience, and leadership. These subcategories are critical, as they significantly affect stakeholders such as HR and leadership teams, who are integral to driving change and ensuring employee engagement during the transformation.',
  impactsText: '80 impacts | XXX%',
  data: [
    {
      label: 'Culture and behaviour',
      levelValue: 'Very high | 5.30',
      impactValue: '70 impacts | 75%',
      chipLabel: 'Very high | 4.42',
      status: StatusEnum.VeryHigh,
    },
  ],
  collapsed: false,
  subCategory: 'Culture and behaviour',
  opens: false,
  item: {
    label: 'People',
    levelValue: 'Very high | 5.30',
    impactValue: '70 impacts | 75%',
    status: StatusEnum.VeryHigh,
    chipLabel: 'Very high | 4.42',
  },
};

export const Default: Story = {
  args: {
    ...defaultData,
  },
};
