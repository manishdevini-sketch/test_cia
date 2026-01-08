// mui
import {
  FormControlLabel,
  FormGroup,
  List,
  Stack,
  useTheme,
  ListItem,
  Checkbox,
  Box,
  SxProps,
} from '@mui/material';

// components
import { FilledButton, OutlinedButton } from '@/stories/components/Button';
import FilterPanelSearch from '@/stories/components/FilterPanel/FilterPanelSearch';
import ScrollableBox from '@/stories/components/SingleFilterDropdown/ScrollableBox';
import { Tooltip } from '@/stories/components/Tooltip';

// icons
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';

export interface FilterPanelElementProps {
  list: string[];
  originalListCount: number;
  isLoading: boolean;
  onSearch: (e) => void;
  onApply: () => void;
  onClear: () => void;
  selected?: string[];
  onSelectChange: (e) => void;
  sxProps?: SxProps;
  columnName?: string;
}

const MAX_CHARACTER_LIMIT = 79;

const FilterPanelElement = ({
  onSearch,
  list,
  isLoading,
  originalListCount,
  onApply,
  onClear,
  selected,
  onSelectChange,
  sxProps,
  columnName,
  ...props
}: FilterPanelElementProps) => {
  const theme = useTheme();

  const getFormattedLabel = (str) => {
    let formattedLabel;
    if (columnName === 'owner' || columnName === 'approver') {
      formattedLabel = str.includes('|') ? str.replace(/\|/g, ', ') : str;
    } else {
      formattedLabel = str;
    }
    return formattedLabel;
  };

  return (
    <Stack
      spacing={2}
      rowGap={2}
      sx={{
        background: theme.newPalette.surface[96],
        padding: theme.spacing(2),
        width: '430px',
        borderRadius: theme.spacing(1),
        boxShadow: '0px 8px 12px 0px rgba(0, 0, 0, 0.08)',
        zIndex: '1',
        '& > :not(style) ~ :not(style)': {
          margin: 0,
        },
        ...sxProps,
      }}
      {...props}
    >
      {/* Filter Panel Search field */}
      <FilterPanelSearch onChange={onSearch} />

      {/* Filter Panel Scrollable body */}
      <Box
        sx={{
          padding: theme.spacing(2, 1),
          width: '398px',
          borderRadius: theme.spacing(1),
          backgroundColor: theme.newPalette.common.white,
        }}
      >
        <ScrollableBox
          sx={{
            ...(list.length === 0 && {
              color: theme.palette.grey[1500],
              padding: theme.spacing(2.5, 3.4375),
              '& .MuiBox-root': {
                overflowY: 'hidden',
              },
            }),
            height: '303px',
            overflowY: list.length > 0 ? 'auto' : 'hidden',
            transition: 'overflow 0.3s ease',
            ...theme.typography.checkboxLabel,
          }}
          scrollSx={{
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-thumb': {
              background: theme.palette.grey[375],
              borderRadius: theme.spacing(1.25),
              border: `${theme.spacing(0.9)} solid ${theme.palette.grey[375]}`,
              backgroundClip: 'content-box',
            },
            '&::-webkit-scrollbar-track': {
              margin: theme.spacing(1),
            },
          }}
        >
          {isLoading ? null : originalListCount && list.length === 0 ? (
            <Box>
              <p>No results match your keywords. </p>
              <p>Please try again with different ones.</p>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              <FormGroup>
                <Stack gap={0.5}>
                  {list.map((item) => {
                    // console.log('To show', item)
                    const formControlLabel = (
                      <FormControlLabel
                        sx={{
                          ...theme.newTypography.body.regular.s,
                          fontWeight: theme.typography.fontWeightRegular,
                          color:
                            selected && selected.includes(item)
                              ? theme.newPalette.texts[20]
                              : theme.newPalette.texts[35],
                          m: 0,
                          '.MuiFormControlLabel-label': {
                            display: '-webkit-box',
                            WebkitBoxOrient: 'vertical',
                            WebkitLineClamp: 2,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          },
                        }}
                        control={
                          <Checkbox
                            value={item}
                            onChange={onSelectChange}
                            checked={selected && selected.includes(item)}
                            icon={
                              <CheckboxIconDropDown
                                color={theme.palette.cmp.singleFilterDropdownCheckboxColor}
                              />
                            }
                            checkedIcon={<CheckboxCheckedIconDropDown />}
                            sx={{
                              padding: theme.spacing(1),
                              color: theme.palette.common.black,
                              '&.Mui-checked': {
                                color: theme.palette.common.black,
                                svg: {
                                  border: `${theme.spacing(0.125)} solid ${theme.palette.chart.blue[10]}`,
                                  background: theme.palette.chart.blue[4],
                                },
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
                          />
                        }
                        label={getFormattedLabel(item)}
                      />
                    );

                    return (
                      <ListItem
                        key={item}
                        sx={{
                          p: theme.spacing(0.5, 1.5),
                          ':hover, &.Mui-focusVisible, :focus': {
                            outline: 'none',
                            backgroundColor: theme.newPalette.surface[92],
                          },
                          borderRadius: theme.shape.borderRadius / 16,
                        }}
                      >
                        <div>
                          {item.length > MAX_CHARACTER_LIMIT ? (
                            <Tooltip title={item} filteredPlacement="top-start" arrow size="small">
                              {formControlLabel}
                            </Tooltip>
                          ) : (
                            formControlLabel
                          )}
                        </div>
                      </ListItem>
                    );
                  })}
                </Stack>
              </FormGroup>
            </List>
          )}
        </ScrollableBox>
      </Box>

      {/* Filter Panel Footer */}
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <OutlinedButton
          size={'small'}
          icon={'ic:baseline-refresh'}
          onClick={onClear}
          aria-label={'clear selections'}
          sx={{
            ...theme.newTypography.label.medium.m,
            color: theme.newPalette.texts[20],
            border: 'none',
            textTransform: 'none',
          }}
        >
          Clear all selections
        </OutlinedButton>

        <FilledButton
          size={'small'}
          sx={{
            width: '127px',
            textTransform: 'none',
            backgroundColor: theme.newPalette.neutrals[20],
          }}
          onClick={onApply}
          aria-label={'apply selections'}
        >
          Show results
        </FilledButton>
      </Stack>
    </Stack>
  );
};

export default FilterPanelElement;
