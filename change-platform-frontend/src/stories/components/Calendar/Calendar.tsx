'use client';

import { useEffect, useRef, useState } from 'react';

// next
import { DateSelectArg, EventClickArg, EventDropArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin, { EventResizeDoneArg } from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react'; // => request placed at the top
import timeGridPlugin from '@fullcalendar/timegrid';
import { useRouter } from 'next/navigation';

// mui
import { Card, Stack, useTheme } from '@mui/material';
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';

// redux
import { selectRange, updateEvent } from 'src/redux/slices/calendar';
import { RootState, useDispatch } from 'src/redux/store';

// path
import { PATH_PAGE } from 'src/routes/paths';

// @types
import { CalendarView } from 'src/@types/calendar';
import { CommunicationsArray } from 'src/validator/communications/communications';

// components
import useResponsive from 'src/hooks/useResponsive';

// shared
import { CalendarStyle, CalendarToolbar } from 'src/stories/components/Calendar';
import { EventContentArg } from '@fullcalendar/common';

// CALENDAR

interface ICalendar {
  programId: string;
  projectId?: string;
  defaultEventsCallback?: () => CommunicationsArray;
  communications: CommunicationsArray;
  date?: Date;
  setDate: (date: Date) => void;
  isLoading?: boolean;
}

const selectedEventSelector = (state: RootState) => {
  const { events, selectedEventId } = state.calendar;
  if (selectedEventId) {
    return events.find((_event) => _event.id === selectedEventId);
  }
  return null;
};

const renderTooltip = (e: EventContentArg, textColor?: string) => {
  const maxCharacterLength = 10;
  interface TextElementProps {
    style?: React.CSSProperties;
  }
  const TextElement: React.FC<TextElementProps> = ({ style }) => (
    <span style={{ color: textColor, fontWeight: 500, ...style }}>{e.event.title}</span>
  );
  if (e.event.title.length > maxCharacterLength) {
    return (
      <Tooltip title={e.event.title} placement="top-end" arrow size="small">
        {
          <TextElement
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: 'block',
              maxWidth: '100px',
            }}
          />
        }
      </Tooltip>
    );
  }
  return <TextElement />;
};

export default function Calendar({
  programId,
  projectId,
  defaultEventsCallback,
  communications,
  date = new Date(),
  setDate,
  isLoading,
}: ICalendar) {
  const router = useRouter();

  const dispatch = useDispatch();

  const isDesktop = useResponsive('up', 'sm');

  const calendarRef = useRef<FullCalendar>(null);

  const [defaultEvents, setDefaultEvents] = useState<CommunicationsArray>([]);

  const [view, setView] = useState<CalendarView>(isDesktop ? 'dayGridMonth' : 'listWeek');

  const [isOpenActions, setIsOpenActions] = useState(false);

  const theme = useTheme();

  useEffect(() => {
    if (!defaultEventsCallback) {
      setDefaultEvents(communications);
    } else {
      setDefaultEvents(defaultEventsCallback());
    }
  }, [dispatch, defaultEventsCallback]);

  useEffect(() => {
    const calendarEl = calendarRef.current;
    const newView = isDesktop ? 'dayGridMonth' : 'listWeek';
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      // skip changing the view if it already matches
      if (calendarApi.view.type === newView) return;

      calendarApi.changeView(newView);
      setView(newView);
      setDate(calendarApi.getDate());
    }
  }, [isDesktop]);

  // attempt to refresh events when switching months on calendar
  useEffect(() => {
    const calendarApi = calendarRef.current;

    if (calendarApi) {
      // TODO: Should trigger an onloading state because it takes time to load the new events
      setDefaultEvents(communications);
      calendarApi.render();
    }
  }, [communications]);

  const handleClickDatePrev = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.prev();
      setDate(calendarApi.getDate());
    }
  };

  const handleClickDateNext = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.next();
      setDate(calendarApi.getDate());
    }
  };

  const handleSelectRange = (arg: DateSelectArg) => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.unselect();
    }

    dispatch(selectRange(arg.start, arg.end));
  };

  const handleSelectEvent = (arg: EventClickArg) => {
    if (!communications) return;
    const communication = communications.find((o) => o.id === arg.event.id);
    router.push(
      `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId ?? communication?.projectId}${PATH_PAGE.cmpCommunications}${PATH_PAGE.communicationDetail}/${communication?.id}`
    );
  };

  // default handlers. Can be modified with finished design and logic
  const handleResizeEvent = async ({ event }: EventResizeDoneArg) => {
    try {
      dispatch(
        updateEvent(event.id, {
          allDay: event.allDay,
          start: event.start,
          end: event.end,
        })
      );
    } catch (error) {
      // TODO handle errors correctly
      // eslint-disable-next-line no-console
      console.error(error);
    }
  };

  // default handlers. Can be modified with finished design and logic
  const handleDropEvent = async ({ event }: EventDropArg) => {
    try {
      dispatch(
        updateEvent(event.id, {
          allDay: event.allDay,
          start: event.start,
          end: event.end,
        })
      );
    } catch (error) {
      // TODO handle errors correctly
      // eslint-disable-next-line no-console
      console.error(error);
    }
  };

  const handleMoreLinkClick = (arg) => {
    setTimeout(() => {
      const popover = document.querySelector('.fc-popover') as HTMLElement;
      if (popover) {
        const rect = (arg.jsEvent.target as HTMLElement).getBoundingClientRect();
        const calendarContainer = document.querySelector(
          '.fc-view-harness.fc-view-harness-active'
        ) as HTMLElement;
        if (calendarContainer) {
          const containerRect = calendarContainer.getBoundingClientRect();
          popover.style.position = 'absolute';
          popover.style.top = `${rect.bottom + calendarContainer.scrollTop - containerRect.top}px`;
          popover.style.left = `${rect.left + calendarContainer.scrollLeft - containerRect.left}px`;
          // Setting the display to block after calculating where the popover should be
          // so that the popover doesn't appear in the top left at any point
          popover.style.display = 'block';
        }
      }
    }, 1);
    return 'popover';
  };

  return (
    <Card sx={{ boxShadow: 'none', width: '100%' }}>
      <CalendarStyle>
        <CalendarToolbar
          date={date}
          onNextDate={handleClickDateNext}
          onPrevDate={handleClickDatePrev}
          programId={programId}
          projectId={projectId as string}
          isOpenActions={isOpenActions}
          setIsOpenActions={setIsOpenActions}
        />
        <Stack sx={{ filter: isOpenActions ? 'blur(4px)' : '' }}>
          <FullCalendar
            weekends
            editable
            droppable
            // selectable
            events={defaultEvents ?? undefined}
            ref={calendarRef}
            firstDay={1}
            rerenderDelay={10}
            initialDate={date}
            initialView={view}
            dayMaxEvents={3}
            moreLinkContent="..."
            moreLinkClick={handleMoreLinkClick}
            eventDisplay="block"
            fixedWeekCount={false}
            headerToolbar={false}
            allDayMaintainDuration
            eventResizableFromStart
            select={handleSelectRange}
            eventDrop={handleDropEvent}
            eventClick={handleSelectEvent}
            eventResize={handleResizeEvent}
            height={isDesktop ? 720 : 'auto'}
            plugins={[listPlugin, dayGridPlugin, timeGridPlugin, interactionPlugin]}
            displayEventTime={false}
            timeZone="UTC"
            eventContent={(infoEvent: EventContentArg) =>
              renderTooltip(infoEvent, theme.newPalette.neutrals[30])
            }
          />
        </Stack>
      </CalendarStyle>
    </Card>
  );
}
