'use client';

// react
import { ChangeEvent, FormEvent, MutableRefObject, useEffect, useRef, useState } from 'react';

// mui
import {
  Box,
  InputAdornment,
  OutlinedInput,
  Stack,
  styled,
  SvgIcon,
  SxProps,
  Typography,
  useTheme,
} from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

// utils
import { Tooltip } from '@/stories/components/Tooltip';
import { highlightText } from 'src/utils/highlightText';
import { shortenToDisplayLength } from 'src/utils/shortenToDisplayLength';

// hooks
import useClientLabel from 'src/hooks/backend/useClientLabel';

// static
import { noMatchMessage } from 'src/_cmp_static';

export interface IOption {
  programId?: string;
  programName?: string;
  projectId?: string;
  projectName?: string;
  stakehodlerId?: string;
  stakehodlerName?: string;
  level?: string;
  value?: string; // this is for the other search fields value. (ex. isStakeholder, isChangeIntensity, isCommunication)
  subtitle?: string; // this is for the other search fields value. (ex. isStakeholder, isChangeIntensity, isCommunication)
}

export interface SearchProps {
  queryRef?: MutableRefObject<HTMLInputElement | null>;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onSelect?: (selection: {
    value: string;
    programName?: string;
    level?: string;
    projectId?: string;
    programId?: string;
    stakehodlerId?: string;
    projectName?: string;
  }) => void;
  disabled?: boolean;
  focused?: boolean;
  defaultValue?: string;
  isFAQ?: boolean;
  sx?: SxProps;
  inputSx?: SxProps;
  resetForm?: () => void;
  options?: IOption[];
  placeholder?: string;
  isProgram?: boolean;
  isStakeholder?: boolean;
  isComparisonStakeholder?: boolean;
  isProject?: boolean;
  isCommunication?: boolean;
  isChatMetrics?: boolean;
  isDiscoverabilitySearch?: boolean;
  searchBoxWidth?: string;
}

const StyledIconify = styled(Iconify)(({ theme }) => ({
  color: theme.palette.cmp.iconDarkGrey,
  fontFamily: theme.typography.fontFamily,
  fontSize: theme.spacing(3),
  transformOrigin: 'center',
}));

const Wrapper = styled(Box)(({ theme }) => ({
  position: 'absolute',
  left: 0,
  width: '100%',
  background: theme.newPalette.common.white,
  borderRadius: theme.spacing(1),
  boxShadow: '0px 3px 16px 2px rgba(0, 0, 0, 0.12)',
  zIndex: 10,
  maxHeight: 204,
  overflowY: 'auto',
  '&::-webkit-scrollbar': { width: 20 },
  '&::-webkit-scrollbar-thumb': {
    background: theme.palette.grey[375],
    borderRadius: theme.spacing(1.25),
    border: `${theme.spacing(0.9)} solid transparent`,
    backgroundClip: 'content-box',
  },
}));

const StyledTypography = styled(Typography)(({ theme }) => ({
  display: '-webkit-box',
  webkitBoxOrient: 'vertical',
  webkitLineClamp: 1,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  color: theme.newPalette.texts[35],
}));

