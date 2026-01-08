import type { Meta, StoryObj } from '@storybook/react';
import { ChangeEvent, useState } from 'react';

// components
import { DetailsTitleSection } from 'src/stories/components/DetailsTitleSection';

const meta: Meta = {
  title: 'Display/DetailsTitleSection',
  component: DetailsTitleSection,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
};

export default meta;

const titleData = {
  title: 'Some nice Title here',
  subtitle: 'An even better subtitle that describes much more',
};

const initialTitleData = {
  title: '',
  subtitle: '',
};
const placeholderMockObject = {
  title: {
    id: 'title',
    name: 'title',
    placeholder: 'Name your XXXXXXXX',
    isRequired: true,
  },
  subtitle: {
    id: 'subtitle',
    name: 'subtitle',
    placeholder: 'Describe your XXXXXXXXX',
    isRequired: true,
  },
};

type Story = StoryObj<typeof meta>;

const StoryRender = (props) => {
  const [form, setForm] = useState({
    title: props.title,
    subtitle: props.subtitle,
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  return (
    <DetailsTitleSection
      {...props}
      onChange={handleChange}
      placeholderTitle={placeholderMockObject.title}
      placeholderSubTitle={placeholderMockObject.subtitle}
      title={form.title}
      subtitle={form.subtitle}
    />
  );
};

export const EditMode: Story = {
  args: {
    isEditMode: true,
    showSubtitle: true,
  },
  render: (args) => <StoryRender {...args} title={titleData.title} subtitle={titleData.subtitle} />,
};

export const ViewMode: Story = {
  args: {
    isAddMode: false,
    showSubtitle: true,
  },
  render: (args) => <StoryRender {...args} title={titleData.title} subtitle={titleData.subtitle} />,
};

export const StartingEmpty: Story = {
  args: {
    isAddMode: true,
    showSubtitle: true,
  },
  render: (args) => (
    <StoryRender {...args} title={initialTitleData.title} subtitle={initialTitleData.subtitle} />
  ),
};
