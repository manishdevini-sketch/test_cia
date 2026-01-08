import type { StoryObj } from '@storybook/react';
import { useState } from 'react';
import {
  commsInsightNoData,
  commsProjectInsightsTooltip,
  commsSubTitle,
  insightTimeHorizonCompleted,
  insightTimeHorizonUpcoming,
} from 'src/_cmp_static';
import CommsInsightsCard from 'src/stories/components/Card/CommsInsightsCard';

const meta = {
  title: 'Card/CommsInsightsCard',
  component: CommsInsightsCard,
  parameters: {
    layout: 'centered',
    nextjs: {
      appDirectory: true,
    },
  },
  argTypes: {
    cardData: {
      control: {
        title: 'string',
        description: 'string',
        pillText: 'string',
      },
    },
    selected: 'boolean',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof CommsInsightsCard>;

const mockList = [
  {
    communicationId: 'AFFE18DD-B52C-439D-96D2-F3CBAF560F30',
    title: 'Go-live success',
    contentType: 'Email',
    programId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    programName: 'programabc',
    projectId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    projectName: 'projectabc',
    startDate: '2025-03-10T18:30:00.000Z',
    endDate: '2025-03-10T18:30:00.000Z',
    days: 51,
    stakeholderCount: 1,
    empRange: '101-500',
    ciCount: 12,
  },
  {
    communicationId: 'AFFE18DD-B52C-439D-96D2-F3CBAF560F30',
    title: 'Office hours',
    contentType: 'Email',
    programId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    programName: 'programabc',
    projectId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    projectName: 'projectabc',
    startDate: '2025-03-10T18:30:00.000Z',
    endDate: '2025-03-10T18:30:00.000Z',
    days: 51,
    stakeholderCount: 1,
    empRange: '101-500',
    ciCount: 12,
  },
  {
    communicationId: 'AFFE18DD-B52C-439D-96D2-F3CBAF560F30',
    title: 'Lauching portal',
    contentType: 'Email',
    programId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    programName: 'programabc',
    projectId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    projectName: 'projectabc',
    startDate: '2025-03-10T18:30:00.000Z',
    endDate: '2025-03-10T18:30:00.000Z',
    days: 1,
    stakeholderCount: 1,
    empRange: '101-500',
    ciCount: 12,
  },
  {
    communicationId: 'AFFE18DD-B52C-439D-96D2-F3CBAF560F30',
    title: 'Transformation awareness campaign',
    contentType: 'Email',
    programId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    programName: 'programabc',
    projectId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    projectName: 'projectabc',
    startDate: '2025-03-10T18:30:00.000Z',
    endDate: null,
    days: 51,
    stakeholderCount: 1,
    empRange: '101-500',
    ciCount: 12,
  },
  {
    communicationId: 'AFFE18DD-B52C-439D-96D2-F3CBAF560F30',
    title: 'Change network enablement Office hours Change network enablement Office hours',
    contentType: 'Email',
    projectId: 'D196677F-D718-4B3E-A5A7-BC1D35CA5116',
    projectName: 'projectabc',
    startDate: '2025-03-10T18:30:00.000Z',
    endDate: '2025-03-10T18:30:00.000Z',
    days: 51,
    stakeholderCount: 1,
    empRange: '101-500',
    ciCount: 12,
  },
];

const handleExploreMore = () => {};

const CommsInsightsCardWrapper = (props) => {
  const {
    label,
    count,
    showTimeHorizon,
    column,
    subColumn,
    toolTipInfo,
    toolTipTitle,
    error,
    NoDataText,
    sx,
    insightTimeHorizon,
    isCommunicationsDataEmpty,
    cardList,
    isLoading,
  } = props;

  const [selectedUpComingOption, setSelectedUpComingOption] = useState<string[]>([
    insightTimeHorizon?.[0]?.value,
  ]);

  const handleSelectUpcoming = (value: string[]) => {
    setSelectedUpComingOption(value);
  };

  return (
    <CommsInsightsCard
      label={label}
      count={count}
      showTimeHorizon={showTimeHorizon}
      column={column}
      subColumn={subColumn}
      toolTipInfo={toolTipInfo}
      toolTipTitle={toolTipTitle}
      handleExploreMore={handleExploreMore}
      error={error}
      NoDataText={NoDataText}
      sx={sx}
      cardList={cardList}
      insightTimeHorizon={insightTimeHorizon}
      isLoading={isLoading}
      isCommunicationsDataEmpty={isCommunicationsDataEmpty}
      selectedOption={selectedUpComingOption}
      handleSelectOnSelect={handleSelectUpcoming}
      id={''}
      level={''}
    />
  );
};

export const Delayed: Story = {
  render: () => (
    <CommsInsightsCardWrapper
      isLoading={false}
      label="Delayed"
      count="80"
      showTimeHorizon={false}
      column={commsSubTitle.communication}
      subColumn={commsSubTitle.daysDelayed}
      toolTipInfo={commsProjectInsightsTooltip.Delayed}
      toolTipTitle={'Delayed communications'}
      error={false}
      isCommunicationsDataEmpty={false}
      NoDataText={commsInsightNoData.delayedNoData}
      insightTimeHorizon={[]}
      sx={{
        width: '450px',
        height: '548px',
        minHeight: '411px',
      }}
      cardList={mockList}
    />
  ),
};

export const Upcoming: Story = {
  render: () => (
    <CommsInsightsCardWrapper
      isLoading={false}
      label="Upcoming"
      count="80"
      showTimeHorizon
      column={commsSubTitle.communication}
      subColumn={commsSubTitle.upcomingText}
      toolTipInfo={commsProjectInsightsTooltip.Upcoming}
      toolTipTitle={'Upcoming communications'}
      error={false}
      isCommunicationsDataEmpty={false}
      NoDataText={commsInsightNoData.upcomingNoData}
      insightTimeHorizon={insightTimeHorizonUpcoming}
      sx={{
        width: '450px',
        height: '548px',
        minHeight: '411px',
      }}
      cardList={mockList}
    />
  ),
};

export const Completed: Story = {
  render: () => (
    <CommsInsightsCardWrapper
      isLoading={false}
      label="Completed"
      count="80"
      showTimeHorizon
      column={commsSubTitle.communication}
      subColumn={commsSubTitle.completedText}
      toolTipInfo={commsProjectInsightsTooltip.Completed}
      toolTipTitle={'Completed communications'}
      insightTimeHorizon={insightTimeHorizonCompleted}
      error={false}
      isCommunicationsDataEmpty={false}
      NoDataText={commsInsightNoData.completedNoData}
      sx={{
        width: '450px',
        height: '548px',
        minHeight: '411px',
      }}
      cardList={mockList}
    />
  ),
};

export const NoData: Story = {
  render: () => (
    <CommsInsightsCardWrapper
      isLoading={false}
      label="Completed"
      count={null}
      showTimeHorizon
      column={commsSubTitle.communication}
      subColumn={commsSubTitle.completedText}
      toolTipInfo={commsProjectInsightsTooltip.Completed}
      toolTipTitle={'Completed communications'}
      insightTimeHorizon={insightTimeHorizonCompleted}
      error={false}
      isCommunicationsDataEmpty={false}
      NoDataText={commsInsightNoData.completedNoData}
      cardList={[]}
      sx={{
        width: '450px',
        height: '548px',
        minHeight: '411px',
      }}
    />
  ),
};

export const SkeletonLoading: Story = {
  render: () => (
    <CommsInsightsCardWrapper
      label="Completed"
      count={null}
      showTimeHorizon
      column={commsSubTitle.communication}
      subColumn={commsSubTitle.completedText}
      toolTipInfo={commsProjectInsightsTooltip.Completed}
      toolTipTitle={'Completed communications'}
      insightTimeHorizon={insightTimeHorizonCompleted}
      error={false}
      isLoading
      isCommunicationsDataEmpty={false}
      NoDataText={commsInsightNoData.completedNoData}
      cardList={[]}
      sx={{
        width: '450px',
        height: '548px',
        minHeight: '411px',
      }}
    />
  ),
};

export const Error: Story = {
  render: () => (
    <CommsInsightsCardWrapper
      isLoading={false}
      label="Completed"
      count="80"
      showTimeHorizon
      column={commsSubTitle.communication}
      subColumn={commsSubTitle.completedText}
      toolTipInfo={commsProjectInsightsTooltip.Completed}
      toolTipTitle={'Completed communications'}
      insightTimeHorizon={insightTimeHorizonCompleted}
      error
      isCommunicationsDataEmpty={false}
      NoDataText={commsInsightNoData.completedNoData}
      sx={{
        width: '450px',
        height: '548px',
        minHeight: '411px',
      }}
      cardList={undefined}
    />
  ),
};

export const ServerError: Story = {
  render: () => (
    <CommsInsightsCardWrapper
      isLoading={false}
      label="Completed"
      count={null}
      showTimeHorizon
      column={commsSubTitle.communication}
      subColumn={commsSubTitle.completedText}
      toolTipInfo={commsProjectInsightsTooltip.Completed}
      toolTipTitle={'Completed communications'}
      insightTimeHorizon={insightTimeHorizonCompleted}
      error={false}
      isCommunicationsDataEmpty
      NoDataText={commsInsightNoData.completedNoData}
      sx={{
        width: '450px',
        height: '548px',
        minHeight: '411px',
      }}
      cardList={undefined}
    />
  ),
};
