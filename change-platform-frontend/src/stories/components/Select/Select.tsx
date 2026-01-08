'use client';

// react
import { useEffect, useMemo, useRef, useState } from 'react';

// mui
import { KeyboardArrowDown } from '@mui/icons-material';
import {
  Box,
  Checkbox,
  Divider,
  FormControl,
  FormHelperText,
  InputLabel,
  ListSubheader,
  ListSubheaderProps,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  SxProps,
  Theme,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';

// components
import { Search } from '@/stories/components/Search/Search';
import { Tooltip } from '@/stories/components/Tooltip';
import PrimaryButton from 'src/stories/components/Button/PrimaryButton';
import { CustomChip } from 'src/stories/components/CustomChip';
import { Iconify } from 'src/stories/components/Iconify';

// types
import { IOption } from 'src/@types/option';

// utils
import applySort from 'src/utils/applySort';

// static
import { errorChangeImpactStatus, errorReqField, noMatchMessage } from 'src/_cmp_static';
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

export interface ISelectProps {
  options: IOption[];
  width: number;
  height: number;
  multiple: boolean;
  isDisabled?: boolean;
  statusMode?: boolean;
  isEditMode?: boolean;
  hasError?: boolean;
  titleText?: string;
  isRequired?: boolean;
  panelMaxWidth?: number;
  showSearchBar?: boolean;
  value: string[];
  formHelperTextPosition?: string | number;
  isErrorSelected?: boolean;
  helperText?: string | undefined;
  enableTooltip?: boolean;
  inputLabel?: string;
  formControlSxProps?: SxProps;
  titleSxProps?: SxProps;
  selectSxProps?: SxProps;
  menuListProps?: SxProps;
  scrollSxProps?: SxProps;
  searchSxProps?: SxProps;
  menuListSxProps?: SxProps;
  customWidth?: number;
  customHeight?: number;
  inputLabelSxProps?: SxProps;
  omitSort?: boolean;
  onSelect?: (value: string[]) => void;
  showClearButton?: boolean;
  errorMessage?: string;
  isModalFilter?: boolean;
  onMouseDown?: (event: React.MouseEvent<HTMLElement>) => void;
  placeholder?: string;
  mode?: 'light' | 'dark';
  showSelectBorder?: boolean;
  children?: React.ReactNode;
  bulkUploadSelectorSearch?: boolean;
  errorLabel?: boolean;
  menuProps?: SxProps;
  bulkUploadReduceWidth?: number;
  searchBoxWidth?: any; // Added property
  removeOptional?: boolean;
  cardCategory?: DiscoverabilityCategory;
}

function MyListSubheader(props: ListSubheaderProps) {
  return <ListSubheader {...props} />;
}

MyListSubheader.muiSkipListHighlight = true;
export default MyListSubheader;

const isWebKit = () => /AppleWebKit/i.test(navigator.userAgent);

function OptionWithConditionalTooltip({
  option,
  theme,
  sx,
  mode,
  bulkUploadSelectorSearch,
}: {
  option: IOption;
  theme: Theme;
  sx?: SxProps;
  mode?: 'light' | 'dark';
  bulkUploadSelectorSearch?: boolean;
}) {
  const [isOverflow, setIsOverflow] = useState(false);
  const typoRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkOverflow = () => {
      const el = typoRef.current;
      if (el) {
        setIsOverflow(el.offsetHeight < el.scrollHeight);
      }
    };

    checkOverflow();

    // event listener for dynamic resizing happens
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [option.name]);

  return (
    <Tooltip
      title={option.name}
      filteredPlacement="top-start"
      arrow
      size="small"
      disableHoverListener={!isOverflow}
      darkmode={mode === 'dark'}
    >
      <Typography
        ref={typoRef}
        sx={{
          ...theme.typography.bodyS,
          color: theme.newPalette.texts[35],
          display: '-webkit-box',
          WebkitLineClamp: bulkUploadSelectorSearch ? 2 : 1,
          lineClamp: bulkUploadSelectorSearch ? 2 : 1,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          wordBreak: 'break-all',
          ...sx,
        }}
      >
        {option.name}
      </Typography>
    </Tooltip>
  );
}

