import { Channel, Content, Status } from 'src/constants/communications';

export const internalExternalSelectOptions = [
  {
    name: 'Internal',
    value: 'Internal',
  },
  {
    name: 'External',
    value: 'External',
  },
  {
    name: 'Both',
    value: 'Both',
  },
];
export const legalPOCSelectOptions = ['Yes', 'No'];
export const prioritySelectOptions = ['Yes', 'No'];
export const frequencySelectOptions = [
  'One-Time',
  'Daily',
  'Bi-Weekly',
  'Weekly',
  'Monthly',
  'Quarterly',
  'Annually',
  'Other',
];

export const placeholders = {
  contentSources: {
    text: 'Enter content sources',
  },
  engagement: {
    text: 'Enter value from 1% to 100%',
    error: 'Please enter a value between 1% to 100%',
    suffix: '%',
  },
  owner: {
    text: 'Enter owner name',
  },
};

export const communicationsActionButtonTitle = {
  save: 'Create',
  update: 'Save changes',
};

export const communicationDetailOverview = {
  communicationStatus: {
    id: 'communication-status',
    name: 'communicationStatus',
    label: 'Communication status',
    placeholder: 'Select',
    options: [
      {
        id: '1',
        name: Status.NotStarted,
        value: Status.NotStarted,
        backgroundColor: '#DCDCDB',
        color: '#3B3944',
      },
      {
        id: '2',
        name: Status.InProgress,
        value: Status.InProgress,
        backgroundColor: '#A8DBFF',
        color: '#0044C0',
      },
      {
        id: '3',
        name: Status.UnderReview,
        value: Status.UnderReview,
        backgroundColor: '#DAEFF6',
        color: '#1A586B',
      },
      {
        id: '4',
        name: Status.SentForApproval,
        value: Status.SentForApproval,
        backgroundColor: '#E6DCFF',
        color: '#460073',
      },
      {
        id: '5',
        name: Status.Completed,
        value: Status.Completed,
        backgroundColor: '#C0FFC0',
        color: '#007B00',
      },
      {
        id: '6',
        name: Status.Descoped,
        value: Status.Descoped,
        backgroundColor: '#FFC9C0',
        color: '#610000',
      },
    ],
  },
  channelMedium: {
    id: 'channel-medium',
    name: 'channelMedium',
    label: 'Channel/medium',
    placeholder: 'Select',
    options: [
      {
        id: '1',
        name: Channel.Email,
        value: Channel.Email,
      },
      {
        id: '2',
        name: Channel.SiteUploadPosting,
        value: Channel.SiteUploadPosting,
      },
      {
        id: '3',
        name: Channel.InPersonEvent,
        value: Channel.InPersonEvent,
      },
      {
        id: '4',
        name: Channel.VirtualEvent,
        value: Channel.VirtualEvent,
      },
    ],
  },
  contentEventType: {
    id: 'content-event-type',
    name: 'contentEventType',
    label: 'Content/event type',
    placeholder: 'Select',
    options: [
      { id: '1', value: Content.Audio, name: Content.Audio },
      { id: '2', value: Content.Video, name: Content.Video },
      { id: '3', value: Content.Presentation, name: Content.Presentation },
      { id: '4', value: Content.Article, name: Content.Article },
      { id: '5', value: Content.Announcement, name: Content.Announcement },
      { id: '6', value: Content.FAQsJobAid, name: Content.FAQsJobAid },
      { id: '7', value: Content.Newsletter, name: Content.Newsletter },
      { id: '8', value: Content.OneOnOneMeeting, name: Content.OneOnOneMeeting },
      { id: '9', value: Content.SmallGroupMeeting, name: Content.SmallGroupMeeting },
      { id: '10', value: Content.Townhall, name: Content.Townhall },
      { id: '11', value: Content.Other, name: Content.Other },
    ],
  },
};

export enum LevelKey {
  LEVEL_1_KEY = 'level_1',
  LEVEL_2_KEY = 'level_2',
  LEVEL_3_KEY = 'level_3',
}
