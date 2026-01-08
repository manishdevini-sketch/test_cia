/* eslint-disable react/destructuring-assignment */

// react
import { useState } from 'react';
import { StoryObj, Meta } from '@storybook/react';

// components
import CISummaryTooltip from 'src/stories/components/CISummarySection/CISummaryTooltip';

// Material-UI
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';

const meta: Meta = {
  title: 'Display/CISummaryTooltip',
  component: CISummaryTooltip,
  parameters: {
    nextjs: {
      appDirectory: true,
    },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

const StoryRender = (args) => {
  const [open, setOpen] = useState(args.open);
  const [isFullScreen, setIsFullScreen] = useState(args.isFullScreen);

  const handleSetIsOpen = (state: boolean) => {
    setOpen(state);
  };

  const handleSetIsFullScreen = (state: boolean) => {
    setIsFullScreen(state);
  };

  const handleResetClick = () => {
    alert('Reset clicked');
  };

  return (
    <Provider store={store}>
      <CISummaryTooltip
        {...args}
        open={open}
        setIsOpen={handleSetIsOpen}
        isFullScreen={isFullScreen}
        setIsFullScreen={handleSetIsFullScreen}
        handleResetClick={handleResetClick}
      />
    </Provider>
  );
};

export const Default: Story = {
  args: {
    open: true,
    isFullScreen: false,
  },
  render: StoryRender,
};

export const FullScreen: Story = {
  args: {
    open: true,
    isFullScreen: true,
  },
  render: StoryRender,
};
