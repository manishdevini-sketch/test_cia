// storybook
import { Meta, StoryObj } from '@storybook/react';
import { userEvent as userStoryEvent, within } from '@storybook/testing-library';

// component
import Breadcrumbs from 'src/stories/components/BreadCrumbs/Breadcrumbs';

const meta: Meta = {
  title: 'Display/Breadcrumbs',
  component: Breadcrumbs,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    links: {
      control: {
        type: 'object',
      },
    },
    lastChar: {
      control: 'text',
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    links: [
      {
        name: 'Home',
        href: '/cid-dashboard',
      },
      {
        name: 'Category',
        href: '/cid-category',
      },
      {
        name: 'SubCategory',
        href: '/cid-category',
      },
      {
        name: 'Subsub category',
      },
    ],
    lastChar: '/',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const linkElements = canvas.getAllByTestId('link-test');
    for (const link of linkElements) {
      userStoryEvent.click(link);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    await userStoryEvent.click(canvas.getByText('Category'));
    await new Promise((resolve) => setTimeout(resolve, 2000));

    await userStoryEvent.click(canvas.getByText('Home'));
    await new Promise((resolve) => setTimeout(resolve, 2000));

    await userStoryEvent.click(canvas.getByText('SubCategory'));
  },
};
