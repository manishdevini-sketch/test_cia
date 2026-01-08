'use client';

// react
import { useState } from 'react';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setSelectedDate } from 'src/redux/slices/communication';

// mui
import { Stack, useTheme, SxProps } from '@mui/material';

// components
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { SkeletonLoading } from 'src/stories/components/SkeletonLoading';
import Calendar from 'src/stories/components/Calendar/Calendar';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// hooks
import useProgramCommunications from 'src/hooks/backend/useProgramCommunications';

// validator
import { CommunicationsArray } from 'src/validator/communications/communications';

// types
import { SkeletonLoadingType } from 'src/stories/components/SkeletonLoading/SkeletonLoading';

// static
import {
  communicationCalendarHeader,
  fadeInTimeout,
  noDataMessageCommunicationsContent,
} from 'src/_cmp_static';

interface ICECalendar {
  programId: string;
  communications: CommunicationsArray;
  headerHeight?: number;
  rowGap: string | number;
  hideDescription?: boolean;
  isLoadingReferenceData?: boolean;
  isValidatingReferenceData?: boolean;
  sx?: SxProps;
}

const CECalendar = ({
  programId,
  communications,
  headerHeight,
  hideDescription,
  isLoadingReferenceData,
  isValidatingReferenceData,
  rowGap,
  sx,
}: ICECalendar) => {
  const dispatch = useDispatch();
  const theme = useTheme();

  const { selectedDate } = useSelector((state: TRootState) => state.communication);

  const [isLoading, setLoading] = useState(false);

  const handleDateChange = async (newDate: Date) => {
    if (newDate.getTime() === selectedDate.getTime()) return;
    setLoading(true);
    await dispatch(setSelectedDate(newDate));
    setLoading(false);
  };

  const showCommunicationCalendar = communications ? (
    <Stack
      sx={{
        width: '100%',
      }}
    >
      <Calendar
        key={selectedDate.toISOString()}
        programId={programId}
        communications={communications}
        setDate={handleDateChange}
        date={selectedDate}
      />
    </Stack>
  ) : (
    <NoDataMessage
      programId={programId}
      content={noDataMessageCommunicationsContent.calendar}
      isDataEmpty
    />
  );

  const showCommunicationCalendarContent = showCommunicationCalendar;

  return (
    <Stack
      id="CECalendar"
      rowGap={rowGap}
      sx={sx}
      style={{
        scrollMarginTop: headerHeight,
      }}
    >
      <SectionTitle
        title={communicationCalendarHeader.title}
        subtitle={communicationCalendarHeader.description}
        hideDescription={hideDescription}
      />
      <SkeletonLoading
        variant={SkeletonLoadingType.CALENDAR}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{
          width: '100%',
          height: theme.spacing(93.5),
        }}
      >
        {isLoadingReferenceData || isValidatingReferenceData || isLoading
          ? null
          : showCommunicationCalendarContent}
      </SkeletonLoading>
    </Stack>
  );
};

export default CECalendar;
