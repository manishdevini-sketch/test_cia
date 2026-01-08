import React from 'react';
import { StoryObj, Meta } from '@storybook/react';
import { Provider } from 'react-redux';

// components
import { HeaderMenu, IHeaderMenuProps } from 'src/stories/components/HeaderMenu/HeaderMenu';

// mock
import { workspaceText } from 'src/_cmp_static';
import { store } from 'src/redux/store';

export default {
  title: 'Navigation/HeaderMenu',
  component: HeaderMenu,
  tags: ['autodocs'],
} as Meta<IHeaderMenuProps>;

export const Default: StoryObj<IHeaderMenuProps> = {
  args: {
    logout: () => alert('Logged out'),
    displayName: 'John',
    avatarLink: '',
    avatarInitial: 'J',
    workspaceText,
  },
  render: (args) => (
    <Provider store={store}>
      <HeaderMenu {...args} />
    </Provider>
  ),
};
