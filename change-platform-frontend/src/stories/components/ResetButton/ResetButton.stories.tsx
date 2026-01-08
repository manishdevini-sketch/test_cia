// ResetButton.stories.js

import React from 'react';
import ResetButton from 'src/stories/components/ResetButton/ResetButton';

export default {
  title: 'Components/ResetButton',
  component: ResetButton,
  argTypes: { onClick: { action: 'clicked' } },
};

// Template for the ResetButton component
const Template = (args) => <ResetButton {...args} />;

export const Default = Template.bind({});
