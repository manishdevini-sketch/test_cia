// React
import React from 'react';

// storybook
import { StoryFn, Meta } from '@storybook/react';

// components
import ToggleSwitch, {
  ToggleSwitchProps,
  ToggleSwitchVariant,
} from 'src/stories/components/ToggleSwitch/ToggleSwitch';

export default {
  title: 'Input/ToggleSwitch',
  component: ToggleSwitch,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} as Meta;

const Template: StoryFn<ToggleSwitchProps> = (args) => <ToggleSwitch {...args} />;

export const Default = Template.bind({});
Default.args = {
  label: 'Value',
  title: 'Toggle title',
  variant: ToggleSwitchVariant.MEDIUM,
};

export const Large = Template.bind({});
Large.args = {
  label: 'Value',
  title: 'Toggle title',
  variant: ToggleSwitchVariant.LARGE,
};

export const Small = Template.bind({});
Small.args = {
  label: 'Value',
  title: 'Toggle title',
  variant: ToggleSwitchVariant.SMALL,
};

export const Checked = Template.bind({});
Checked.args = {
  isChecked: true,
};

export const Unchecked = Template.bind({});
Unchecked.args = {
  label: 'Unchecked State',
  isChecked: false,
};

export const ReadOnly = Template.bind({});
ReadOnly.args = {
  label: 'Unchecked Readonly State',
  title: 'Toggle title',
  isReadonly: true,
};

export const ReadOnlyChecked = Template.bind({});
ReadOnlyChecked.args = {
  label: 'Checked Readonly State',
  title: 'Toggle title',
  isReadonly: true,
  isChecked: true,
};

export const Disabled = Template.bind({});
Disabled.args = {
  label: 'Value',
  title: 'Toggle title',
  isDisabled: true,
};
export const DisabledChecked = Template.bind({});
DisabledChecked.args = {
  label: 'Value',
  title: 'Toggle title',
  isDisabled: true,
  isChecked: true,
};

export const Error = Template.bind({});
Error.args = {
  label: 'Value',
  title: 'Toggle title',
  isChecked: true,
  isError: true,
};

export const OnChange = Template.bind({});
OnChange.args = {
  label: 'Value',
  title: 'Toggle title',
  isChecked: true,
  // eslint-disable-next-line no-alert
  onChange: () => alert('Toggle switched'),
};
