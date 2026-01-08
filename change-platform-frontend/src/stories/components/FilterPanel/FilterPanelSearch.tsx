// react
import { useRef, useState, ChangeEvent } from 'react';

// mui
import { InputAdornment, OutlinedInput, styled, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

export interface FilterPanelSearchProps {
  disabled?: boolean;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

const StyledIconify = styled(Iconify)(({ theme }) => ({
  color: theme.newPalette.texts[35],
  fontFamily: theme.typography.fontFamily,
  fontSize: theme.spacing(3),
  transformOrigin: 'center',
}));

const FilterPanelSearch = ({
  disabled = false,
  defaultValue = '',
  onChange,
}: FilterPanelSearchProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const theme = useTheme();

  const [inputValue, setInputValue] = useState<string>(defaultValue);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
    if (onChange) {
      onChange(event);
    }
  };

  const handleClear = () => {
    setInputValue('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
    if (onChange) {
      onChange({ target: { value: '' } } as ChangeEvent<HTMLInputElement>);
    }
  };

  return (
    <OutlinedInput
      inputRef={inputRef}
      value={inputValue}
      fullWidth
      inputProps={{ onChange: handleChange }}
      placeholder="Search"
      disabled={disabled}
      sx={{
        backgroundColor: theme.palette.common.white,
        boxShadow: 'none',
        height: '100%',
        border: `${theme.spacing(0.125)} solid var(--Color-Blue-50, ${theme.newPalette.blue[50]})`,
        borderRadius: theme.spacing(1),
        '.MuiOutlinedInput-notchedOutline': { border: 'none' },
        pointerEvents: disabled ? 'none' : 'auto',
        opacity: disabled ? 0.5 : 1,
        padding: theme.spacing(1, 2),
        '& .MuiInputBase-input': {
          padding: 0,
          ...theme.newTypography.label.regular.m,
          fontWeight: theme.newTypography.fontWeightRegular,
          color: theme.newPalette.texts[20],
        },
        input: {
          '&::placeholder': {
            color: theme.newPalette.texts[35],
            fontSize: theme.spacing(1.75),
          },
        },
      }}
      startAdornment={
        <InputAdornment position="start" sx={{ height: theme.spacing(2) }}>
          <StyledIconify icon={'ic:baseline-search'} />
        </InputAdornment>
      }
      endAdornment={
        inputValue ? (
          <InputAdornment
            position="end"
            sx={{ cursor: 'pointer', height: theme.spacing(2) }}
            onClick={handleClear}
          >
            <StyledIconify icon={'ic:baseline-clear'} />
          </InputAdornment>
        ) : (
          <InputAdornment
            position="end"
            sx={{ minWidth: theme.spacing(2.5), visibility: 'hidden', height: theme.spacing(2) }}
          />
        )
      }
    />
  );
};

export default FilterPanelSearch;
