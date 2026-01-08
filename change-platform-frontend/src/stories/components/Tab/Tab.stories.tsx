// react
import React, { useState } from 'react';

// type
import { Meta, StoryObj } from '@storybook/react';

// component
import Tab from '@/stories/components/Tab/Tab';

// Import Storybook testing utilities
import { within, userEvent } from '@storybook/testing-library';

// Metadata for Storybook
const meta: Meta<typeof Tab> = {
  title: 'Components/Tab',
  component: Tab,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;

type Story = StoryObj<typeof Tab>;

// Wrapper component to manage dynamic tab switching
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const StoryRender: React.FC<any> = (props) => {
  const [index, setIndex] = useState(0);
  return <Tab {...props} selectedIndex={index} onSelectIndex={(idx: number) => setIndex(idx)} />;
};

export const DefaultTabs: Story = {
  args: {
    CISummarydata: {
      category: {
        people: {
          impactedCICount: 0,
          percentage: 0,
          score: null,
          scale: null,
          ciList: [],
          stakeholderDetails: [],
          employeeExperience: null,
          leadership: null,
          learningSkilling: null,
          cultureBehaviorChange: null,
          ide: null,
        },
        process: {
          impactedCICount: 0,
          percentage: 0,
          score: null,
          scale: null,
          ciList: [],
          stakeholderDetails: [],
          governance: null,
          opModel: null,
          orgDesign: null,
          processProcedure: null,
          rolesResponsibilities: null,
          sustainability: null,
          workingWays: null,
        },
        technology: {
          impactedCICount: 0,
          percentage: 0,
          score: null,
          scale: null,
          ciList: [],
          stakeholderDetails: [],
          dataAnalytics: null,
          insightsReporting: null,
          security: null,
          systemPlatform: null,
          toolsTemplate: null,
        },
      },
      Organization: {
        L1: [],
        L2: [],
        L3: [],
        L4: null,
      },
      Personas: [],
    },
    pageType: 'ChangeImpact',
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (args: any) => <StoryRender {...args} />,

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tab1 = canvas.getByText(/Item One/i);
    const tab2 = canvas.getByText(/Item Two/i);
    const tab3 = canvas.getByText(/Item Three/i);

    await userEvent.click(tab1);
    await userEvent.click(tab2);
    await userEvent.click(tab3);
  },
};