export function Search({
  searchBoxWidth,
  queryRef,
  onSubmit,
  onChange,
  onSelect,
  disabled = false,
  focused = false,
  defaultValue = '',
  isFAQ,
  sx,
  inputSx,
  resetForm,
  options,
  placeholder,
  isProgram,
  isProject,
  isStakeholder,
  isComparisonStakeholder,
  isCommunication,
  isChatMetrics,
  isDiscoverabilitySearch,
}: SearchProps) {
  const [isFocus, setFocus] = useState<boolean>(focused);
  const [inputValue, setInputValue] = useState<string>(defaultValue);
  const [dropdownElement, setDropdownElement] = useState<IOption[]>([]);
  const [dropdownUp, setDropdownUp] = useState<boolean>(false);
  const [isNoDropdownElement, setIsNoDropdownElement] = useState<boolean>(false);
  const LOAD_INCREMENT = 50;
  const [visibleCount, setVisibleCount] = useState(LOAD_INCREMENT);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isInteractingWithDropdown = useRef(false);
  const theme = useTheme();
  const { clientLabel } = useClientLabel();

  const handleClear = () => {
    setInputValue('');
    setDropdownElement([]);
    setIsNoDropdownElement(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
    if (onChange) {
      onChange({ target: { value: '' } } as ChangeEvent<HTMLInputElement>);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setDropdownElement([]);
        setIsNoDropdownElement(false);
        setVisibleCount(LOAD_INCREMENT);
      }
    };

    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    handleClear();
  }, [resetForm]);

  useEffect(() => {
    // Ensure input is not focused on component mount
    inputRef.current?.focus();
    inputRef.current?.blur();
  }, []);

  useEffect(() => {
    if (inputRef.current) {
      const inputRect = inputRef.current.getBoundingClientRect();
      const dropdownHeight = dropdownElement.length * 100;
      const spaceBelow = window.innerHeight - inputRect.bottom;
      const spaceAbove = inputRect.top;

      setDropdownUp(dropdownHeight > spaceBelow && spaceAbove > spaceBelow);
    }
  }, [dropdownElement]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (target.scrollTop + target.clientHeight >= target.scrollHeight - 50) {
      setVisibleCount((prev) => Math.min(prev + LOAD_INCREMENT, dropdownElement.length));
    }
  };

  const comparer = (a, b) => {
    const aValue = isProgram
      ? a.programName
      : isProject || isComparisonStakeholder
        ? a.projectName
        : isStakeholder
          ? a.stakehodlerName
          : a.value;
    const bValue = isProgram
      ? b.programName
      : isProject || isComparisonStakeholder
        ? b.projectName
        : isStakeholder
          ? b.stakehodlerName
          : b.value;
    return (aValue || '').localeCompare(bValue || '');
  };

  const displayDropdownElement = (value?: string) => {
    if (!isDiscoverabilitySearch && !value) {
      setDropdownElement([]);
      setIsNoDropdownElement(false);
      return;
    }
    if (value) {
      const filteredOptions = options
        ? options
            .filter((option) => {
              if (isProgram) {
                return option?.programName?.toLowerCase().includes(value.toLowerCase());
              }
              if (isProject || isComparisonStakeholder) {
                return option?.projectName?.toLowerCase().includes(value.toLowerCase());
              }
              if (isStakeholder) {
                return option?.stakehodlerName?.toLowerCase().includes(value.toLowerCase());
              }
              return option?.value?.toLowerCase().includes(value.toLowerCase());
            })
            .sort(comparer)
        : [];
      setDropdownElement(filteredOptions);
      if (options && options.length > 0) setIsNoDropdownElement(filteredOptions.length === 0);
      setVisibleCount(LOAD_INCREMENT);
    } else {
      const sortedOptions = options ? [...options].sort(comparer) : [];
      setDropdownElement(sortedOptions);
      setIsNoDropdownElement(sortedOptions.length === 0);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setInputValue(value);
    if (onChange) {
      onChange(event);
    }
    displayDropdownElement(value);
  };

  const handleSelect = (
    value: string,
    programName?: string,
    level?: string,
    projectId?: string,
    programId?: string,
    stakehodlerId?: string,
    projectName?: string
  ) => {
    if (onSelect) {
      onSelect({ value, programName, level, projectId, programId, stakehodlerId, projectName });
    }

    setTimeout(() => {
      setDropdownElement([]);
      setInputValue('');
      setIsNoDropdownElement(false);
    }, 0);
  };

  let borderColor;
  if (disabled) {
    borderColor = theme.newPalette.neutrals[70];
  } else if (inputValue || (isFocus && !disabled)) {
    borderColor = theme.palette.cmp.primary50;
  } else {
    borderColor = theme.newPalette.neutrals[60];
  }
  const borderStyle = `${theme.spacing(0.125)} solid ${borderColor}`;

  let borderRadius;
  if (isFAQ) {
    borderRadius = theme.spacing(3);
  } else if (isChatMetrics) {
    borderRadius = theme.spacing(0.5);
  } else {
    borderRadius = theme.spacing(1);
  }

  const truncatedTitle = (title: string, query: string) => {
    const highlightedText = highlightText(title, query, { fontWeight: 'bold' }, 40, true);

    return title.length > 40 ? (
      <Tooltip title={title} filteredPlacement="top-end" arrow size="small">
        <span>{highlightedText}</span>
      </Tooltip>
    ) : (
      <span>{highlightedText}</span>
    );
  };

  const dropdownOptionTitle = (
    programName?: string,
    projectName?: string,
    stakehodlerName?: string,
    value?: string
  ) => {
    if (isProgram) {
      return programName || '';
    }
    if (isProject || isComparisonStakeholder) {
      return projectName || '';
    }
    if (isStakeholder) {
      return stakehodlerName || '';
    }
    return value || '';
  };

  return (
    <Box
      component="form"
      onSubmit={onSubmit}
      sx={{
        position: 'relative',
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
          borderRadius: isFAQ ? theme.spacing(3) : theme.spacing(0.5),
          background: disabled ? theme.newPalette.surface[96] : theme.palette.grey[0],
          ...inputSx,
          width: searchBoxWidth || '12.2rem',
        }}
      >
        <OutlinedInput
          inputRef={inputRef}
          onFocus={() => {
            setFocus(true);
            displayDropdownElement(inputValue);
          }}
          onBlur={() => {
            if (!isInteractingWithDropdown.current) {
              setFocus(false);
              setDropdownElement([]);
              setVisibleCount(LOAD_INCREMENT);
            }
            isInteractingWithDropdown.current = false;
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            displayDropdownElement(inputValue);
          }}
          value={inputValue}
          fullWidth
          inputProps={{ ref: queryRef, onChange: handleChange }}
          placeholder={placeholder || 'Search'}
          disabled={disabled}
          sx={{
            boxShadow: 'none',
            height: '100%',
            border: borderStyle,
            borderRadius,
            '.MuiOutlinedInput-notchedOutline': { border: 'none' },
            pointerEvents: disabled ? 'none' : 'auto',
            opacity: disabled ? 0.5 : 1,
            padding: theme.spacing(0, 1.5),
            ...(inputValue && {
              boxShadow: `0 0 0 ${theme.spacing(0.375)} ${theme.palette.cmp.lightBlue[200]}`,
            }),
            '& .MuiInputBase-input': {
              padding: theme.spacing(1.5, 0),
              fontSize: theme.spacing(1.75),
              color: disabled ? theme.palette.grey[2050] : theme.newPalette.texts[20],
            },
            input: {
              '&::placeholder': {
                color: theme.newPalette.texts[35],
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
              <InputAdornment position="end" sx={{ cursor: 'pointer' }} onClick={handleClear}>
                <SvgIcon>
                  <StyledIconify icon={'ic:baseline-clear'} />
                </SvgIcon>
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

      {options && (dropdownElement?.length ?? 0) > 0 ? (
        <Wrapper
          ref={dropdownRef}
          onScroll={handleScroll}
          sx={{
            [dropdownUp ? 'bottom' : 'top']: '100%',
            marginTop: dropdownUp ? 0 : theme.spacing(0.5),
            marginBottom: dropdownUp ? theme.spacing(0.5) : 0,
            padding: dropdownElement.length > 4 ? theme.spacing(1, 0, 1, 1) : theme.spacing(1),
          }}
        >
          {dropdownElement
            ?.slice(0, visibleCount)
            ?.map(
              ({
                value,
                subtitle,
                projectName,
                programName,
                stakehodlerName,
                level,
                projectId,
                programId,
                stakehodlerId,
              }) => (
                <Stack
                  direction="column"
                  key={
                    isProgram
                      ? `${Math.random()}-${programId}`
                      : isProject || isComparisonStakeholder
                        ? `${Math.random()}-${projectId}`
                        : isStakeholder
                          ? `${Math.random()}-${stakehodlerId}`
                          : `dropdown-${value}`
                  }
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    isInteractingWithDropdown.current = true;
                    handleSelect(
                      dropdownOptionTitle(programName, projectName, stakehodlerName, value),
                      isProject || isStakeholder || isComparisonStakeholder
                        ? programName
                        : undefined,
                      isComparisonStakeholder
                        ? clientLabel?.level04
                        : isStakeholder
                          ? level
                          : undefined,
                      projectId || undefined,
                      programId || undefined,
                      stakehodlerId || undefined,
                      isStakeholder ? projectName : undefined
                    );
                  }}
                  sx={{
                    padding: theme.spacing(1, 3),
                    marginBottom: theme.spacing(0.5),
                    height: '100%',
                    '&:hover': {
                      backgroundColor: theme.newPalette.blue[96],
                      borderRadius: theme.spacing(1),
                    },
                  }}
                >
                  <StyledTypography
                    sx={{
                      ...theme.newTypography.body.regular.m,
                      fontWeight: theme.newTypography.fontWeightRegular,
                      fontFamily: theme.newTypography.fontFamilySecondary,
                      color: theme.palette.text.primary,
                    }}
                  >
                    {truncatedTitle(
                      dropdownOptionTitle(programName, projectName, stakehodlerName, value),
                      inputValue
                    )}
                  </StyledTypography>
                  <StyledTypography
                    sx={{
                      ...theme.newTypography.body.regular.xs,
                      fontWeight: theme.newTypography.fontWeightRegular,
                      fontFamily: theme.newTypography.fontFamilySecondary,
                      color: theme.palette.text.primary,
                    }}
                  >
                    {((isProject || isComparisonStakeholder || isCommunication) &&
                      (subtitle || `${programName} program`)) ||
                      (isStakeholder && level === clientLabel?.level04 && (
                        <StyledTypography
                          key={
                            isProject || isComparisonStakeholder
                              ? programName
                              : `dropdown-${subtitle}-subtitle`
                          }
                          sx={{
                            ...theme.newTypography.body.regular.xs,
                            fontWeight: theme.newTypography.fontWeightRegular,
                            fontFamily: theme.newTypography.fontFamilySecondary,
                            color: theme.palette.text.secondary,
                          }}
                        >
                          {isStakeholder &&
                          level === clientLabel?.level04 &&
                          !isComparisonStakeholder
                            ? shortenToDisplayLength(
                                subtitle || `${programName} program/${projectName} project`,
                                50
                              )
                            : shortenToDisplayLength(subtitle || programName, 50)}
                        </StyledTypography>
                      ))}
                  </StyledTypography>
                </Stack>
              )
            )}
        </Wrapper>
      ) : (
        (dropdownElement?.length ?? 0) === 0 &&
        isNoDropdownElement && (
          <Wrapper
            ref={dropdownRef}
            sx={{
              [dropdownUp ? 'bottom' : 'top']: '100%',
              marginTop: dropdownUp ? 0 : theme.spacing(0.5),
              marginBottom: dropdownUp ? theme.spacing(0.5) : 0,
            }}
          >
            <Stack
              direction="column"
              sx={{
                padding: theme.spacing(1, 3),
                marginBottom: theme.spacing(0.5),
              }}
            >
              <StyledTypography
                sx={{
                  webkitLineClamp: 2,
                  ...theme.newTypography.body.regular.s,
                  fontWeight: theme.newTypography.fontWeightRegular,
                }}
              >
                {noMatchMessage.keywordMessage} <br />
                {noMatchMessage.tryAgainMessage}
              </StyledTypography>
            </Stack>
          </Wrapper>
        )
      )}
    </Box>
  );
}
