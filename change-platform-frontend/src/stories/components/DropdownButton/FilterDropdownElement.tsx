'use client';

// react
import { useEffect, useRef, useState } from 'react';

// mui
import {
  Box,
  Checkbox,
  Divider,
  Grid,
  IconButton,
  RadioGroup,
  Stack,
  SxProps,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
} from '@mui/material';

// icons
import {
  CheckboxCheckedIconDropDown,
  CheckboxCheckedIconDropDownDisabled,
} from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDisabled, CheckboxIconDropDown } from 'src/icons/checkboxIcon';
import { KeyboardArrowRight, KeyboardArrowLeft } from '@mui/icons-material';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import { StyledRadio } from 'src/stories/components/CustomMenu/CustomMenuItem';
import { Tooltip } from 'src/stories/components/Tooltip';

interface FilterListProps<FiltersProps> {
  sx?: SxProps;
  isRadio?: boolean;
  filterOptions?: FilterOptionProps[];
  tableRef?: HTMLDivElement | null;
  buttonRef?: HTMLDivElement | null;
  setFilters: (filter: FiltersProps) => void;
  isDisabled?: boolean;
  onFilterSave: () => void;
  onOptionClick: (filter: FilterOptionProps, option: string) => void;
  savedFilterState: FiltersProps;
  order?: string[];
  isProjectId?: boolean;
}

type FilterElementType = 'checkbox';

export interface FilterOptionProps {
  columnName: string;
  options: string[];
  type: FilterElementType;
  subtitle: string;
}

const ElementBox = styled(Box)({
  position: 'relative',
  borderRadius: '8px',
});

