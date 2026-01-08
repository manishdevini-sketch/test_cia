'use-client';

// mui
import { FormControl, Stack, useTheme } from '@mui/material';

// components
import CustomDatePicker from 'src/stories/components/CustomDatePicker/CustomDatePicker';
import { Iconify } from 'src/stories/components/Iconify';
import { Label } from '@/stories/components/Text';

// types
import { IHandleForm } from '@/[programId]/cmp-my-projects/(project-form)/ProjectForm';

import { errorEndDateField, errorReqField } from 'src/_cmp_static';

interface ICalendarField {
  keyName: string;
  name: string;
  rowId: string;
  subRowId?: string;
  subKeyName?: string;
  selectedDate: string;
  isEmpty: boolean;
  placeholder: string;
  label: string;
  isRequired: boolean;
  onChange: ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => void;
  minDate?: Date;
  maxDate?: Date;
  isErrorFree?: boolean;
  errorMessage?: string;
}

const CalendarField = ({
  keyName,
  name,
  rowId,
  subRowId,
  subKeyName,
  selectedDate,
  isEmpty,
  placeholder,
  label,
  isRequired,
  onChange,
  minDate,
  maxDate,
  isErrorFree,
  errorMessage,
}: ICalendarField) => {
  const theme = useTheme();

  const dateValue = selectedDate ? new Date(selectedDate) : undefined;

  let errorMsg = '';
  let hasDateError = false;

  if (isErrorFree) {
    hasDateError = isRequired && (!dateValue || dateValue.toString() === '');
  }

  if (hasDateError) {
    errorMsg = errorReqField;
  } else if (errorMessage) {
    errorMsg = errorEndDateField;
  }

  return (
    <Stack sx={{ mt: '1px' }}>
      <FormControl>
        <Label
          name={label}
          isRequired={isRequired}
          sx={{ padding: '0 0 4px 12px', color: theme.newPalette.texts[35] }}
        />
        <CustomDatePicker
          selectedDate={
            dateValue
              ? new Date(dateValue.getTime() + new Date().getTimezoneOffset() * 60000)
              : undefined
          }
          onChange={(newDate: Date | undefined) => {
            const adjustedDate = newDate
              ? new Date(newDate.getTime() - new Date().getTimezoneOffset() * 60000)
              : undefined;
            onChange({
              keyName,
              value: adjustedDate ? adjustedDate.toISOString() : undefined,
              name,
              rowId,
              subRowId,
              subKeyName,
            });
          }}
          isEmpty={isEmpty}
          placeholder={placeholder}
          icon={
            <Iconify
              icon="ic:outline-calendar-today"
              sx={{ color: dateValue ? theme.palette.grey[1000] : theme.palette.cmp.bodyRegular }}
            />
          }
          sx={{
            width: '340px',
            height: '48px',
            transform: 'none',
            cursor: 'pointer',

            '.react-datepicker-popper': {
              marginTop: '-10px',
              marginBottom: '-10px',
            },
          }}
          customInputSx={{
            top: '16px',
            left: '18px',
          }}
          minDate={
            minDate
              ? new Date(minDate.getTime() + new Date().getTimezoneOffset() * 60000)
              : undefined
          }
          maxDate={
            maxDate
              ? new Date(maxDate.getTime() + new Date().getTimezoneOffset() * 60000)
              : undefined
          }
          hasError={hasDateError}
          errorMsg={errorMessage}
        />
      </FormControl>
    </Stack>
  );
};

export default CalendarField;
