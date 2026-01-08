import type { Meta, StoryObj } from '@storybook/react';

// react
import { useEffect, useState } from 'react';

// component
import { CustomCITableList } from 'src/stories/components/CustomTable/CustomCITableList';

const meta: Meta<typeof CustomCITableList> = {
  title: 'Table/CustomCITableList',
  component: CustomCITableList,
  argTypes: {},
  decorators: [],
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
} satisfies Meta<typeof CustomCITableList>;

export default meta;

type Story = StoryObj<typeof CustomCITableList>;

const mockUpDataList: { id: string | number; name: string }[] = [
  { id: 2234, name: 'Change impact 2' },
  { id: 3232, name: 'Change impact 3' },
  { id: 4232, name: 'Change impact 4' },
  { id: 5233, name: 'Change impact 5' },
  { id: 8523, name: 'Change impact 8' },
  { id: 9124, name: 'Change impact 9' },
  { id: 'XXXX', name: 'Change impact10' },
  { id: 'XXXX', name: 'Change impact 1' },
  { id: 2234, name: 'Change impact 2' },
  { id: 3232, name: 'Change impact 3' },
  { id: 4232, name: 'Change impact 4' },
  { id: 5233, name: 'Change impact 5' },
  { id: 'XXXX', name: 'Change impact 6' },
  { id: 7214, name: 'Change impact 7' },
  { id: 8523, name: 'Change impact 8' },
  { id: 9124, name: 'Change impact 9' },
  { id: 'XXXX', name: 'Change impact 1' },
  { id: 2234, name: 'Change impact 2' },
  { id: 3232, name: 'Change impact 3' },
  { id: 4232, name: 'Change impact 4' },
  { id: 5233, name: 'Change impact 5' },
  { id: 'XXXX', name: 'Change impact 6' },
  { id: 7214, name: 'Change impact 7' },
  { id: 8523, name: 'Change impact 8' },
  { id: 9124, name: 'Change impact 9' },
];

const mockUpDataListNameLong: { id: string | number; name: string }[] = [
  { id: 2234, name: 'Change impact 2' },
  { id: 3232, name: 'Change impact 3' },
  { id: 4232, name: 'Change impact 4' },
  {
    id: 'XXXX',
    name: 'Change impact, with a very long name that extends to two lines and after it will be truncated and have ellipsis.',
  },
  { id: 'XXXX', name: 'Change impact 1' },
  { id: 2234, name: 'Change impact 2' },
  { id: 3232, name: 'Change impact 3' },
  { id: 4232, name: 'Change impact 4' },
  { id: 5233, name: 'Change impact 5' },
];

const mockUpDataListSort: { id: string | number; name: string }[] = [
  { id: 8888, name: 'AAAAAA' },
  { id: 5555, name: 'BBBBBB' },
  { id: 6666, name: 'CCCCCC' },
  { id: 1111, name: 'ZZZZZZ' },
  { id: 2222, name: 'GGGGGG' },
  { id: 3333, name: 'HHHHHH' },
  { id: 'XXXX', name: 'UUUUUU' },
  { id: 'XXBB', name: 'IIIIII' },
  { id: 7777, name: 'AABBBB' },
  { id: 9999, name: 'BBCCCC' },
  { id: 1010, name: '123Name' },
];

const onHandleClickReview = () => {
  alert('Review clicked');
};

const onHandleClickID = () => {
  alert('Redirected to change impact details');
};

const onHandleClickImpact = () => {
  alert('Show employee experience details');
};

const onHandleSort = () => {
  alert('Sort details');
};

export const ChangeImpactTableList: Story = {
  render: () => (
    <CustomCITableList
      data={mockUpDataList}
      onClick={onHandleClickReview}
      onClickId={onHandleClickID}
      onClickImpact={onHandleClickImpact}
      onSort={onHandleSort}
    />
  ),
};

export const ChangeImpactTableListDefaultAlphabetical: Story = {
  render: () => {
    const [sortedData, setSortedData] = useState<any>(mockUpDataListSort);

    useEffect(() => {
      const sorted = [...mockUpDataListSort].sort((a, b) => a.name.localeCompare(b.name));
      setSortedData(sorted);
    }, []);

    return (
      <CustomCITableList
        data={sortedData}
        onClick={onHandleClickReview}
        onClickId={onHandleClickID}
        onClickImpact={onHandleClickImpact}
      />
    );
  },
};

export const ChangeImpactTableListWithSorting: Story = {
  render: () => {
    const [sortedData, setSortedData] = useState<any[]>(mockUpDataListSort);
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    const handleSort = () => {
      const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';

      const sorted = [...sortedData].sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();

        if (newSortOrder === 'asc') {
          return nameA > nameB ? 1 : nameA < nameB ? -1 : 0;
        }
        return nameA < nameB ? 1 : nameA > nameB ? -1 : 0;
      });

      console.log('sortedData[]', sorted);
      setSortedData(sorted);
      setSortOrder(newSortOrder);
    };

    useEffect(() => {
      const sorted = [...sortedData].sort((a, b) => a.name.localeCompare(b.name));
      setSortedData(sorted);
    }, []);

    return (
      <CustomCITableList
        data={sortedData}
        onClick={onHandleClickReview}
        onClickId={onHandleClickID}
        onClickImpact={onHandleClickImpact}
        onSort={handleSort}
      />
    );
  },
};

export const ChangeImpactTableListMaximize: Story = {
  render: () => (
    <CustomCITableList
      data={mockUpDataList}
      onClick={onHandleClickReview}
      onClickId={onHandleClickID}
      onClickImpact={onHandleClickImpact}
      onSort={onHandleSort}
      isContentMaximize
    />
  ),
};

export const ChangeImpactTableListTruncatedName: Story = {
  render: () => (
    <CustomCITableList
      data={mockUpDataListNameLong}
      onClick={onHandleClickReview}
      onClickId={onHandleClickID}
      onClickImpact={onHandleClickImpact}
      onSort={onHandleSort}
    />
  ),
};
