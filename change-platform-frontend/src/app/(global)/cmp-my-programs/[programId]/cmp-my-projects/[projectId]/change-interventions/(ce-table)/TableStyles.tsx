// components
import { CellStyleProps, shortenToDisplayLen } from 'src/stories/components/CustomTable';

// utils
import { formatToStaticDate } from 'src/utils/formatTime';

// @types
import { TDateISO } from 'src/@types/ISOstring';

// validator
import { CommsTableData } from 'src/validator/communications/communications';

const cellTwoStyle = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const cellStylesCommunication = (): CellStyleProps<CommsTableData> => ({
  title: {
    cellStyle: cellTwoStyle,
    cellText: {
      maxWidth: '467px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      display: 'inline-block',
      whiteSpace: 'nowrap',
    },
    format: (text: string | undefined) => shortenToDisplayLen(text, 'title'),
  },
  channelMedium: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'channelMedium'),
  },
  contentEventType: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | undefined | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'contentEventType'),
  },
  stakeholderGroups: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'stakeholderGroups'),
  },
  date: {
    cellStyle: cellTwoStyle,
    format: (text: TDateISO | string | undefined) =>
      text !== undefined ? formatToStaticDate(text || '') : '',
  },
  communicationStatus: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'communicationStatus'),
  },
  priority: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'priority'),
  },
  owner: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined | null) => {
      const shortenedText = shortenToDisplayLen(text, 'owner');
      return typeof shortenedText === 'string' ? shortenedText.replace(/\|/g, ', ') : shortenedText;
    },
  },
  frequency: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'frequency'),
  },
  endDate: {
    cellStyle: cellTwoStyle,
    format: (text: TDateISO | string | undefined | null) =>
      text !== undefined ? formatToStaticDate(text || '') : '',
  },
  engagement: {
    cellStyle: cellTwoStyle,
    format: (text: number | string | undefined | null) =>
      shortenToDisplayLen(text?.toString(), 'engagement'),
  },
  level01Ids: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | undefined | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'level01Ids'),
  },
  level02Ids: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | undefined | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'level02Ids'),
  },
  level03Ids: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | undefined | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'level03Ids'),
  },
  persona: {
    cellStyle: cellTwoStyle,
    format: (array: { id: string; name: string }[] | undefined) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'persona');
    },
  },
  locations: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'locations'),
  },
  location2Ids: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'location2Ids'),
  },
  location3Ids: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'location3Ids'),
  },
  legalPOC: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined | null) => shortenToDisplayLen(text, 'legalPOC'),
  },
  approver: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined | null) => {
      const shortenedText = shortenToDisplayLen(text, 'approver');
      return typeof shortenedText === 'string' ? shortenedText.replace(/\|/g, ', ') : shortenedText;
    },
  },
  senderOrganizer: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'senderOrganizer'),
  },
  internalExternal: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined | null) => shortenToDisplayLen(text, 'internalExternal'),
  },
  languages: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'languages'),
  },
  contentSources: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined | null) => shortenToDisplayLen(text, 'contentSources'),
  },
  changeImpacts: {
    cellStyle: cellTwoStyle,
    format: (text: number | string | undefined | null) =>
      shortenToDisplayLen(text?.toString(), 'changeImpacts'),
  },
  workstreams: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'workstreams'),
  },
  assignedInterventions: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'assignedInterventions'),
  },
});

export const initialCommsColMinWidth = {
  title: 220,
  channelMedium: 180,
  stakeholderGroups: 220,
  date: 180,
  communicationStatus: 180,
  priority: 180,
  owner: 190,
  frequency: 190,
  endDate: 180,
  engagement: 180,
  level01Ids: 450,
  level02Ids: 450,
  level03Ids: 450,
  persona: 190,
  locations: 450,
  location2Ids: 450,
  location3Ids: 450,
  approver: 190,
  senderOrganizer: 190,
  internalExternal: 180,
  languages: 180,
  contentSources: 180,
  changeImpacts: 180,
  workstreams: 190,
  legalPOC: 300,
};
