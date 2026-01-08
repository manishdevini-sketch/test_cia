import { Select, MenuItem, useTheme } from '@mui/material';
import { useState, useEffect } from 'react';

// hooks
import useFreezeScroll from 'src/hooks/useFreezeScroll';

interface DropdownSelectorProps {
  year: string | number;
  quarter: string;
  onYearChange: (year: number) => void;
  onQuarterChange: (quarter: string) => void;
  supportedYears: number[];
  disabled: boolean;
}

const selectQuarters = [
  { id: 'AllQuarters', value: 'All Quarters' },
  { id: 'Quarter1', value: 'Quarter 1' },
  { id: 'Quarter2', value: 'Quarter 2' },
  { id: 'Quarter3', value: 'Quarter 3' },
  { id: 'Quarter4', value: 'Quarter 4' },
];

export const DropdownSelector = ({
  year,
  quarter,
  onYearChange,
  onQuarterChange,
  supportedYears,
  disabled,
}: DropdownSelectorProps) => {
  const [openYear, setOpenYear] = useState(false);
  const [openQuarter, setOpenQuarter] = useState(false);
  const theme = useTheme();
  const { freezeScroll } = useFreezeScroll();

  // Filter year
  const handleCloseYear = () => {
    setOpenYear(false);
    freezeScroll();
  };

  // Quarter
  const handleCloseQuarter = () => {
    setOpenQuarter(false);
    freezeScroll();
  };

  useEffect(() => {
    const handleScroll = () => {
      // Autoclose if it scrolls beyond the table Y position
      if (window.scrollY > 1900 && openYear) {
        handleCloseYear();
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [openYear]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const isScrollingUp = currentScrollY < lastScrollY;

      if ((currentScrollY > 200 && openQuarter) || isScrollingUp) {
        handleCloseQuarter();
      }
      if ((currentScrollY > 200 && openYear) || isScrollingUp) {
        handleCloseYear();
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [openQuarter, openYear]);
  return (
    <div style={{ display: 'flex', gap: '16px' }}>
      {/* Year Selector */}
      <Select
        id="select-years"
        value={year}
        onChange={(e) => onYearChange(Number(e.target.value))}
        open={openYear}
        onOpen={() => setOpenYear(true)}
        onClose={handleCloseYear}
        MenuProps={{
          disablePortal: true, // Render dropdown within the Select component's DOM context
          disableScrollLock: true, // Allow scroll when dropdown is open
          PaperProps: {
            style: {
              maxHeight: 48 * 4.5,
            },
            sx: {
              marginY: theme.spacing(0.5),
              borderRadius: theme.spacing(1),
              maxHeight: theme.spacing(33),
            },
          },
        }}
        sx={{
          position: 'relative',
          width: '210px',
          height: '64px',
          backgroundColor: theme.newPalette.surface[90],
          '& .MuiInputBase-input': {
            '&:focus-visible': {
              outline: `2px solid ${theme.newPalette.blue[50]}`,
            },
          },
          '&:hover .MuiOutlinedInput-notchedOutline, .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline':
            {
              border: 'transparent 0 solid',
            },
        }}
      >
        {supportedYears.map((item) => (
          <MenuItem key={item} value={item}>
            {item}
          </MenuItem>
        ))}
      </Select>

      {/* Quarter Selector */}
      <Select
        id="select quarters"
        disabled={disabled}
        value={quarter}
        onChange={(e) => onQuarterChange(e.target.value)}
        open={openQuarter}
        onOpen={() => setOpenQuarter(true)}
        onClose={handleCloseQuarter}
        MenuProps={{
          disablePortal: true, // Render dropdown within the Select component's DOM context
          disableScrollLock: true, // Allow scroll when dropdown is open
          PaperProps: {
            style: {
              maxHeight: 48 * 4.5,
            },
            sx: {
              marginY: theme.spacing(0.5),
              borderRadius: theme.spacing(1),
              maxHeight: theme.spacing(33),
            },
          },
        }}
        displayEmpty
        sx={{
          position: 'relative',
          width: '210px',
          height: '64px',
          backgroundColor: theme.newPalette.surface[90],
          '& .MuiInputBase-input': {
            '&:focus-visible': {
              outline: `2px solid ${theme.newPalette.blue[50]}`,
            },
          },
          '&:hover .MuiOutlinedInput-notchedOutline, .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline':
            {
              border: 'transparent 0 solid',
            },
        }}
      >
        {selectQuarters.map((item) => (
          <MenuItem key={item.id} value={item.value}>
            {item.value}
          </MenuItem>
        ))}
      </Select>
    </div>
  );
};