export const SelectComponent = ({
  searchBoxWidth,
  isModalFilter,
  options,
  width,
  height,
  multiple,
  isDisabled,
  statusMode,
  isEditMode,
  hasError,
  titleText,
  isRequired,
  onSelect,
  showSearchBar = false,
  value = [],
  formHelperTextPosition = 'auto',
  panelMaxWidth,
  isErrorSelected,
  helperText,
  enableTooltip,
  inputLabel,
  formControlSxProps,
  titleSxProps,
  selectSxProps,
  menuListProps,
  scrollSxProps,
  searchSxProps,
  menuListSxProps,
  customWidth,
  customHeight,
  inputLabelSxProps,
  omitSort = false,
  showClearButton = false,
  errorMessage,
  onMouseDown,
  placeholder,
  mode = 'light',
  showSelectBorder = true,
  children,
  bulkUploadSelectorSearch,
  errorLabel,
  menuProps,
  bulkUploadReduceWidth,
  removeOptional,
  cardCategory,
}: ISelectProps) => {
  const theme = useTheme();
  const isXlUp = useMediaQuery(theme.breakpoints.up('xl')); // >= 1920px
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg')); // >= 1440px
  const isMdUp = useMediaQuery(theme.breakpoints.up('md')); // >= 1024px

  const isSelectDisabled = (cardCategory === DiscoverabilityCategory.KEY_THEMES || cardCategory === DiscoverabilityCategory.KNOW_FEEL_DO)?true:!!isDisabled;

  const sxTheme = {
    dark: {
      paper: isSelectDisabled ? theme.newPalette.neutrals[20] : theme.newPalette.neutrals[20],
      inputLabel: {
        color: isDisabled ? theme.newPalette.neutrals[60] : theme.newPalette.common.white,
      },
      inputSelect: {
        color: isDisabled ? theme.newPalette.neutrals[60] : theme.newPalette.common.white,
      },
      svgIcon: {
        color:
          value.length === 0 && isEditMode
            ? theme.newPalette.texts[60]
            : theme.newPalette.common.white,
      },
    },
    light: {
      paper: isSelectDisabled ? theme.newPalette.surface[96] : theme.newPalette.common.white,
      inputLabel: {
        color: isDisabled ? theme.newPalette.neutrals[95] : theme.newPalette.texts[35],
      },
      inputSelect: {
        color: isDisabled ? theme.newPalette.neutrals[60] : theme.palette.grey[1800],
      },
      svgIcon: {
        color: value.length === 0 && isEditMode ? theme.palette.grey[625] : theme.palette.grey[450],
      },
    },
  };

  const [open, setOpen] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isWebKitEngine, setIsWebKitEngine] = useState(false);

  useEffect(() => {
    setIsWebKitEngine(isWebKit());
  }, []);

  const optionsWithIndex = useMemo(
    () => options.map((option, index) => ({ ...option, originalIndex: index })),
    [options]
  );

  const displayedOptions = useMemo(() => {
    // Filter the options based on the search query
    const filteredOptions =
      !query || query?.length === 0
        ? optionsWithIndex
        : bulkUploadSelectorSearch && query.length <= 1
          ? optionsWithIndex
          : !isModalFilter
            ? optionsWithIndex.filter((option) =>
                option.name.toLowerCase().includes(query.toLowerCase())
              )
            : optionsWithIndex.filter((option) =>
                (query.toLowerCase().trim() ?? '')
                  .split(' ')
                  .some((word) => option.name.toLowerCase().includes(word))
              );

    // If search is enabled, apply sorting; otherwise, return the filtered options as-is
    // If omitSort is enabled, dont apply sorting just return the filtered options
    return showSearchBar
      ? omitSort
        ? filteredOptions
        : applySort(filteredOptions, 'name', 'asc')
      : filteredOptions;
  }, [options, query, showSearchBar]);

  const handleSelectChange = (event: SelectChangeEvent<typeof value>) => {
    const {
      target: { value: selectedValue },
    } = event;

    onSelect?.(typeof selectedValue === 'string' ? [selectedValue] : selectedValue);
  };

  const editModeWidth = width;
  const viewModeWidth = multiple ? width * 1.9 : width;

  const calculateMaxDisplayLength = (selectWidth) => Math.floor((selectWidth - 16) / 8);
  const selectWidth = isEditMode
    ? bulkUploadSelectorSearch && bulkUploadReduceWidth
      ? editModeWidth - bulkUploadReduceWidth
      : editModeWidth
    : viewModeWidth;
  const maxDisplayWidth = calculateMaxDisplayLength(selectWidth);

  const handleScroll = (event) => {
    const target = event.target as HTMLDivElement;
    setIsScrolled(target.scrollTop > 0);
  };

  const clearAllSelections = () => {
    onSelect?.([]);
  };

  const renderValue = (selected: string[]) => {
    const selectedOptions = options.filter((option) => selected.includes(option.value));
    const displayNames = selectedOptions.map((option) => option.name).join(', ');

    const removeOptionalName =
      removeOptional === true ? displayNames.replace(/\s*\(optional\)/i, '') : displayNames;

    const truncatedDisplayNames =
      removeOptionalName.length > maxDisplayWidth
        ? `${removeOptionalName.slice(0, maxDisplayWidth - 3)}...`
        : removeOptionalName;

    const isTruncatedText = displayNames !== truncatedDisplayNames;

    return enableTooltip && isTruncatedText ? (
      <Tooltip title={displayNames} filteredPlacement="top-start" darkmode={mode === 'light'}>
        <Box>{truncatedDisplayNames}</Box>
      </Tooltip>
    ) : (
      <Box>{truncatedDisplayNames}</Box>
    );
  };

  const renderTitleText = () => {
    if (!titleText) return null;
    return (
      <Typography
        sx={{
          ...theme.typography.labelSMedium,
          marginLeft: value.length === 0 && !isEditMode ? theme.spacing(0.25) : theme.spacing(0.5),
          paddingBottom: 0,
          color: hasError ? theme.palette.grey[1800] : theme.newPalette.texts[35],
          '&:hover': {
            color: theme.palette.grey[1800],
          },
          ...titleSxProps,
        }}
      >
        {titleText}
        {isRequired ? '*' : ''}
      </Typography>
    );
  };

  const renderInputLabel = () => {
    if (!isEditMode || (value.length !== 0 && value?.[0] !== '')) return null;
    return (
      <InputLabel
        id="select-label"
        shrink={false}
        sx={{
          ...theme.typography.labelM,
          zIndex: 1,
          '&.MuiInputLabel-root': {
            marginBottom: theme.spacing(0.25),
            color: hasError ? theme.newPalette.grey[1800] : sxTheme[mode].inputLabel.color,
            '&.Mui-focused': {
              color: theme.palette.grey[1800],
            },
          },
          marginTop: theme.spacing(-0.25),
          ...theme.typography.editableSectionDescription,
          ...inputLabelSxProps,
        }}
      >
        {inputLabel || 'Select'}
      </InputLabel>
    );
  };

  const renderSelect = () => (
    <Select
      variant="outlined"
      multiple={multiple}
      open={open}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
      value={value}
      onChange={handleSelectChange}
      renderValue={renderValue}
      labelId="select-label"
      IconComponent={KeyboardArrowDown}
      disabled={isSelectDisabled}
      MenuProps={{ autoFocus: false }}
      onMouseDown={onMouseDown}
      inputProps={{
        MenuProps: {
          anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
          transformOrigin: { horizontal: 'left' },
          ...menuProps,
          MenuListProps: {
            sx: {
              ...(showSearchBar
                ? { padding: theme.spacing(0, 2, 2, 2) }
                : { padding: theme.spacing(0, 1, 2, 1) }),
              ...menuListProps,
            },
          },
          PaperProps: {
            style: {
              maxHeight: customHeight,
              minWidth: customWidth,
            },
            onScroll: handleScroll,
            sx: {
              '& ul': {
                maxHeight: 'none',
              },
              marginY: theme.spacing(0.5),
              borderRadius: theme.spacing(1),
              maxHeight: theme.spacing(33),
              width: isEditMode ? editModeWidth : viewModeWidth,
              overflowY: 'auto',
              '&::-webkit-scrollbar': { width: 16 },
              '&::-webkit-scrollbar-thumb': {
                background: theme.palette.grey[375],
                borderRadius: theme.spacing(1.25),
                border: `${theme.spacing(0.5)} solid transparent`,
                backgroundClip: 'content-box',
              },
              '&::-webkit-scrollbar-track': {
                margin: theme.spacing(1),
                ...(showSearchBar && {
                  marginTop: theme.spacing(8),
                }),
              },
              ...scrollSxProps,
            },
          },
        },
      }}
      sx={{
        cursor: 'pointer',
        color: isErrorSelected ? theme.palette.error[300] : sxTheme[mode].inputSelect.color,
        '&:hover .MuiSvgIcon-root': {
          color: isSelectDisabled ? theme.newPalette.neutrals[60] : theme.palette.grey[450],
        },
        '& .MuiSvgIcon-root': {
          color: sxTheme[mode].svgIcon.color,
          marginRight: hasError ? theme.spacing(4) : 'auto',
        },
        '&.MuiInputLabel-root': {
          color: theme.palette.grey[450],
          ...theme.typography.editableSectionDescription,
        },
        '&.MuiOutlinedInput-root': {
          '& fieldset': {
            // borderWidth: hasError ? theme.spacing(0.25) : theme.spacing(0.125),
            borderColor: hasError ? theme.newPalette.alert[50] : theme.newPalette.grey[60],
            border: hasError
              ? `1px solid ${theme.newPalette.alert[50]}`
              : `1px solid ${theme.newPalette.grey[60]}`,
            '&.MuiOutlinedInput-notchedOutline': {
              borderWidth: showSelectBorder ? 1 : 0,
            },
          },
          '&:hover fieldset': { borderColor: theme.newPalette.grey[875] },
          '&.Mui-focused fieldset': { borderColor: theme.newPalette.primary.main },
          '&.Mui-error fieldset': { borderColor: theme.newPalette.alert[50] },
        },
        '&:hover': { color: theme.palette.grey[450] },
        height,
        borderRadius: theme.spacing(0.5),
        pointerEvents: isDisabled ? 'none' : 'auto',
        backgroundColor: sxTheme[mode].paper,
        ...theme.typography.editableSectionDescription,
        ...selectSxProps,
      }}
      endAdornment={
        hasError && (
          <Iconify
            icon={'ic:outline-error'}
            sx={{
              position: 'absolute',
              width: theme.spacing(3),
              height: theme.spacing(3),
              right: theme.spacing(1),
              color: theme.newPalette.alert[50],
            }}
          />
        )
      }
    >
      {showSearchBar && (
        <MyListSubheader
          onKeyDown={(e) => e.stopPropagation()}
          disableGutters
          sx={{
            paddingTop: 2,
            ...searchSxProps,
            ...(!isWebKitEngine && { paddingRight: 2 }),
          }}
        >
          <Search
            searchBoxWidth={searchBoxWidth}
            placeholder={placeholder || 'Search'}
            defaultValue={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            onSubmit={(event) => {
              event.preventDefault();
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                height: 40,
              },
              ...(query && { marginRight: theme.spacing(2.5) }),
            }}
          />
        </MyListSubheader>
      )}

      {!showSearchBar && <Box sx={{ padding: 0.6 }} />}
      <MenuItem value="" sx={{ display: 'none' }} />
      {displayedOptions.length === 0 ? (
        <Typography
          sx={{
            ...theme.typography.bodyS,
            color: theme.newPalette.texts[35],
            marginLeft: theme.spacing(2.5),
            padding: theme.spacing(2),
          }}
        >
          No results found
        </Typography>
      ) : (
        displayedOptions.map((option) => (
          <MenuItem
            key={option.id}
            value={option.value.toString()}
            autoFocus={false}
            tabIndex={0}
            disabled={option.disabled}
            sx={{
              ...theme.typography.bodyS,
              backgroundColor: theme.newPalette.common.white,
              marginY: theme.spacing(0.5),
              '&:hover': {
                backgroundColor: theme.palette.grey[1150],
                borderRadius: theme.spacing(1),
                ...(!isWebKitEngine && { marginRight: 2 }),
              },
              '&.Mui-selected': {
                backgroundColor: theme.newPalette.blue[95],
                borderRadius: theme.spacing(1),
                ...(!isWebKitEngine && { marginRight: 2 }),
                '&:hover': {
                  backgroundColor: theme.newPalette.blue[1150],
                },
                '&.Mui-focusVisible': {
                  backgroundColor: theme.palette.grey[1150],
                  borderRadius: theme.spacing(1),
                },
              },
              '&:focus': {
                backgroundColor: theme.palette.grey[1150],
                borderRadius: theme.spacing(1),
              },
              '&.Mui-selected, &.Mui-selected:hover': {
                backgroundColor: theme.newPalette.blue[95],
                borderRadius: theme.spacing(1),
              },

              '&.MuiButtonBase-root.MuiMenuItem-root .MuiTypography-root': {
                maxWidth: panelMaxWidth ? panelMaxWidth - 76 : width - 100,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                whiteSpace: 'normal',
              },
              ...(multiple
                ? { padding: theme.spacing(0.5, 1.5) }
                : { padding: theme.spacing(1, 3) }),
              ...menuListSxProps,
            }}
          >
            {multiple ? (
              <Checkbox
                checked={value.indexOf(option.value) > -1}
                icon={
                  <Iconify
                    icon={'bx:check'}
                    sx={{
                      width: theme.spacing(2),
                      height: theme.spacing(2),
                      margin: theme.spacing(0.25),
                      color: theme.palette.grey[875],
                      borderRadius: theme.spacing(0.5),
                      '& path': {
                        fill: isDisabled ? theme.palette.grey[1250] : theme.palette.grey[0],
                      },
                      '&:focus': { borderColor: theme.palette.chart.blue[4] },
                    }}
                  />
                }
                checkedIcon={
                  <Iconify
                    icon={'bx:check'}
                    sx={{
                      margin: theme.spacing(0.25),
                      width: 16,
                      height: 16,
                      color: isDisabled ? theme.palette.grey[875] : theme.palette.grey[0],
                      border: isDisabled
                        ? `${theme.spacing(0.125)} solid ${theme.palette.grey[875]}`
                        : `${theme.spacing(0.125)} solid ${theme.palette.cmp.secondaryBlue20}`,
                      borderRadius: theme.spacing(0.3),
                      backgroundColor: isDisabled
                        ? theme.palette.grey[1250]
                        : theme.palette.chart.blue[4],
                      '&:focus': { borderColor: theme.palette.chart.blue[4] },
                    }}
                  />
                }
                sx={{
                  '&:hover': { backgroundColor: theme.palette.grey[1150] },
                  '&:after': { transform: 'scale(0.7)' },
                  marginRight: theme.spacing(0.75),
                  borderRadius: theme.spacing(0.5),
                }}
              />
            ) : null}
            {statusMode ? (
              <CustomChip
                label={
                  <OptionWithConditionalTooltip
                    option={option}
                    theme={theme}
                    sx={{ backgroundColor: option.backgroundColor, color: option.color }}
                    mode={mode}
                    bulkUploadSelectorSearch={bulkUploadSelectorSearch}
                  />
                }
                sx={{
                  backgroundColor: option.backgroundColor,
                  color: option.color,
                  height: 'auto',
                  padding: theme.spacing(0.75, 1.5),
                }}
              />
            ) : (
              enableTooltip && (
                <OptionWithConditionalTooltip
                  option={option}
                  theme={theme}
                  mode={mode}
                  bulkUploadSelectorSearch={bulkUploadSelectorSearch}
                />
              )
            )}
            {!multiple && !statusMode && !enableTooltip ? option?.name : null}
          </MenuItem>
        ))
      )}

      {children}

      {showClearButton && (
        <Box>
          <Divider />
          <Stack display={'flex'} alignItems={'flex-end'} sx={{ padding: 1 }}>
            <PrimaryButton size="small" onClick={clearAllSelections} variant={'text'}>
              {'Clear'}
            </PrimaryButton>
          </Stack>
        </Box>
      )}
    </Select>
  );
  const renderCustomChip = () => (
    <CustomChip
      label={options.find((option) => option.value === value[0])?.name || ''}
      sx={{
        ...theme.typography.labelM,
        width: 'fit-content',
        backgroundColor: isEditMode
          ? options.find((option) => option.value === value)?.backgroundColor ||
            theme.palette.chart.blue[7]
          : 'transparent',
        color: isEditMode
          ? options.find((option) => option.value === value)?.color || theme.palette.chart.blue[10]
          : theme.newPalette.neutrals[20],
      }}
    />
  );

  const renderCustomChips = () => (
    <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
      {value.map((selectedValue, index) => (
        <Box key={selectedValue}>
          <CustomChip
            label={options.find((option) => option.value === selectedValue)?.name || ''}
            sx={{
              ...theme.typography.labelM,
              width: 'fit-content',
              backgroundColor: isEditMode ? theme.palette.chart.blue[7] : 'transparent',
              color: isEditMode ? theme.palette.chart.blue[10] : theme.newPalette.neutrals[20],
              marginLeft: theme.spacing(1.5),
              '& .MuiChip-label': {
                padding: 0,
              },
            }}
          />
          {index !== value.length - 1 && ','}
        </Box>
      ))}
    </Box>
  );

  const renderHelperText = (helperTextContent: string | undefined) => {
    if (!helperTextContent && !hasError) return null;

    let requiredMessage = '';

    if (hasError) {
      requiredMessage = errorReqField;
    }

    if (hasError && errorMessage) {
      requiredMessage = errorMessage;
    }

    if (hasError && errorLabel === true) {
      requiredMessage = errorChangeImpactStatus;
    }

    return (
      <FormHelperText
        sx={{
          marginLeft: formHelperTextPosition,
          ...theme.typography.surfaceTextExtraSmall,
          textAlign: 'right',
          '&.MuiFormHelperText-root': {
            color: isDisabled ? theme.newPalette.neutrals[70] : theme.palette.grey[1800],
            margin: 0,
            padding: theme.spacing(0, 1.5),
          },
        }}
      >
        <Box sx={{ padding: theme.spacing(0.5, 0) }}>{helperTextContent}</Box>

        {requiredMessage && (
          <Box
            sx={{
              color: theme.newPalette.alert[40],
            }}
          >
            <Box>{requiredMessage}</Box>
          </Box>
        )}
      </FormHelperText>
    );
  };

  return (
    <Box>
      {renderTitleText()}
      <FormControl
        sx={{
          m: 0.5,
          width: isEditMode ? editModeWidth : viewModeWidth,
          '&:hover .MuiInputLabel-root': {
            color: isSelectDisabled ? theme.newPalette.neutrals[60] : theme.palette.grey[450],
          },
          ...(isEditMode ? {} : { paddingY: theme.spacing(1.5) }),
          ...formControlSxProps,
        }}
        error={hasError}
      >
        {renderInputLabel()}
        {isEditMode ? (
          renderSelect()
        ) : value.length !== 0 ? (
          Array.isArray(value) && multiple ? (
            renderCustomChips()
          ) : (
            renderCustomChip()
          )
        ) : (
          <Box
            sx={{
              height: theme.spacing(0.25),
              width: theme.spacing(1.75),
              backgroundColor: theme.newPalette.neutrals[60],
              marginLeft: theme.spacing(1.75),
              marginTop: theme.spacing(1),
            }}
          />
        )}
        {renderHelperText(helperText)}
      </FormControl>
    </Box>
  );
};
