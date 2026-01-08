import { Box, Stack, Checkbox, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { FilledButton } from 'src/stories/components/Button';

// icons
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';

interface SelectCheckboxProps {
  onSelectChange: () => void;
  onClick: () => void;
  selectedCount: number;
  isSelected?: boolean;
  emptyData?: boolean;
}

const SelectAllCheckbox = ({
  onSelectChange,
  onClick,
  selectedCount,
  isSelected = false,
  emptyData = false,
}: SelectCheckboxProps) => {
  const theme = useTheme();

  return (
    <Stack direction={'row'} alignItems={'center'}>
      <Box>
        <Checkbox
          aria-label="Select All"
          value={'all'}
          onChange={onSelectChange}
          checked={isSelected}
          icon={
            <CheckboxIconDropDown color={theme.palette.cmp.singleFilterDropdownCheckboxColor} />
          }
          checkedIcon={<CheckboxCheckedIconDropDown />}
          disabled={emptyData}
          sx={{
            svg: {
              rect: {
                fill: emptyData ? theme.newPalette.surface[95] : '',
                stroke: emptyData ? theme.newPalette.surface[95] : 'transparent',
              },
            },
          }}
        />
      </Box>
      <Box
        sx={{
          ...theme.newTypography.label.regular.s,
          color: emptyData ? theme.newPalette.texts[60] : theme.newPalette.neutrals[20],
          marginRight: theme.spacing(1.5),
        }}
      >
        {'Select all'}
      </Box>
      <Box>
        <FilledButton
          aria-label="Remove selected"
          size={'small'}
          onClick={() => onClick()}
          disabled={selectedCount === 0}
          sx={{
            ...theme.newTypography.label.regular.s,
            color: theme.newPalette.texts[20],
            backgroundColor: 'transparent',
            paddingLeft: 0,
            paddingRight: theme.spacing(1),
            '&:hover': {
              color: theme.newPalette.texts[20],
              backgroundColor: theme.newPalette.surface[96],
            },
            '&:disabled': {
              color: theme.newPalette.texts[60],
              backgroundColor: 'transparent',
            },
          }}
        >
          <Iconify icon="mdi:delete-outline" sx={{ width: 24, height: 24 }} />
          {selectedCount > 0 ? `Remove (${selectedCount}) selected` : 'Remove selected'}
        </FilledButton>
      </Box>
    </Stack>
  );
};

export default SelectAllCheckbox;
