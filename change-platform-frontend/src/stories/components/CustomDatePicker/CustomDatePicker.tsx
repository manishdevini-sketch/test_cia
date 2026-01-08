'use client';

// react
import { CSSProperties, forwardRef, MouseEvent, ReactNode, useState } from 'react';
import DatePicker, { registerLocale } from 'react-datepicker';
import enGB from 'date-fns/locale/en-GB';
import 'react-datepicker/dist/react-datepicker.css';

// @mui
import { styled, SxProps, Typography, useTheme } from '@mui/material';

// icons
import CalendarIcon, { CalendarIconDisabled, CalendarIconUnselected } from 'src/icons/calendarIcon';

// utils
import dateFormats from 'src/theme/dates';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { Label } from '@/stories/components/Text';

interface StylesProps {
  hasError?: boolean;
  isEmpty?: boolean;
  isOpen?: boolean;
  isView?: boolean;
  isUndefined?: boolean;
  isUnselected?: boolean;
  zIndex?: number;
}

registerLocale('en-GB', enGB);

const Styles = styled('div')<StylesProps>(
  ({ hasError, isEmpty, isUndefined, isUnselected, isView, theme, sx, isOpen }) => ({
    '.react-datepicker-wrapper .react-datepicker__input-container': {
      width: '340px',
      height: '48px',
    },

    '.react-datepicker__input-container div': {
      height: 'inherit',
    },

    '.react-datepicker__input-container input': {
      height: 'inherit',
      borderRadius: theme.shape.borderRadius / 2,
      border: isUnselected
        ? 'none'
        : isView
          ? 'none'
          : `1px solid ${
              hasError
                ? theme.newPalette.alert[50]
                : isEmpty || isUndefined
                  ? theme.palette.grey[1150]
                  : theme.palette.grey[875]
            }`,
      color:
        isUnselected || isEmpty || isUndefined ? theme.palette.grey[625] : theme.palette.grey[450],
      outline: 'none',
      backgroundColor:
        !isUnselected && (isEmpty || isUndefined)
          ? isView || hasError
            ? theme.palette.grey[0]
            : theme.palette.grey[1150]
          : theme.palette.grey[0],
      '&:active, &:hover': {
        backgroundColor: theme.palette.grey[0],
        borderColor: hasError
          ? theme.newPalette.alert[50]
          : isEmpty
            ? theme.newPalette.blue[90]
            : theme.newPalette.neutrals[60],
      },
      '&:focus': {
        border: hasError
          ? `1px solid ${theme.newPalette.alert[50]}`
          : `1px solid ${theme.newPalette.blue[50]}`,
        borderWidth: isOpen ? '1px' : '2px',
      },
      paddingLeft: theme.spacing(1.5),
      ...theme.typography.datePickerInput,
      ...sx,
    },

    '.react-datepicker': {
      boxShadow: theme.customShadows.datePicker,
      paddingTop: theme.spacing(2.0275),
      height: '292px',
      width: '224px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      backgroundColor: theme.palette.grey[0],
    },

    '.react-datepicker, .react-datepicker__month-container': {
      flexShrink: '0',
      justifySelf: 'center',
      borderRadius: theme.shape.borderRadius * 2,
      background: theme.palette.grey[0],
      border: 'none',
      boxSizing: 'border-box',
    },
    '.react-datepicker__day, .react-datepicker__day--keyboard-selected': {
      background: 'none',
      color: 'black',
    },
    '.react-datepicker__day': {
      border: '1px solid transparent',
      width: '24px',
      height: '24px',
      color: theme.newPalette.texts[20],
      lineHeight: '21px',
      boxSizing: 'border-box',
      ...theme.typography.datePickerDay,
      '&--selected': {
        color: theme.palette.cmp.blue,
        borderRadius: theme.shape.borderRadius * 2,
        background: theme.newPalette.blue[90],
        ...theme.typography.selectOption,
      },
      '&:hover:not(.react-datepicker__day--disabled):not(.react-datepicker__day--today)': {
        border: '1px solid transparent',
        borderRadius: '50%',
        background: theme.newPalette.blue[95],
      },
      '&:active:not(.react-datepicker__day--disabled)': {
        borderRadius: '50%',
        outline: `1px solid ${theme.palette.cmp.blue}`,
      },
      '&:focus:not(.react-datepicker__day--selected):not(.react-datepicker__day--today)': {
        color: theme.newPalette.blue[50],
        fontWeight: 500,
        backgroundColor: theme.newPalette.blue[95],
        borderColor: theme.palette.cmp.blue,
        borderWidth: '1px',
        borderStyle: 'solid',
        borderRadius: '50%',
        outline: 'none',
      },
      '&--today': {
        color: theme.newPalette.blue[50],
        fontWeight: 500,
        '&:hover:(.react-datepicker__day--today)': {
          backgroundColor: theme.palette.grey[0],
        },
        '&:focus:(.react-datepicker__day--today)': {
          backgroundColor: theme.palette.grey[0],
          borderColor: theme.palette.cmp.blue,
          borderWidth: '1px',
          borderStyle: 'solid',
          borderRadius: '50%',
          outline: 'none',
        },
      },
    },

    '.react-datepicker__week, .react-datepicker__day-names': {
      display: 'flex',
      alignItems: 'flex-start',
      marginLeft: '8px',
      marginRight: '8px',
      background: theme.palette.grey[0],
    },

    '.react-datepicker__day-name': {
      color: theme.palette.grey[450],
      width: '24px',
      ...theme.typography.datePickerDay,
    },

    '.react-datepicker__header': {
      background: theme.palette.grey[0],
      borderBottom: 'none',
      padding: '0px',
    },

    '.react-datepicker__current-month, .react-datepicker-time__header, .react-datepicker-year-header':
      {
        width: '224px',
        background: theme.palette.grey[0],
        marginBottom: theme.spacing(0.885),
        textAlign: 'center',
        ...theme.typography.dropdownElementSubtitleFont,
      },

    '.react-datepicker__day-names': {
      marginBottom: '0px',
      alignItems: 'flex-start',
      marginLeft: '14px',
      marginRight: '14px',
    },

    '.react-datepicker__month': {
      marginTop: '0px',
    },

    '.react-datepicker__day--outside-month': {
      color: theme.newPalette.neutrals[60],
    },

    '.react-datepicker__day--disabled, .react-datepicker__month-text--disabled, .react-datepicker__quarter-text--disabled':
      {
        color: theme.newPalette.neutrals[60],
        ...theme.typography.surfaceTextMedium,
      },

    '.react-datepicker__children-container': {
      width: '100%',
      padding: '0',
      margin: '0',
    },
    '.react-datepicker-popper': {
      zIndex: '2',
    },
  })
);

