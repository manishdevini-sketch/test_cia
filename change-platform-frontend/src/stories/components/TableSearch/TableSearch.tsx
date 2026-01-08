'use client';

// react
import React, { useState, useRef, MutableRefObject, ChangeEvent } from 'react';

// mui
import {
  Box,
  InputAdornment,
  OutlinedInput,
  SvgIcon,
  SxProps,
  styled,
  useTheme,
} from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

interface SearchProps {
  queryRef?: MutableRefObject<HTMLInputElement | null>;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  focused?: boolean;
  defaultValue?: string;
  sx?: SxProps;
  inputSx?: SxProps;
}

const StyledIconify = styled(Iconify)(({ theme }) => ({
  color: theme.newPalette.neutrals[20],
  fontFamily: theme.typography.fontFamily,
  fontSize: theme.spacing(3),
  transformOrigin: 'center',
}));

export function TableSearch({
  queryRef,
  onChange,
  disabled = false,
  focused = false,
  defaultValue = '',
  sx,
  inputSx,
}: SearchProps) {
  const [isFocus, setFocus] = useState<boolean>(focused);
  const [inputValue, setInputValue] = useState<string>(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const theme = useTheme();

  const handleClear = () => {
    setInputValue('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
    if (onChange) {
      onChange({ target: { value: '' } } as ChangeEvent<HTMLInputElement>);
    }
  };

  let timeoutId;
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      if (onChange) {
        onChange(event);
      }
    }, 1500);
  };

  return (
    <Box
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
      }}
      sx={{
        flexGrow: 1,
        ...sx,
      }}
    >
      <Box
        onClick={() => {
          setFocus(true);
          inputRef.current!.focus();
        }}
        sx={{
          borderRadius: theme.spacing(5),
          background: theme.newPalette.surface[96],
          ...inputSx,
        }}
      >
        <OutlinedInput
          inputRef={inputRef}
          onBlur={() => setFocus(false)}
          value={inputValue}
          fullWidth
          inputProps={{ ref: queryRef, onChange: handleChange }}
          placeholder="Search"
          disabled={disabled}
          sx={{
            boxShadow: 'none',
            height: '100%',
            borderRadius: theme.spacing(5),
            '.MuiOutlinedInput-notchedOutline': { border: 'none' },
            pointerEvents: disabled ? 'none' : 'auto',
            opacity: disabled ? 0.5 : 1,
            padding: theme.spacing(0, 1.5),
            ...(inputValue && {
              boxShadow: `0 0 0 ${theme.spacing(0.375)} ${theme.palette.cmp.lightBlue[200]}`,
              border: '#0080FF 1px solid',
            }),
            '& .MuiInputBase-input': {
              padding: theme.spacing(1.5, 0),
              fontSize: theme.spacing(1.75),
              color: disabled ? theme.palette.grey[2050] : theme.newPalette.texts[20],
            },
            input: {
              '&::placeholder': {
                color: theme.newPalette.neutrals[20],
                fontSize: theme.spacing(1.75),
              },
            },
          }}
          startAdornment={
            <InputAdornment position="start">
              <SvgIcon>{<StyledIconify icon={'ic:baseline-search'} />}</SvgIcon>
            </InputAdornment>
          }
          endAdornment={
            inputValue ? (
              <InputAdornment position="end">
                <Box
                  sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  onClick={handleClear}
                >
                  <SvgIcon>
                    <StyledIconify icon={'material-symbols:close-rounded'} />
                  </SvgIcon>
                </Box>
              </InputAdornment>
            ) : (
              <InputAdornment
                position="end"
                sx={{ minWidth: theme.spacing(2.5), visibility: 'hidden' }}
              />
            )
          }
        />
      </Box>
    </Box>
  );
}
