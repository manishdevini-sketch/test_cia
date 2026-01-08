// react
import { useEffect, useRef, useState } from 'react';

// mui
import { IconButton, InputAdornment, Stack, TextField, useTheme } from '@mui/material';

// icons
import SearchIcon from '@mui/icons-material/Search';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

// static data
import { orgFilterSelector } from 'src/_cmp_static';

// constants
import { OrgFilterTabs } from 'src/constants/organizationFilters';

interface SearchFieldProps {
  onChange: (value: string) => void;
  title: string;
}

const SearchField = ({ onChange, title }: SearchFieldProps) => {
  const theme = useTheme();
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOnChange = (e) => {
    setValue(e.target.value);
  };

  const resetValue = (e) => {
    setValue('');
    inputRef.current?.focus();
  };

  useEffect(() => {
    onChange(value);
  }, [value]);

  let ariaLabel = '';
  switch (title) {
    case OrgFilterTabs.Stakeholder:
      ariaLabel = orgFilterSelector.stakeholdersSearch;
      break;
    case OrgFilterTabs.Location:
      ariaLabel = orgFilterSelector.locationSearch;
      break;
    case OrgFilterTabs.BusinessProcess:
      ariaLabel = orgFilterSelector.businessSearch;
      break;
    default:
      ariaLabel = '';
  }

  return (
    <Stack direction="row" sx={{ position: 'relative', alignItems: 'center' }}>
      <TextField
        key={title}
        autoComplete="off"
        value={value}
        variant="outlined"
        placeholder="Search"
        onChange={handleOnChange}
        sx={{
          '& .MuiOutlinedInput-root': {
            height: 'auto',
            ...theme.newTypography.label.regular.m,
            backgroundColor: theme.palette.common.white,
            borderRadius: theme.shape.borderRadius / 8,
            '& fieldset.MuiOutlinedInput-notchedOutline': {
              border: `1px solid ${theme.palette.cmp.singleFilterDropdownCheckboxColor}`,
            },
            '& input::placeholder': {
              color: theme.palette.grey[1500],
            },
            ':hover, :has(input:active)': {
              '& input::placeholder': {
                color: theme.palette.cmp.metricsTextGrey,
              },

              '& svg': {
                color: theme.palette.cmp.tooltipTitleColor,
              },
            },
            ':has(input:focus)': {
              '& fieldset.MuiOutlinedInput-notchedOutline': {
                border: `1px solid ${theme.palette.cmp.searchFieldFocusedColor}`,
              },
              boxShadow: `0 0 0 ${theme.spacing(0.375)} ${theme.newPalette.blue[90]}`,
            },
          },
          width: '100%',
        }}
        InputProps={{
          inputRef,
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon
                sx={{
                  color: theme.palette.grey[1500],
                }}
              />
            </InputAdornment>
          ),
          'aria-label': ariaLabel,
        }}
      />
      {value !== '' && (
        <IconButton
          id="reset-search-value"
          aria-label="reset the search value"
          onClick={resetValue}
          sx={{
            ':focus-visible': theme.accessibility.focusVisible(),
            position: 'absolute',
            right: 0,
            '& svg': {
              fontSize: 'large',
            },
          }}
        >
          <CloseRoundedIcon sx={{ color: theme.palette.common.black }} />
        </IconButton>
      )}
    </Stack>
  );
};

export default SearchField;