export interface CustomDatePickerProps {
  selectedDate: Date | undefined;
  onChange: (newDate: Date | undefined) => void;
  hasError?: boolean;
  errorMsg?: string;
  isEmpty?: boolean;
  isUnselected?: boolean;
  isView?: boolean;
  placeholder?: string;
  label?: string;
  // isRequired?: boolean;
  minDate?: Date;
  maxDate?: Date;
  sx?: SxProps;
  customInputSx?: CSSProperties;
  icon?: string | ReactNode;
  dateFormat?: string;
  helperText?: string;
  iconSx?: SxProps;
}

const actionButtonStyle = {
  display: 'flex',
  width: '36px',
  height: '22.299px',
  border: 'none',
  background: 'transparent',
  flexShrink: '0',
  marginTop: '-5px',
};
const actionButtonContainerStyle = {
  display: 'flex',
  justifyContent: 'end',
  paddingRight: '40px',
  paddingBottom: '16px',
  paddingTop: '8px',
};
const dividerStyle = {
  width: '82%',
  height: '1.014px',
  flexShrink: '0',
  border: 'none',
  marginLeft: 'auto',
  marginRight: 'auto',
};

interface InputProps {
  // eslint-disable-next-line react/no-unused-prop-types
  label?: string;
  value?: string;
  onClick: (e: MouseEvent<HTMLInputElement>) => void;
  inputPlaceholder?: string;
  // eslint-disable-next-line react/no-unused-prop-types
  sx?: SxProps;
  customInputSx?: CSSProperties;
  icon?: string | ReactNode;
  isUnselected?: boolean;
  setIsOpen: (value: boolean) => void;
}

