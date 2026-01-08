'use client';

// react
import { useState } from 'react';

// mui
import { Stack } from '@mui/material';

// next
import { useParams } from 'next/navigation';

// components
import Calendar from 'src/stories/components/Calendar/Calendar';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// types
import { CommunicationsArray } from 'src/validator/communications/communications';

// redux
import { TRootState } from 'src/redux/rootReducer';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedDate } from 'src/redux/slices/communication';

// hooks
import useProjectCommunications from 'src/hooks/backend/useProjectCommunications';

// static
import { fadeInTimeout, noDataMessageCommunicationsContent } from 'src/_cmp_static';

interface CECalendarProps {
  communications: CommunicationsArray;
}
export const CECalendar = ({ communications }: CECalendarProps) => {
  const dispatch = useDispatch();
  const params = useParams();

  const activeProgramID =
    typeof params?.programId !== undefined ? (params?.programId as string) : '';
  const activeProjectID =
    typeof params?.projectId !== undefined ? (params?.projectId as string) : '';

  const { selectedDate } = useSelector((state: TRootState) => state.communication);
  const [isLoading, setLoading] = useState(false);

  const handleDateChange = async (newDate: Date) => {
    // skip handling a changed date if the date hasn't changed
    if (newDate.getTime() === selectedDate.getTime()) return;
    setLoading(true);
    await dispatch(setSelectedDate(newDate));

    setLoading(false);
    // else await mutateProgramCommunications(); -- Comment on this in the mean time since this code is rendering to the program-level pages.
  };

  // Check if communications is falsy (null, undefined, or empty)
  const showCalendar = communications && communications.length > 0;

  return (
    <Stack
      id="CECalendar"
      sx={{
        width: '100%',
      }}
    >
      {isLoading ? (
        <SkeletonLoading
          variant={SkeletonLoadingType.CALENDAR}
          crossFadeChildren
          fadeInTimeout={fadeInTimeout}
          sx={{
            width: '100%',
            height: '780px',
          }}
        />
      ) : showCalendar ? (
        <Calendar
          programId={activeProgramID}
          projectId={activeProjectID}
          communications={communications}
          setDate={handleDateChange}
          date={selectedDate}
        />
      ) : (
        <NoDataMessage
          programId={activeProgramID}
          content={noDataMessageCommunicationsContent.calendar}
          isDataEmpty
        />
      )}
    </Stack>
  );
};
