'use client';

// react
import { useState } from 'react';

// mui
import { Box, SxProps } from '@mui/material';

// components
import Calendar from 'src/stories/components/Calendar/Calendar';

// @types
import { CommunicationsArray } from 'src/validator/communications/communications';

// redux
import { TRootState } from 'src/redux/rootReducer';

// hooks
import { useSelector } from 'react-redux';

export interface IMonthView {
  title: string;
  sx?: SxProps;
  programId: string;
  projectId: string;
  defaultEventsCallback?: () => CommunicationsArray;
}

// if calendar should have different events, events should be passed as prop
export default function MonthView({ sx, defaultEventsCallback, programId, projectId }: IMonthView) {
  const [date, setDate] = useState<Date>(new Date());
  const handleDateChange = async (newDate: Date) => setDate(newDate);
  const communication = useSelector(
    (state: TRootState) => state.communication.projectCommunications
  ) as CommunicationsArray;
  return (
    <Box sx={{ position: 'relative', ...sx }}>
      <Calendar
        defaultEventsCallback={defaultEventsCallback}
        programId={programId}
        projectId={projectId}
        communications={communication}
        date={date}
        setDate={handleDateChange}
      />
    </Box>
  );
}
