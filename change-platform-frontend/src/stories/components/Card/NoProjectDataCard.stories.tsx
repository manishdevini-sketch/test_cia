import type { Meta, StoryObj } from '@storybook/react';
import NoProjectDataCard from 'src/stories/components/Card/NoProjectDataCard';
import { Iconify } from 'src/stories/components/Iconify';
import { useTheme } from '@mui/material';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Card/NoProjectDataCard',
  component: NoProjectDataCard,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
  // More on argTypes: https://storybook.js.org/docs/react/api/argtypes
} satisfies Meta<typeof NoProjectDataCard>;

export default meta;
type Story = StoryObj<typeof NoProjectDataCard>;

const cardData = {
  icon: 'ic:outline-groups',
  title: 'Start with a Change Impact Analysis',
  link: '/cmp-my-programs/7AD81A86-DA5C-4772-86A1-B9BC8F5B9A16/change-impacts-analysis',
  buttonTitle: 'Go To Page',
  buttonIcon: 'ph:arrow-right-bold',
};

export const NoProjectDataCardDefault: Story = {
  render: () => {
    const theme = useTheme();
    return (
      <NoProjectDataCard
        title={cardData.title}
        link={cardData.link}
        buttonIcon={cardData.buttonIcon}
        buttonTitle={cardData.buttonTitle}
        icon={
          <Iconify
            icon={cardData.icon}
            sx={{
              color: theme.palette.chart.blue[4],
              fontSize: '36px',
              transformOrigin: 'center',
            }}
          />
        }
      />
    );
  },
};
