// mui
import { Checkbox, useTheme } from '@mui/material';
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';
import { Item } from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';

interface CheckboxItemProps<T> {
  onChange: (item: Item<T>) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  item: Item<T>;
}

const CheckboxItem = <T,>({ onChange, item, onFocus, onBlur }: CheckboxItemProps<T>) => {
  const theme = useTheme();

  const handleOnChange = () => {
    onChange(item);
  };

  return (
    <Checkbox
      sx={{
        color: theme.palette.common.black,
        '&.Mui-checked': {
          color: theme.palette.common.black,
        },
        mr: theme.spacing(0.5),
        '&:hover': {
          backgroundColor: 'transparent',
        },
        '&.Mui-focusVisible': {
          outline: 'none',
          boxShadow: 'none',
          backgroundColor: 'transparent',
        },
        '& .MuiSvgIcon-root': {
          outline: 'none',
          boxShadow: 'none',
        },
      }}
      onFocus={onFocus}
      onBlur={onBlur}
      icon={<CheckboxIconDropDown color={theme.palette.cmp.singleFilterDropdownCheckboxColor} />}
      checkedIcon={<CheckboxCheckedIconDropDown />}
      checked={item.selected}
      onChange={handleOnChange}
      inputProps={{ 'aria-label': 'controlled' }}
    />
  );
};

export default CheckboxItem;
