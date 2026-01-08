import type { StoryObj } from '@storybook/react';

// components
import { DetailsDetailsRowItem } from 'src/stories/components/DetailsDetails/DetailsDetailsRowItem';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';

// mock
import { locationOptions, influenceOptions } from 'src/_cmp_mock';
import { SquareForeshadowIcon } from 'src/icons/detailIcons';

const meta = {
  title: 'Display/DetailsDetailsSection',
  component: DetailsDetailsSection,
  parameters: { layout: 'centered' },
  argTypes: {
    isEditMode: { control: 'boolean' },
    isErrorFree: { control: 'boolean' },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof DetailsDetailsSection>;

export const DetailsDetailsSectionDefault: Story = {
  args: {
    icon: <SquareForeshadowIcon />,
    title: 'Details',
    isRequired: true,
    isEditMode: true,
    showInfoIcon: false,
    showEditIcon: true,
    isErrorFree: true,
  },
  render: (args) => (
    <DetailsDetailsSection {...args}>
      <DetailsDetailsRowItem
        selectMode={false}
        multiSelectMode
        freeTextMode={false}
        {...locationOptions}
        isRequired
        isEditMode={args.isEditMode}
      />
      <DetailsDetailsRowItem
        selectMode={false}
        multiSelectMode
        freeTextMode={false}
        {...influenceOptions}
        isRequired
        isEditMode={args.isEditMode}
      />
    </DetailsDetailsSection>
  ),
};
