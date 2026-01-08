'use client';

// react
import { ChangeEvent, useState } from 'react';

// lodash
import startCase from 'lodash/startCase';

// mui
import {
  TextField,
  FormControl,
  SxProps,
  TextFieldProps,
  Typography,
  styled,
  useTheme,
  Box,
} from '@mui/material';

// constant
import { Field } from 'src/constants/projects';

// components
import { Label } from '@/stories/components/Text';
import { Iconify } from 'src/stories/components/Iconify';

// utils
import { pxToRem } from 'src/utils/getFontValue';

type CustomTextFieldProps = TextFieldProps & {
  isFocused?: boolean;
  hasChanges?: boolean;
  width?: number | string;
};

const StyledTextField = styled(TextField, {
  shouldForwardProp: (prop) => prop !== 'isFocused' && prop !== 'hasChanges',
})<CustomTextFieldProps>(({ theme, error, isFocused, hasChanges, multiline, width }) => ({
  textDecoration: 'none',
  display: 'flex',
  width: width || '100%',
  '& .MuiInputBase-input': {
    color: error
      ? theme.newPalette.alert[40]
      : hasChanges
        ? theme.newPalette.texts[20]
        : theme.newPalette.texts[35],
    padding: pxToRem(12),
    position: 'relative',
    display: multiline ? 'block' : 'flex',
    alignItems: multiline ? 'flex-start' : 'center',
    lineHeight: multiline ? '1.5' : 'normal',
    height: multiline ? 'auto' : '100%',
    overflow: multiline ? 'auto' : 'hidden',
    textOverflow: 'ellipsis',
    boxSizing: 'border-box',
    maxHeight: multiline ? '100%' : 'auto',
    minHeight: multiline ? 'auto' : '100%',
    '&::placeholder': {
      color: theme.newPalette.texts[35],
    },
    '&:-webkit-autofill': {
      WebkitBoxShadow: `0 0 0 1000px white inset`,
    },
  },
  '& .MuiOutlinedInput-root': {
    borderRadius: theme.spacing(0.5),
    alignItems: multiline ? 'flex-start' : 'center',
    '& fieldset': {
      border: `1px solid ${theme.newPalette.neutrals[70]}`,
      borderWidth: isFocused && !hasChanges ? '2px' : '1px',
      paddingTop: pxToRem(12),
    },
    '&:hover fieldset': {
      borderColor: theme.newPalette.stroke[60],
    },
    '&:placeholder-shown:focus-visible': {
      border: `2px solid ${theme.newPalette.blue[50]}`,
    },
    '&.Mui-focused fieldset': {
      border:
        isFocused && !hasChanges
          ? `2px solid ${theme.newPalette.blue[50]}`
          : `1px solid ${theme.newPalette.blue[50]}`,
    },
    '&.Mui-error fieldset': {
      border: error
        ? !isFocused && !hasChanges
          ? `1px solid ${theme.newPalette.alert[50]} !important`
          : `2px solid ${theme.newPalette.alert[50]} !important`
        : `1px solid ${theme.newPalette.common.white} !important`,
      color: theme.newPalette.alert[40],
    },
    '&.Mui-disabled fieldset': {
      border: `1px solid ${theme.newPalette.neutrals[70]}`,
    },
  },
}));

export type TInputField = {
  name: string;
  label: string;
  keyName?: string;
  rowId?: string;
  subRowId?: string;
  subKeyName?: string;
  placeholder?: string;
  isRequired: boolean;
  value?: string | null | undefined;
  characterLimit?: number;
  isEditMode?: boolean;
  sx?: SxProps;
  type?: Field;
  isLargeLabel?: boolean;
  hasError?: boolean;
  isDisabled?: boolean;
  errorMessage?: string;
  errorIconSx?: SxProps;
  width?: number | string;
  height?: number | string;
  onChange: (
    e: ChangeEvent<HTMLInputElement>,
    keyName?: string,
    rowId?: string,
    subRowId?: string,
    subKeyName?: string
  ) => void;
  fontSize?: number;
  charLimitSx?: SxProps;
} & TextFieldProps;

