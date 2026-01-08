import type { Meta, StoryObj } from '@storybook/react';
import WmKCard from 'src/stories/components/Card/WmKCard';

const meta = {
  title: 'Card/WmKCard',
  component: WmKCard,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    link: { control: 'text' },
    cardDataId: {
      table: { category: 'cardData' },
      name: 'cardData.id',
      control: 'text',
    },
    cardDataTitle: {
      table: { category: 'cardData' },
      name: 'cardData.title',
      control: 'text',
    },
    cardDataDescription: {
      table: { category: 'cardData' },
      name: 'cardData.description',
      control: 'text',
    },
    cardDataCenterList: {
      table: { category: 'cardData' },
      name: 'cardData.centerList',
      control: 'select',
      options: [[], ['ListA', 'ListB', 'ListC']],
    },
    cardDataActionButtonTitle: {
      table: { category: 'cardData' },
      name: 'cardData.actionButtonTitle',
      control: 'text',
    },
    cardDataIcon: {
      table: { category: 'cardData' },
      name: 'cardData.icon',
      control: 'select',
      description:
        'The first option (bolt icon) is a random example of an icon that does not match any of the other options. It will be assigned the light blue color.',
      options: [
        'mdi:lightning-bolt-outline',
        'ic:outline-groups-3',
        'ic:round-insights',
        'material-symbols:check-circle-outline',
        'material-symbols:error-outline',
        'mdi:calendar-check-outline',
      ],
    },
  },
  decorators: [
    (
      Story,
      {
        args: {
          cardDataId,
          cardDataTitle,
          cardDataDescription,
          cardDataCenterList,
          cardDataActionButtonTitle,
          cardDataIcon,
          ...args
        },
      }
    ) => {
      args.cardData = {
        ...args.cardData,
        title:
          cardDataTitle !== '' && cardDataTitle !== undefined ? cardDataTitle : args.cardData.title,
        description:
          cardDataDescription !== '' && cardDataDescription !== undefined
            ? cardDataDescription
            : args.cardData.description,
        centerList:
          cardDataCenterList && cardDataCenterList !== undefined
            ? cardDataCenterList
            : args.cardData.centerList,
        actionButtonTitle:
          cardDataActionButtonTitle !== '' && cardDataActionButtonTitle !== undefined
            ? cardDataActionButtonTitle
            : args.cardData.actionButtonTitle,
        icon: cardDataIcon && cardDataIcon !== undefined ? cardDataIcon : args.cardData.icon,
      };

      return <Story args={{ ...args }} />;
    },
  ],
  tags: ['autodocs'],
} satisfies Meta<
  React.ComponentProps<typeof WmKCard> & {
    cardDataId: string;
    cardDataTitle: string;
    cardDataDescription: string;
    cardDataCenterList: string[] | undefined;
    cardDataActionButtonTitle: string;
    cardDataIcon:
      | 'mdi:lightning-bolt-outline'
      | 'ic:outline-groups-3'
      | 'ic:round-insights'
      | 'material-symbols:check-circle-outline'
      | 'material-symbols:error-outline'
      | 'mdi:calendar-check-outline';
  }
>;

export default meta;
type Story = StoryObj<typeof WmKCard>;

export const Default: Story = {
  render: (args) => <WmKCard {...args} />,
};

const cardDataParentMockUp = {
  id: '',
  title: 'Persona Analysis',
  description:
    "Dive deeper into your shareholders's motivations, needs and pain points by completing Persona Analysis",
  icon: 'ic:outline-groups-3',
  actionButtonTitle: 'Go to Mural',
  actionButtonIcon: 'mdi:arrow-forward',
};

Default.args = {
  cardData: cardDataParentMockUp,
};
