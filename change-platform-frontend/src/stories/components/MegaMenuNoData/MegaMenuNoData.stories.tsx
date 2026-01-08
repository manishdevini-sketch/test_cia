import React from 'react';
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';
import { StoryObj, Meta } from '@storybook/react';

// components
import { MegaMenuNoData } from 'src/stories/components/MegaMenuNoData/MegaMenuNoData';

export default {
  title: 'Navigation/MegaMenuNoData',
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
  component: MegaMenuNoData,
  tags: ['autodocs'],
} as Meta;

export const Default: StoryObj = {
  args: {},
  render: (args) => (
    <Provider store={store}>
      <MegaMenuNoData
        isProject
        isProgramEditor
        buttonTitle="Create new project"
        hasIcon
        {...args}
      />
    </Provider>
  ),
};

export const Primary: StoryObj = {
  args: {},
  render: (args) => (
    <Provider store={store}>
      <MegaMenuNoData
        isProject
        isProgramEditor={false}
        buttonTitle="Contact support"
        hasIcon
        {...args}
      />
    </Provider>
  ),
};

export const Secondary: StoryObj = {
  args: {},
  render: (args) => (
    <Provider store={store}>
      <MegaMenuNoData
        isProject={false}
        isProgramEditor={false}
        buttonTitle="Contact support"
        hasIcon
        {...args}
      />
    </Provider>
  ),
};