const InputField = ({
  name,
  label,
  keyName,
  rowId,
  subRowId,
  subKeyName,
  placeholder,
  isRequired,
  value,
  characterLimit,
  isEditMode,
  // sx,
  type,
  onChange,
  isLargeLabel,
  hasError,
  isDisabled,
  errorMessage,
  width,
  height,
  fontSize,
  charLimitSx,
  errorIconSx,
  ...rest
}: TInputField) => {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  let fieldTheme;

  const handleChange = (e, _keyName, _rowId, _subRowId, _subKeyName) => {
    setHasChanges(true);
    onChange(e, _keyName, _rowId, _subRowId, _subKeyName);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setHasChanges(false);
  };

  switch (type) {
    case Field.TextArea:
      fieldTheme = theme.form.input.textarea;
      break;
    case Field.FreeTextField:
      fieldTheme = theme.form.input.freeTextField;
      break;
    case Field.CustomTextArea:
      fieldTheme = theme.form.input.customTextArea;
      break;
    default:
      fieldTheme = theme.form.input.default;
  }

  fieldTheme = {
    width: width || fieldTheme.width,
    height: height || fieldTheme.height,
    fontSize: fontSize ? `${fontSize}px` : theme.spacing(1.75),
  };

  return (
    <FormControl variant="outlined">
      {isLargeLabel ? (
        <Typography
          mb={1}
          ml={2}
          variant="subtitle1"
          sx={{
            color:
              hasError && !isEditMode && label
                ? theme.newPalette.error[50]
                : theme.newPalette.texts[35],
            marginLeft: theme.spacing(0),
          }}
        >
          {startCase(label)}
          {isRequired ? '*' : ''}
        </Typography>
      ) : (
        <Label
          name={label}
          isRequired={isRequired}
          sx={{ padding: '0 0 4px 12px', color: theme.newPalette.texts[35] }}
        />
      )}
      {isEditMode ? (
        <Box sx={{ position: 'relative', mb: theme.spacing(1) }}>
          <StyledTextField
            name={name}
            id={name}
            aria-describedby={name}
            placeholder={placeholder}
            defaultValue={value}
            error={hasError}
            disabled={isDisabled}
            helperText={hasError && errorMessage ? errorMessage : ''}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              handleChange(e, keyName, rowId, subRowId, subKeyName);
            }}
            onInput={(e: ChangeEvent<HTMLInputElement>) => {
              handleChange(e, keyName, rowId, subRowId, subKeyName);
            }}
            isFocused={isFocused}
            hasChanges={hasChanges}
            width={width || fieldTheme.width}
            inputProps={{
              maxLength: characterLimit,
              style: {
                fontSize: fieldTheme.fontSize,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                resize: 'none',
              },
            }}
            maxRows={3}
            sx={{
              '& .MuiInputBase-input::placeholder': {
                color: isFocused
                  ? theme.newPalette.neutrals[20]
                  : isDisabled
                    ? theme.newPalette.neutrals[60]
                    : theme.newPalette.texts[35],
              },
              '& .MuiInputBase-root': {
                ...fieldTheme,
                marginBottom: fontSize && theme.spacing(0),
                background:
                  hasError && !isDisabled
                    ? theme.newPalette.common.white
                    : isDisabled
                      ? theme.newPalette.surface[96]
                      : theme.newPalette.blue[96],
                height: height || theme.spacing(6),
                '&.Mui-focused, &.Mui-focused textarea': {
                  background: theme.newPalette.common.white, // Background when focused
                },
                '& input': {
                  '&:not(:placeholder-shown)': {
                    background: theme.newPalette.common.white, // Background when edited
                  },
                },
                '&:has(textarea)': {
                  padding: 0,
                },
                '& textarea': {
                  background: theme.newPalette.blue[96],
                  paddingTop: '10px !important',
                  '&:not(:placeholder-shown)': {
                    background: theme.newPalette.common.white, // Background when textarea is edited
                  },
                },
                '& fieldset': {
                  borderColor: isFocused
                    ? theme.newPalette.blue[50] // Thick blue border color when focused
                    : value === '' || value === undefined
                      ? theme.newPalette.blue[90]
                      : theme.newPalette.neutrals[60],
                  borderWidth: isFocused && !hasChanges ? '2px' : '1px',
                },
                '&:hover fieldset': {
                  borderColor: isFocused
                    ? theme.newPalette.blue[50] // Keep Thick blue border color when focused
                    : value === '' || value === undefined
                      ? theme.newPalette.blue[90]
                      : theme.newPalette.neutrals[60],
                  borderWidth: isFocused && !hasChanges ? '2px' : '1px',
                },
              },
              '& .MuiFormHelperText-root': {
                '& .MuiError': {
                  color: theme.newPalette.alert[40],
                },
                textAlign: 'right',
                color: theme.newPalette.alert[40],
                marginBottom: theme.spacing(1.5),
                marginLeft: 0,
                marginTop: theme.spacing(2),
                ...theme.newTypography.caption.regular,
              },
            }}
            {...rest}
          />
          {hasError ? (
            <Iconify
              icon={'ic:outline-error'}
              sx={{
                position: 'absolute',
                width: '24px',
                height: '24px',
                top: theme.spacing(3.5),
                right: theme.spacing(1.25),
                color: theme.newPalette.alert[50],
                ...errorIconSx,
              }}
            />
          ) : null}
          {characterLimit && (
            <Typography
              sx={{
                ...theme.newTypography.caption.regular,
                color: theme.newPalette.texts[35],
                textAlign: 'right',
                marginRight: theme.spacing(1.25),
                marginTop: hasError ? theme.spacing(-4.5) : theme.spacing(0.5),
                position: 'absolute',
                top:
                  hasError && type !== Field.TextArea
                    ? pxToRem(87)
                    : hasError && type === Field.TextArea
                      ? pxToRem(185)
                      : 'unset',
                right: 0,
                ...charLimitSx,
              }}
            >
              {value?.length && value?.length >= characterLimit
                ? `You have reached the character limit ${value?.length}/${characterLimit}`
                : `Character limit ${value?.length ?? 0}/${characterLimit}`}
            </Typography>
          )}
        </Box>
      ) : (
        <Typography
          variant="editableSectionDescription"
          ml={2}
          mt={1}
          sx={{
            ...(value?.length === 0
              ? {
                  color: theme.newPalette.neutrals[60],
                  fontWeight: theme.newTypography.fontWeightBold,
                }
              : {
                  color: theme.newPalette.neutrals[20],
                  marginLeft: theme.spacing(1.5),
                }),
          }}
        >
          {`${value}`}
          {value?.length === 0 && '—'}
        </Typography>
      )}
    </FormControl>
  );
};

export default InputField;
