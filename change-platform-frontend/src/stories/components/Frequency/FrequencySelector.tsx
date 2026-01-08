'use client';

// mui
import {
  styled,
  Box,
  PaperProps,
  Paper,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  useTheme,
} from '@mui/material';

// icons
import SquareRoundedIcon from '@mui/icons-material/SquareRounded';
import SquareOutlinedIcon from '@mui/icons-material/SquareOutlined';

export type FrequencyOptions = {
  id: string;
  options: {
    id: string;
    label?: string;
    value: string | number;
    checked?: boolean;
  }[];
}[];

const StyledPaper = styled((props: PaperProps) => <Paper {...props} />)(({ theme }) => ({
  textAlign: 'right',
  borderRadius: '16px',
  padding: '12px',
  minWidth: 335,
  color: theme.palette.grey[850],
  background: theme.palette.grey[350],
  boxShadow: '0px 4px 24px 8px rgba(0, 0, 0, 0.12)',
  '.MuiList-root': {
    paddingTop: 0,
    paddingBottom: 0,
  },
  '& .MuiMenu-list': {
    padding: '4px 0',
  },
  '& .MuiMenuItem-root': {
    '& .MuiSvgIcon-root': {
      fontSize: 14,
      background: 'yellow',
    },
    '&:hover': {
      color: theme.palette.grey[1000],
      backgroundColor: 'transparent',
    },
  },
  '& .MuiFormGroup-root': {
    padding: '2px',
    display: 'flex',
    flexDirection: 'row',

    '.MuiCheckbox-root': {
      position: 'absolute',
      width: '28px',
      height: '28px',
    },

    '.MuiCheckbox-root:hover': {
      backgroundColor: 'transparent',
    },

    '.MuiCheckbox-root svg': {
      fill: 'transparent',
    },

    '.MuiCheckbox-root.Mui-checked svg': {
      fill: theme.palette.grey[325],
    },

    label: {
      display: 'flex',
      position: 'relative',
      justifyContent: 'center',
      width: '28px',
      height: '28px',
      textAlign: 'center',
      lineHeight: '50px',
      cursor: 'pointer',
      marginRight: '-7.5px',
      marginLeft: '7.5px',
    },

    input: {
      width: 'fit-content',
      height: 'fit-content',
    },

    '.MuiTypography-root': {
      zIndex: 1,
    },

    'MuiFormControlLabel-label': {
      position: 'absolute',
    },
  },
}));
export interface FrequencySelectorProps {
  selectedOptions: SelectedOptions;
  setSelectedOptions: (value: SelectedOptions) => void;
  frequencyTitle?: string;
  frequencyOptions: FrequencyOptions;
  handleFieldChange: (field: string, value: string | string[] | undefined) => void;
}
export interface SelectedOptions {
  selectedDropdown1: string;
  selectedDropdown2: string;
  selectedCheckboxes: string[];
}

function FrequencySelector({
  frequencyTitle,
  frequencyOptions,
  handleFieldChange,
  selectedOptions,
  setSelectedOptions,
}: FrequencySelectorProps) {
  const theme = useTheme();

  const setFields = (value) => {
    handleFieldChange('frequency', value);
  };

  const handleSelectsChange = (select) => {
    const getDropdown =
      select.target.name === 'selectedDropdown1'
        ? { ...selectedOptions, selectedDropdown1: select.target.value }
        : { ...selectedOptions, selectedDropdown2: select.target.value };
    setSelectedOptions(getDropdown);
    setFields(getDropdown);
  };

  const handleCheckboxChange = (item) => {
    const selectedCheckboxes =
      item && selectedOptions.selectedCheckboxes.includes(item)
        ? selectedOptions.selectedCheckboxes.filter((value) => value !== item)
        : [...selectedOptions.selectedCheckboxes, item];
    setSelectedOptions({ ...selectedOptions, selectedCheckboxes });
    setFields({ ...selectedOptions, selectedCheckboxes });
  };

  return (
    <StyledPaper id="long-menu" sx={{ marginTop: 0, width: '340px' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
        {frequencyOptions.map((option, index) => (
          <>
            {index === 0 && (
              <>
                <Box sx={{ flexGrow: 1, alignSelf: 'center', textAlign: 'left' }}>
                  {frequencyTitle}
                </Box>
                <Select
                  aria-label={option.id}
                  sx={{
                    flexGrow: 1,
                    marginRight: '21px',
                    backgroundColor: (theme) => theme.palette.grey[325],
                    height: '40px',
                    '&:hover .MuiOutlinedInput-notchedOutline, .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline':
                      { border: 'transparent 0 solid' },
                  }}
                  labelId={option.id}
                  name="selectedDropdown1"
                  id={option.id}
                  label={option.id}
                  value={selectedOptions.selectedDropdown1}
                  onChange={(e) => handleSelectsChange(e)}
                >
                  {option.options.map((item) => (
                    <MenuItem
                      key={item.id}
                      value={item.value}
                      sx={{ flexWrap: 'wrap' }}
                      aria-label={item.label}
                    >
                      {item.value}
                    </MenuItem>
                  ))}
                </Select>
              </>
            )}
            {index === 1 && (
              <Select
                aria-label={option.id}
                sx={{
                  flexGrow: 1,
                  backgroundColor: (theme) => theme.palette.grey[325],
                  height: '40px',
                  '&:hover .MuiOutlinedInput-notchedOutline, .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline':
                    { border: 'transparent 0 solid' },
                }}
                labelId={option.id}
                name="selectedDropdown2"
                id={option.id}
                label={option.id}
                value={selectedOptions.selectedDropdown2}
                onChange={(e) => handleSelectsChange(e)}
              >
                {option.options.map((item) => (
                  <MenuItem
                    key={item.id}
                    value={item.value}
                    sx={{ flexWrap: 'wrap' }}
                    aria-label={item.label}
                  >
                    {item.value}
                  </MenuItem>
                ))}
              </Select>
            )}
            {index === 2 && (
              <Box
                sx={{
                  display: 'flex',
                  flexGrow: 2,
                  justifyContent: 'flex-end',
                  marginTop: theme.spacing(2),
                }}
              >
                <FormGroup>
                  {option.options.map((item) => (
                    <FormControlLabel
                      aria-label={item.label}
                      label={item.label}
                      control={
                        <Checkbox
                          disableRipple
                          icon={<SquareOutlinedIcon fontSize="large" />}
                          checkedIcon={<SquareRoundedIcon fontSize="large" />}
                          checked={selectedOptions.selectedCheckboxes.includes(
                            item.value as string
                          )}
                          onChange={(e) => handleCheckboxChange(item.value)}
                        />
                      }
                      {...(item as Record<string, unknown>)}
                    />
                  ))}
                </FormGroup>
              </Box>
            )}
          </>
        ))}
      </Box>
    </StyledPaper>
  );
}

export default FrequencySelector;