// eslint-disable-next-line react/display-name
const CustomInput = forwardRef<HTMLInputElement, InputProps>(
  ({ value, onClick, inputPlaceholder, customInputSx, icon, isUnselected, setIsOpen }, ref) => {
    const handleBlur = () => {
      setIsOpen(false);
    };

    const theme = useTheme();

    const handleOnKeyDown = (e) => {
      if (e.key === 'Enter') onClick(e);
    };

    return (
      <div>
        <i
          style={{
            position: 'absolute',
            minWidth: '28px',
            top: '12px',
            left: '12px',
            ...customInputSx,
          }}
        >
          {isUnselected ? (
            <CalendarIconUnselected />
          ) : icon ? (
            // eslint-disable-next-line react/jsx-no-useless-fragment
            <>{typeof icon === 'string' ? <Iconify icon={icon} /> : icon}</>
          ) : value && value !== '' ? (
            <CalendarIcon />
          ) : (
            <CalendarIconDisabled />
          )}
        </i>
        <input
          ref={ref}
          style={{
            width: '100%',
            paddingLeft: '48px',
            color: theme.newPalette.texts[35],
            ...theme.typography.labelM,
          }}
          type="text"
          value={value && value !== '' ? value : inputPlaceholder}
          onKeyDown={handleOnKeyDown}
          onClick={onClick}
          readOnly
          onBlur={() => handleBlur()}
        />
      </div>
    );
  }
);

CustomInput.displayName = 'CustomInput';

