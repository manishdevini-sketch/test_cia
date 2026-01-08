import type { Meta, StoryObj } from '@storybook/react';
import { tooltipTexts } from 'src/_cmp_static';
import { SquareForeshadowIcon } from 'src/icons/detailIcons';
import { MultiElementDivider } from 'src/stories/components/MultiElementDivider';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
  title: 'Display/MultiElementDivider',
  component: MultiElementDivider,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof MultiElementDivider>;

export default meta;
type Story = StoryObj<typeof MultiElementDivider>;

export const DefaultMultiElementDividerWithButtonIcon: Story = {
  args: {
    icon: <SquareForeshadowIcon />,
    title: 'Change Impacts',
    value: '001',
    isRequired: true,
    isEditMode: false,
    showInfoIcon: false,
    showEditIcon: true,
    isErrorFree: true,
  },
  render: (args) => <MultiElementDivider {...args} sx={{ width: '800px' }} />,
};

export const MultiElementDividerWithInfo: Story = {
  args: {
    icon: 'ant-design:number-outlined',
    title: 'Section Title',
    value: 'ID',
    isRequired: true,
    isEditMode: false,
    showInfoIcon: true,
    showEditIcon: false,
    isErrorFree: true,
    infoTooltipText: tooltipTexts.attributeTable.infoButton,
  },
  render: (args) => <MultiElementDivider {...args} sx={{ width: '800px' }} />,
};

export const MultiElementDividerInAdd: Story = {
  args: {
    icon: <SquareForeshadowIcon />,
    title: 'Section Title',
    isRequired: true,
    isEditMode: false,
    showInfoIcon: false,
    showEditIcon: false,
    isErrorFree: true,
  },
  render: (args) => <MultiElementDivider {...args} sx={{ width: '800px' }} />,
};

export const MultiElementDividerInEdit: Story = {
  args: {
    icon: <SquareForeshadowIcon />,
    title: 'Section Title',
    value: 'ID',
    isRequired: true,
    isEditMode: true,
    showInfoIcon: false,
    showEditIcon: true,
    isErrorFree: true,
  },
  render: (args) => <MultiElementDivider {...args} sx={{ width: '800px' }} />,
};

export const MultiElementDividerWithError: Story = {
  args: {
    icon: <SquareForeshadowIcon />,
    title: 'Section Title',
    value: 'ID',
    requiredInfo: '* All information are required',
    isRequired: true,
    isEditMode: true,
    showInfoIcon: false,
    showEditIcon: true,
    isErrorFree: false,
  },
  render: (args) => <MultiElementDivider {...args} sx={{ width: '800px' }} />,
};

export const MultiElementDividerWithoutId: Story = {
  args: {
    icon: <SquareForeshadowIcon />,
    title: 'Section Title',
    requiredInfo: '* All information are required',
    isRequired: true,
    isEditMode: false,
    showInfoIcon: false,
    showEditIcon: true,
    isErrorFree: false,
  },
  render: (args) => <MultiElementDivider {...args} sx={{ width: '800px' }} />,
};

export const MultiElementDividerWithoutButtonAndInfo: Story = {
  args: {
    icon: <SquareForeshadowIcon />,
    title: 'Section Title',
    requiredInfo: '* All information are required',
    isRequired: false,
    isEditMode: false,
    showInfoIcon: false,
    showEditIcon: false,
    isErrorFree: false,
  },
  render: (args) => <MultiElementDivider {...args} sx={{ width: '800px' }} />,
};