export default function FilterDropdownElement<FiltersProps>(props: FilterListProps<FiltersProps>) {
  const {
    sx,
    isRadio,
    filterOptions,
    tableRef,
    buttonRef,
    setFilters,
    isDisabled,
    onFilterSave,
    onOptionClick,
    savedFilterState,
    order,
    isProjectId,
  } = props;

  const theme = useTheme();

  const columnRef = useRef<HTMLDivElement>(null);
  const buttonSelectRef = useRef<HTMLButtonElement>(null);

  const [columnWidth, setColumnWidth] = useState(0);

  const [currentPage, setCurrentPage] = useState(0);

  const isBetweenLgXL = useMediaQuery(theme.breakpoints.between('lg', 'xl'));
  const isLgDown = useMediaQuery(theme.breakpoints.down('lg'));

  const optionsPerPage = isBetweenLgXL ? 4 : isLgDown ? 3 : 6;

  const orderedFilterOptions =
    order
      ?.map((columnName) => filterOptions?.find((option) => option.columnName === columnName))
      .filter((filterOption) => filterOption !== undefined) || filterOptions;

  const isLastPage =
    orderedFilterOptions && orderedFilterOptions.length
      ? currentPage === Math.ceil(orderedFilterOptions.length / optionsPerPage) - 1
      : false;

  const displayedOptions = orderedFilterOptions?.slice(
    currentPage * optionsPerPage,
    (currentPage + 1) * optionsPerPage
  );

  function handleOptionClick(filter: FilterOptionProps, option: string) {
    onOptionClick(filter, option);
  }

  const handleSave = () => {
    setFilters(savedFilterState);
    onFilterSave();
  };

  const handleArrowLeft = () => setCurrentPage((prevVal) => Math.max(prevVal - 1, 0));
  const handleArrowRight = () =>
    setCurrentPage((prevVal) =>
      Math.min(prevVal + 1, Math.ceil(orderedFilterOptions!.length / optionsPerPage) - 1)
    );

  const DROPDOWN_WIDTH = '1310';
  const MAX_CHARACTER_LIMIT = 18;

  const [dropDownWidth, setDropDownWidth] = useState<string>(DROPDOWN_WIDTH);
  const [dropDownRight, setDropDownRight] = useState<string>('0');

  useEffect(() => {
    if (tableRef && buttonRef) {
      const tableRect = tableRef.getBoundingClientRect();
      const buttonRect = buttonRef.getBoundingClientRect();
      setDropDownWidth(tableRect.width.toString());
      setDropDownRight((buttonRect.x - tableRect.x).toString());
    }
  }, [tableRef, buttonRef]);

  const isFilterActive = (fieldName: string, option: string) =>
    !!savedFilterState[fieldName] && savedFilterState[fieldName].includes(option);

  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    setDisabled(isDisabled || false);
  }, [isDisabled]);

  useEffect(() => {
    const columnW = columnRef.current ? columnRef.current?.clientWidth : 0;
    const checkboxW = buttonSelectRef.current ? buttonSelectRef.current?.clientWidth : 0;
    setColumnWidth(columnW - checkboxW);
  }, [columnWidth]);

  return (
    <ElementBox key={'dropdown-element'} alignContent="center" width={dropDownWidth}>
      <Grid container display="column" justifyContent={'space-between'}>
        {
          <Box
            sx={{
              borderRadius: '8px',
              position: 'absolute',
              left: isProjectId ? '-190px' : '-30px',
              right: `${dropDownRight}px`,
              backgroundColor: theme.palette.grey[1275],
              zIndex: 10,
              width: `max-content`,
              maxHeight: '386px',
              padding: theme.spacing(5, 3, 1.5, 3),
              ...sx,
            }}
          >
            <Stack justifyContent={'space-between'}>
              <Grid
                sx={{ height: '288px' }}
                container
                display="column"
                justifyContent={'flex-start'}
              >
                {displayedOptions?.map((filter) => (
                  <Grid sx={{ width: '210px' }} ref={columnRef} item key={filter?.columnName}>
                    <Stack direction="column">
                      <Typography
                        id={`${filter?.subtitle}-title`}
                        variant="dropdownElementSubtitleFont"
                        sx={{
                          fontFamily: theme.newTypography.label.medium,
                          color: theme.palette.grey[450],
                          px: theme.spacing(1),
                          height: '32px',
                          display: 'flex',
                          alignItems: 'baseline',
                        }}
                      >
                        {filter?.subtitle}
                      </Typography>

                      <Box sx={{ height: '256px' }}>
                        <Grid
                          container
                          display={'block'}
                          xs={12}
                          sx={{
                            width: 'inherit',
                            overflow: 'auto',
                            height: 'inherit',
                            scrollbarColor: `${theme.newPalette.surface[82]} transparent`,
                            scrollbarWidth: 'thin',
                          }}
                        >
                          {isRadio ? (
                            <RadioGroup
                              name={`${filter?.subtitle}`}
                              aria-labelledby={`${filter?.subtitle}-title`}
                            >
                              {filter?.options.map((option) => (
                                <Grid
                                  key={`${option}`}
                                  item
                                  sx={{
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    padding: theme.spacing(0.25),
                                    'span:has(input:focus-visible)':
                                      theme.accessibility.focusVisible(
                                        undefined,
                                        undefined,
                                        '100%'
                                      ),
                                  }}
                                >
                                  <StyledRadio
                                    ref={buttonSelectRef}
                                    checked={isFilterActive(filter.columnName, option)}
                                    onClick={() => !disabled && handleOptionClick(filter, option)}
                                    sx={{
                                      '&:hover': { backgroundColor: 'transparent' },
                                      '&:after': { transform: 'scale(0.7)' },
                                    }}
                                  />
                                  <Typography
                                    display="inline"
                                    sx={{
                                      fontFamily: theme.typography.fontFamily,
                                      fontStyle: 'normal',
                                      fontWeight:
                                        !disabled && isFilterActive(filter.columnName, option)
                                          ? theme.typography.fontWeightNormal
                                          : theme.typography.fontWeightRegular,
                                      fontSize: theme.typography.bodyRegularSmall.fontSize,
                                      lineHeight: '22px',
                                      color:
                                        !disabled && isFilterActive(filter.columnName, option)
                                          ? theme.palette.grey[450]
                                          : theme.palette.cmp.grey,
                                    }}
                                  >
                                    {option}
                                  </Typography>
                                </Grid>
                              ))}
                            </RadioGroup>
                          ) : (
                            filter?.options.map((option) => {
                              const truncatedOption =
                                option.length > MAX_CHARACTER_LIMIT
                                  ? `${option.slice(0, MAX_CHARACTER_LIMIT)}...`
                                  : option;

                              const renderOptionWithTooltip =
                                option.length > MAX_CHARACTER_LIMIT ? (
                                  <Tooltip
                                    title={option}
                                    key={`${option}`}
                                    filteredPlacement={'top'}
                                    arrow
                                  >
                                    <span style={{ cursor: 'default' }}>{truncatedOption}</span>
                                  </Tooltip>
                                ) : (
                                  option
                                );

                              return (
                                <Grid
                                  key={`${option}`}
                                  item
                                  sx={{
                                    width: '100%',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    padding: theme.spacing(0.25),
                                    'span:has(input:focus-visible)':
                                      theme.accessibility.focusVisible(undefined, undefined, '4px'),
                                  }}
                                >
                                  <Checkbox
                                    ref={buttonSelectRef}
                                    disableRipple
                                    checked={isFilterActive(filter.columnName, option)}
                                    onClick={() => !disabled && handleOptionClick(filter, option)}
                                    icon={
                                      disabled ? <CheckboxIconDisabled /> : <CheckboxIconDropDown />
                                    }
                                    checkedIcon={
                                      disabled ? (
                                        <CheckboxCheckedIconDropDownDisabled />
                                      ) : (
                                        <CheckboxCheckedIconDropDown />
                                      )
                                    }
                                    sx={{
                                      '&:hover': !disabled
                                        ? {
                                            backgroundColor: theme.palette.cmp.hoverGrey,
                                            borderRadius: '4px',
                                          }
                                        : {},
                                    }}
                                  />
                                  <Typography
                                    display="inline"
                                    sx={{
                                      fontFamily: theme.typography.fontFamily,
                                      fontStyle: 'normal',
                                      fontWeight:
                                        !disabled && isFilterActive(filter.columnName, option)
                                          ? theme.typography.fontWeightNormal
                                          : theme.typography.fontWeightRegular,
                                      fontSize: theme.typography.bodyRegularSmall.fontSize,
                                      lineHeight: '22px',
                                      color:
                                        !disabled && isFilterActive(filter.columnName, option)
                                          ? theme.palette.grey[450]
                                          : theme.palette.cmp.grey,
                                    }}
                                  >
                                    {renderOptionWithTooltip}
                                  </Typography>
                                </Grid>
                              );
                            })
                          )}
                        </Grid>
                      </Box>
                    </Stack>
                  </Grid>
                ))}
              </Grid>

              <Divider
                style={{
                  marginBottom: '12px',
                }}
              />
              <Stack flexDirection={'row'} justifyContent="center" sx={{ position: 'relative' }}>
                <OutlinedButton onClick={handleSave} size={'small'}>
                  Show results
                </OutlinedButton>
                {orderedFilterOptions && orderedFilterOptions.length > optionsPerPage ? (
                  <Box
                    alignItems={'center'}
                    sx={{
                      display: 'flex',
                      height: '32px',
                      ...((!isLastPage || (displayedOptions && displayedOptions.length !== 1)) && {
                        position: 'absolute',
                        right: 0,
                        height: '100%',
                      }),
                    }}
                  >
                    <IconButton
                      sx={{
                        m: theme.spacing(0.5),
                        padding: theme.spacing(1),
                        ':focus-visible': {
                          backgroundColor: theme.newPalette.surface[90],
                        },
                      }}
                      onClick={handleArrowLeft}
                      disabled={currentPage === 0}
                    >
                      <KeyboardArrowLeft sx={{ fontSize: 24 }} />
                    </IconButton>
                    <IconButton
                      sx={{
                        m: theme.spacing(0.5),
                        padding: theme.spacing(1),
                        ':focus-visible': {
                          backgroundColor: theme.newPalette.surface[90],
                        },
                      }}
                      onClick={handleArrowRight}
                      disabled={isLastPage}
                    >
                      <KeyboardArrowRight sx={{ fontSize: 24 }} />
                    </IconButton>
                  </Box>
                ) : null}
              </Stack>
            </Stack>
          </Box>
        }
      </Grid>
    </ElementBox>
  );
}
