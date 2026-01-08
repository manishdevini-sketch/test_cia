import { styled, alpha } from '@mui/material/styles';
import { maxHeight } from '@mui/system';

// ----------------------------------------------------------------------

const CalendarStyle = styled('div')(({ theme }) => ({
  width: 'calc(100% + 2px)',
  marginLeft: -1,
  marginBottom: -1,
  height: 930,
  '& .fc': {
    '--fc-list-event-dot-width': '8px',
    '--fc-border-color': alpha(theme.newPalette.neutrals[60], 0.24),
    '--fc-event-border-color': theme.newPalette.info,
    '--fc-now-indicator-color': theme.newPalette.alert[50],
    '--fc-today-bg-color': theme.newPalette.surface[92],
    '--fc-page-bg-color': theme.newPalette.common.white,
    '--fc-neutral-bg-color': theme.newPalette.surface[95],
    '--fc-list-event-hover-bg-color': theme.newPalette.action.hover,
    '--fc-highlight-color': alpha(theme.newPalette.blue[50], 0.08),
  },

  '& .fc .fc-license-message': { display: 'none' },
  '& .fc a': { color: theme.newPalette.primary.text },
  '& .fc-theme-standard .fc-scrollgrid': { border: 0 },
  '& .fc .fc-scrollgrid-section-liquid > td': {
    borderBottom: '2px solid var(--fc-border-color)',
    borderLeft: '2px solid var(--fc-border-color)',
    borderRight: '2px solid var(--fc-border-color)',
    borderRadius: theme.spacing(0, 0, 2, 2),
  },

  // Table Head
  '& .fc .fc-col-header ': {
    '& th': {
      borderColor: 'transparent',
      backgroundColor: theme.newPalette.surface[96],
    },
    '& .fc-col-header-cell-cushion': {
      ...theme.newTypography.label.regular.m,
      color: theme.newPalette.neutrals[50],
      padding: theme.spacing(1.625, 0),
    },
    '& .fc-col-header-cell.fc-day.fc-day-sun': {
      borderRadius: theme.spacing(0, 2, 0, 0),
    },
    '& .fc-col-header-cell.fc-day.fc-day-mon': {
      borderRadius: theme.spacing(2, 0, 0, 0),
    },
  },

  // Event
  '& .fc .fc-event': {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
  '& .fc .fc-event .fc-event-main': {
    padding: theme.spacing(0, 0, 0, 2.25),
    borderRadius: 4,
    backgroundColor: theme.newPalette.common.white,
    transition: theme.transitions.create('filter'),
    '&:hover': { filter: 'brightness(0.92)' },
  },
  '& .fc .fc-event .fc-event-main-frame': {
    ...theme.newTypography.label.medium.s,
    color: theme.newPalette.neutrals[30],
    overflow: 'hidden',
  },
  '& .fc .fc-daygrid-event .fc-event-title': {
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  },
  '& .fc .fc-event .fc-event-time': {
    padding: 0,
    overflow: 'unset',
    fontWeight: theme.newTypography.fontWeightBold,
  },

  // Popover
  '& .fc .fc-popover': {
    border: 0,
    overflow: 'auto',
    display: 'none',
    maxHeight: 200,
    boxShadow: theme.customShadows.z20,
    borderRadius: theme.shape.borderRadius,
    backgroundColor: theme.newPalette.common.white,
  },
  '& .fc .fc-popover-header': {
    ...theme.newTypography.label.semibold.m,
    padding: theme.spacing(1),
    backgroundColor: alpha(theme.newPalette.neutrals[60], 0.12),
    borderBottom: `solid 1px ${alpha(theme.newPalette.neutrals[60], 0.24)}`,
  },
  '& .fc .fc-popover-close': {
    opacity: 0.48,
    transition: theme.transitions.create('opacity'),
    '&:hover': { opacity: 1 },
  },
  '& .fc .fc-more-popover .fc-popover-body': {
    padding: theme.spacing(1.5),
  },
  '& .fc .fc-popover-body': {
    '& .fc-daygrid-event.fc-event-start, & .fc-daygrid-event.fc-event-end': {
      margin: theme.spacing(0.25, 0),
    },
  },

  // Month View
  '.fc .fc-daygrid-day-top': {
    justifyContent: 'flex-end',
    marginBottom: theme.spacing(0.5),
  },

  // Day
  '.fc .fc-daygrid-day': {
    '.fc-daygrid-day-number': {
      margin: theme.spacing(0.375, 0, 0, 0.375),
      fontWeight: theme.newTypography.fontWeightMedium,
      width: 28,
      height: 28,
      padding: 0,
      textAlign: 'center',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: theme.newPalette.neutrals[30],
    },
  },

  '.fc-daygrid-day-frame': {
    minHeight: 110,
  },

  '.fc .fc-daygrid-day-bottom': {
    margin: 0,
  },

  // Blue circle ball next to event
  '.fc .fc-event .fc-event-main ': {
    position: 'relative',
    height: 20,
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
    '::before': {
      position: 'absolute',
      content: '""',
      width: 8,
      height: 8,
      backgroundColor: theme.newPalette.action.focus,
      borderRadius: theme.shape.borderRadius,
      zIndex: '-1',
      opacity: '1',
      left: theme.spacing(0.25),
      top: theme.spacing(0.75),
    },
  },

  // Today day
  '.fc .fc-daygrid-day.fc-day-today': {
    backgroundColor: theme.newPalette.common.white,
    '.fc-daygrid-day-number': {
      color: theme.newPalette.common.white,
      '::before': {
        position: 'absolute',
        content: '""',
        width: 28,
        height: 28,
        backgroundColor: theme.newPalette.neutrals[30],
        borderRadius: theme.spacing(2),
        zIndex: '-1',
        top: '0',
        left: '0',
      },
    },
  },

  '& .fc .fc-day-other .fc-daygrid-day-top': {
    opacity: 1,
    '& .fc-daygrid-day-number': {
      color: theme.newPalette.neutrals[60],
      fontWeight: theme.newTypography.fontWeightRegular,
    },
  },
  '& .fc .fc-daygrid-day-number': {
    ...theme.newTypography.body.regular.s,
    padding: theme.spacing(1, 1, 0),
  },
  '& .fc .fc-daygrid-event': {
    marginTop: 4,
  },
  '& .fc .fc-daygrid-event.fc-event-start, & .fc .fc-daygrid-event.fc-event-end': {
    margin: theme.spacing(0, 1, 0, 1),
    border: 'none',
  },
  '& .fc .fc-daygrid-more-link': {
    ...theme.newTypography.label.medium.s,
    color: theme.newPalette.neutrals[30],
    margin: theme.spacing(0, 1),
    width: `calc(100% - ${theme.spacing(2)})`,
    padding: theme.spacing(0, 0, 0, 3.75),
    height: 20,
    display: 'flex',
    alignItems: 'center',
    transition: theme.transitions.create('filter'),
    borderRadius: theme.spacing(0.5),
    backgroundColor: theme.newPalette.common.white,
    '&:hover': { filter: 'brightness(0.92)' },
  },

  // Week & Day View
  '& .fc .fc-timegrid-axis-cushion': {
    ...theme.newTypography.body.regular.s,
    color: theme.newPalette.neutrals[40],
    padding: 0,
  },
  '& .fc .fc-timegrid-slot-label-cushion': {
    ...theme.newTypography.body.regular.s,
  },

  // Agenda View
  '& .fc-direction-ltr .fc-list-day-text, .fc-direction-rtl .fc-list-day-side-text, .fc-direction-ltr .fc-list-day-side-text, .fc-direction-rtl .fc-list-day-text':
    {
      ...theme.newTypography.label.semibold.m,
    },
  '& .fc .fc-list-event': {
    ...theme.newTypography.body.regular.s,
    '& .fc-list-event-time': {
      color: theme.newPalette.neutrals[40],
    },
  },
  '& .fc .fc-list-table': {
    '& th, td': {
      borderColor: 'transparent',
    },
  },
}));

export default CalendarStyle;
