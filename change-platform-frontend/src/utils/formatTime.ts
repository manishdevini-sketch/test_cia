import { format, getTime, formatDistanceToNow } from 'date-fns';
import { utcToZonedTime, format as formatTz } from 'date-fns-tz';
import dateFormats from 'src/theme/dates';

// ----------------------------------------------------------------------

export function formatDate(date: Date | string | number, dateFormat: string = dateFormats.default) {
  // Convert the UTC date to the local timezone
  const localDate = utcToZonedTime(
    new Date(date),
    Intl.DateTimeFormat().resolvedOptions().timeZone
  );

  // Format the local date
  return formatTz(localDate, dateFormat, {
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

export function fTimestamp(date: Date | string | number) {
  return getTime(new Date(date));
}

export function fToNow(date: Date | string | number) {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
  });
}

export function formatToISOString(date: Date | string | number) {
  const parsedDate = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return format(parsedDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
}

export function applyTimezoneOffset(date: Date, addOffset: boolean) {
  const dateObject = new Date(date);
  const offsetMultiplier = addOffset ? 1 : -1;
  return new Date(dateObject.getTime() + offsetMultiplier * new Date().getTimezoneOffset() * 60000);
}

// function to manipulate backend response to inject miliseconds
// eslint-disable-next-line @typescript-eslint/no-shadow
export function formatDateWithMilliseconds(dateString: string | undefined) {
  if (!dateString) return '';

  if (dateString.includes('.')) {
    return dateString;
  }
  return `${dateString}.000Z`;
}

export const formatDateToDateFormats = (
  dateISO: string | Date | undefined,
  formatString: string
): string => {
  if (!dateISO) return '';

  let date: Date;

  // Handle both string and Date inputs
  if (typeof dateISO === 'string') {
    // Convert the string to a UTC date manually
    const utcDate = new Date(dateISO);
    date = new Date(utcDate.getUTCFullYear(), utcDate.getUTCMonth(), utcDate.getUTCDate());
  } else {
    date = dateISO;
  }

  try {
    return format(date, formatString);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error formatting date:', error);
    return '';
  }
};

export function dateString(date: Date | string | number) {
  return formatToISOString(date).replace(/T/, '_').replace(/\..+/, '');
}

export function formatToStaticDate(dateInput: string | Date): string {
  // Parse the input date to ensure it's treated as UTC
  const date = new Date(dateInput);

  // Extract the UTC year, month, and day
  const year = date.getUTCFullYear();
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0'); // Months are 0-based
  const day = date.getUTCDate().toString().padStart(2, '0'); // Days are 1-based

  // Return in MM/DD/YYYY format
  return `${month}/${day}/${year}`;
}