export default function CustomDatePicker({
  label,
  selectedDate,
  onChange,
  minDate,
  maxDate,
  hasError = false,
  errorMsg = '',
  isEmpty = false,
  isUnselected = false,
  isView = false,
  placeholder = dateFormats.default.toUpperCase(),
  icon,
  sx,
  customInputSx,
  dateFormat,
  helperText,
  iconSx,
}: CustomDatePickerProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const handleActionButtonClick = () => {
    setIsOpen(false);
    onChange(undefined);
  };

  const handleCustomInputClick = (e: MouseEvent<HTMLInputElement>) => {
    onChange(new Date(e.currentTarget.value));
  };

  const handleDatePick = (date: Date) => {
    onChange(date);
    setIsOpen(false);
  };

  const useHelperText = helperText || '';

  const renderCustomHeader = ({ monthDate, increaseMonth, decreaseMonth, changeYear }) => {
    const month = monthDate.toLocaleString('default', { month: 'short' });
    const year = monthDate.toLocaleString('default', { year: 'numeric' });

    const handlePrevMonth = () => {
      decreaseMonth();
    };

    const handleNextMonth = () => {
      increaseMonth();
    };

    const handlePrevYear = () => {
      changeYear(monthDate.getFullYear() - 1);
    };

    const handleNextYear = () => {
      changeYear(monthDate.getFullYear() + 1);
    };

    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '15px',
          position: 'relative',
        }}
      >
        <button
          type="button"
          aria-label="Previous Year"
          onClick={handlePrevYear}
          style={{
            border: 'none',
            background: 'transparent',
            position: 'absolute',
            left: '16px',
          }}
        >
          <Iconify icon={'mdi:chevron-double-left'} style={{ width: '20px', height: '20px' }} />
        </button>
        <button
          type="button"
          aria-label="Previous Month"
          onClick={handlePrevMonth}
          style={{
            border: 'none',
            background: 'transparent',
            position: 'absolute',
            left: '38px',
          }}
        >
          <Iconify icon={'mdi:chevron-left'} style={{ width: '20px', height: '20px' }} />
        </button>
        <Typography
          style={{ ...theme.typography.labelMedium, marginLeft: 'auto', marginRight: '4px' }}
        >
          {month}
        </Typography>
        <Typography
          style={{ ...theme.typography.labelMedium, marginRight: 'auto', marginLeft: '4px' }}
        >
          {year}
        </Typography>
        <button
          type="button"
          aria-label="Next Month"
          onClick={handleNextMonth}
          style={{
            border: 'none',
            background: 'transparent',
            position: 'absolute',
            right: '38px',
          }}
        >
          <Iconify icon={'mdi:chevron-right'} style={{ width: '20px', height: '20px' }} />
        </button>
        <button
          type="button"
          aria-label="Next Year"
          onClick={handleNextYear}
          style={{
            border: 'none',
            background: 'transparent',
            position: 'absolute',
            right: '16px',
          }}
        >
          <Iconify icon={'mdi:chevron-double-right'} style={{ width: '20px', height: '20px' }} />
        </button>
      </div>
    );
  };

  return (
    <>
      <Label name={label || ''} isRequired={!!label} />
      <Styles
        className={hasError ? 'Mui-error' : ''}
        hasError={hasError || errorMsg !== ''}
        isEmpty={isEmpty && !selectedDate}
        isUndefined={selectedDate === undefined}
        isUnselected={isUnselected}
        isView={isView || isUnselected}
        isOpen={isOpen}
        theme={theme}
        sx={{ ...sx }}
      >
        <DatePicker
          disabled={isView}
          showPopperArrow={false}
          selected={selectedDate}
          onChange={handleDatePick}
          minDate={minDate}
          maxDate={maxDate}
          formatWeekDay={(nameOfDay: string) => nameOfDay.slice(0, 1)}
          dateFormat={dateFormat ?? dateFormats.default}
          locale="en-GB"
          tabindex={-1}
          onInputClick={() => {
            setIsOpen(true);
          }}
          renderCustomHeader={renderCustomHeader}
          customInput={
            <CustomInput
              value={selectedDate?.toISOString()}
              onClick={handleCustomInputClick}
              inputPlaceholder={isUnselected ? '' : placeholder}
              customInputSx={customInputSx}
              icon={icon}
              isUnselected={isUnselected}
              setIsOpen={setIsOpen}
            />
          }
        >
          <hr
            style={{
              ...dividerStyle,
              color: theme.palette.grey[325],
              backgroundColor: theme.palette.grey[325],
            }}
          />

          <div style={actionButtonContainerStyle}>
            <button style={actionButtonStyle} type="button" onClick={handleActionButtonClick}>
              <div
                style={{
                  color: theme.palette.grey[450],
                  padding: '0px',
                  ...theme.typography.datePickerInput,
                  fontWeight: 600,
                }}
              >
                Clear
              </div>
            </button>
          </div>
        </DatePicker>
        {(helperText || useHelperText !== '') && (
          <Typography
            align="right"
            sx={{
              fontSize: theme.typography.surfaceTextExtraSmall.fontSize,
              color: theme.newPalette.texts[35],
              marginBottom: theme.spacing(1.5),
              marginTop: theme.spacing(0.25),
              marginRight: theme.spacing(1.25),
            }}
          >
            {useHelperText}
          </Typography>
        )}
        {(hasError || errorMsg !== '') && (
          <>
            <Typography
              align="right"
              sx={{
                color: theme.palette.error[300],
                fontSize: theme.typography.surfaceTextExtraSmall.fontSize,
                marginRight: theme.spacing(1.25),
                paddingTop: theme.spacing(0.5),
              }}
            >
              {errorMsg}
            </Typography>
            <Iconify
              icon={'ic:outline-error'}
              sx={{
                position: 'absolute',
                width: '24px',
                height: '24px',
                top: '28px',
                right: '10px',
                color: theme.palette.error[300],
                ...iconSx,
              }}
            />
          </>
        )}
      </Styles>
    </>
  );
}
