'use client';

// react
import { ChangeEvent, useState } from 'react';

// mui
import { TextField, FormControl, SxProps, TextFieldProps, useTheme, styled } from '@mui/material';

// constants
import { Field } from 'src/constants/projects';

// components
import { Label } from '@/stories/components/Text';

const StyledTextField = styled(TextField)(({ theme, error }) => ({
  textDecoration: 'none',
  input: {
    '&::placeholder': {
      fontSize: '14px',
      color: theme.palette.cmp.bodyRegular,
    },
  },
  '& .MuiInputBase-input': {
    letterSpacing: '0px',
    textAlign: 'left',
  },
  '& .MuiInputBase-root': {
    height: '52px',
  },
  '& .MuiOutlinedInput-root': {
    borderRadius: '4px',
    '&:hover fieldset': {
      borderColor: theme.palette.grey[875],
    },
    '&.Mui-focused fieldset': {
      border: `1px solid ${theme.palette.action.focus}`,
    },
    '&.Mui-error fieldset': {
      borderColor: error ? theme.palette.error[300] : theme.palette.common.white,
    },
  },
}));

export type TInputField = {
  name: string;
  label: string;
  isRequired: boolean;
  isEditMode?: boolean;
  hasError?: boolean;
  sx?: SxProps;
  type?: Field;
} & TextFieldProps;

const InputNumberField = ({
  name,
  label,
  isRequired,
  isEditMode,
  hasError,
  sx,
  type,
  ...rest
}: TInputField) => {
  const theme = useTheme();

  const [engagement, setEngagement] = useState('');

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const parsedValue = Number(value);

    if (parsedValue > 100) {
      setEngagement('100');
    } else if (parsedValue < 0) {
      setEngagement('');
    } else {
      setEngagement(value);
    }
  };

  return (
    <FormControl variant="outlined" sx={{ width: '340px', ...sx }}>
      <Label name={label} isRequired={isRequired} />
      <StyledTextField
        error={hasError}
        helperText={hasError ? 'Incorrect entry.' : null}
        name={name}
        id={name}
        aria-describedby={name}
        placeholder={isEditMode ? 'Enter engagement level in %' : '—'}
        value={engagement}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e)}
        sx={{
          '.MuiInputBase-root': {
            background:
              isEditMode && engagement === ''
                ? theme.palette.grey[1150]
                : theme.palette.common.white,
            '& fieldset': {
              borderColor:
                isEditMode && engagement !== ''
                  ? theme.palette.grey[875]
                  : theme.palette.common.white,
            },
          },
        }}
        InputProps={{
          style: {
            pointerEvents: isEditMode ? 'auto' : 'none',
          },
        }}
        FormHelperTextProps={{
          style: {
            justifyContent: 'flex-end',
            display: 'flex',
            marginTop: 0,
          },
        }}
        {...rest}
      />
    </FormControl>
  );
};

export default InputNumberField;
