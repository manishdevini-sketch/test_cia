// define type for fields/names of date formats
interface IDateFormats {
  default: string;
  modHistoryField: string;
  notesField: string;
  progressCard: string;
  calendarToolbar: string;
  recentProjectsCard: string;
  upcomingEventsCard: string;
  tableStyles: string;
  calendarForm: string;
  uploadDownloadForm: string;
}

// month first date formats
const MMddyyyy = 'MM/dd/yyyy';
const MMddyyyyp = `${MMddyyyy} | p`;
const MMdd = 'MMMM dd';
const mmddYYYY = 'MM.dd.yyyy';

const monthFirst: IDateFormats = {
  default: MMddyyyy,
  modHistoryField: MMddyyyyp,
  notesField: MMddyyyyp,
  progressCard: 'MMM do',
  calendarToolbar: 'MMMM yyyy',
  recentProjectsCard: MMddyyyy,
  upcomingEventsCard: MMdd,
  tableStyles: MMddyyyy,
  calendarForm: `${MMddyyyy} hh:mm a`,
  uploadDownloadForm: 'MM/dd/yyyy',
};

// day first date formats
const ddMMyyyy = 'dd/MM/yyyy';
const ddMMyyyyp = `${ddMMyyyy} | p`;
const ddMM = 'dd MMMM';
const ddmmYYYY = 'dd.MM.yyyy';

const dayFirst: IDateFormats = {
  default: ddMMyyyy,
  modHistoryField: ddMMyyyyp,
  notesField: ddMMyyyyp,
  progressCard: 'do MMM',
  calendarToolbar: 'MMMM yyyyy',
  recentProjectsCard: ddMMyyyy,
  upcomingEventsCard: ddMM,
  tableStyles: ddMMyyyy,
  calendarForm: `${ddMMyyyy} hh:mm a`,
  uploadDownloadForm: ddmmYYYY,
};

// set the date format to select either the month first or day first formats
const useDayFirst = false;
let dateFormats = monthFirst;
if (useDayFirst) {
  dateFormats = dayFirst;
}

// export
export default dateFormats;
