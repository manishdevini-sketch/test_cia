// react
import { useEffect, useRef, useState } from 'react';

// components
import {
  Box,
  Grid,
  Checkbox,
  ClickAwayListener,
  Typography,
  SxProps,
  Stack,
  styled,
  ButtonBase,
  Divider,
  useTheme,
} from '@mui/material';
import { RoundedButton } from 'src/stories/components/Button';
import {
  CheckboxCheckedIconDropDown,
  CheckboxCheckedIconDropDownDisabled,
} from 'src/icons/checkboxCheckedIcon';
import { CheckboxIconDisabled, CheckboxIconDropDown } from 'src/icons/checkboxIcon';

interface Option {
  id: string;
  value?: string;
  displayName: string;
  columnName: string;
}

export interface FilterOptions {
  title?: string;
  subtitle?: string;
  id: string;
  value?: string;
  options: Option[];
}

export interface DropdownElementProps {
  title?: string;
  onDropdownElementBlur?: (event: MouseEvent | TouchEvent) => void;
  handleButtonClick?: () => void;
  isCheckboxChecked?: (filter: string, optionId: string) => boolean;
  handleOptionClick?: (filter: string, value: string) => void;
  numColumns?: number;
  filterOptions?: FilterOptions[];
  showCheckboxes?: boolean;
  buttonText?: string;
  placement?: 'left' | 'right';
  isAutoWidth?: boolean;
  isAutoCenter?: boolean;
  sx?: SxProps;
  gridSx?: SxProps;
}

const ElementBox = styled(Box)(({ theme }) => ({
  position: 'relative',
  borderRadius: '8px',
}));

const OptionsWrapper = styled(Grid)(({ theme }) => ({
  marginBottom: theme.spacing(4),
}));

const OptionsContainer = styled(Stack)(({ theme }) => ({
  overflowX: 'hidden',
  position: 'relative',
  '&::-webkit-scrollbar': {
    width: '6px',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.cmp.divider,
    borderRadius: '9px',
  },
}));

// Wrapper to apply the scroll for checklist options
const ScrollableBox = styled(Box)(({ theme }) => ({
  maxHeight: '280px',
  overflowY: 'auto',
  '&::-webkit-scrollbar': {
    width: theme.spacing(0.75),
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.cmp.divider,
    borderRadius: theme.spacing(1),
  },
}));

function DropdownElement({
  title,
  onDropdownElementBlur,
  handleButtonClick,
  isCheckboxChecked,
  handleOptionClick,
  numColumns = 6,
  buttonText,
  filterOptions,
  showCheckboxes = true,
  placement = 'right',
  isAutoWidth = false,
  isAutoCenter = false,
  sx,
  gridSx,
}: DropdownElementProps) {
  // Apply conditional styles for the fade effect if the container overflows
  const scrollableRefs = useRef({});
  const [scrollableStatus, setScrollableStatus] = useState({});
  const theme = useTheme();

  useEffect(() => {
    const isElementScrollable = (element) => element.scrollHeight > element.clientHeight;

    for (const key in scrollableRefs.current) {
      const element = scrollableRefs.current[key];
      if (element) {
        setScrollableStatus((prevStatus) => ({
          ...prevStatus,
          [key]: isElementScrollable(element),
        }));
      }
    }
  }, []);

  const fadeStyle = {
    '&::before': {
      content: '""',
      position: 'absolute',
      top: theme.spacing(2), // Adjust the top position to place it on top of the box
      right: 0,
      width: '100%',
      height: '36px',
      transform: 'rotate(180deg)',
      transformOrigin: '180 0',
      background: `linear-gradient(0deg, ${theme.palette.cmp.greyShades[200]}  33%, rgba(242, 242, 242, 0) 100%)`,
      zIndex: 1, // Add a higher z-index to place it on top
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '100%',
      height: '48px',
      transform: 'rotate(0deg)',
      transformOrigin: '0 0',
      background: `linear-gradient(0deg, ${theme.palette.cmp.greyShades[200]}  33%, rgba(242, 242, 242, 0) 100%)`,
    },
  };

  const clickAwayBlur = onDropdownElementBlur || (() => {});
  return (
    <ClickAwayListener onClickAway={clickAwayBlur}>
      <ElementBox key={'dropdown-element'} alignContent="center" sx={{ ...sx }}>
        <Box
          sx={{
            borderRadius: placement === 'right' ? '8px 0px 8px 8px' : '0px 8px 8px 8px',
            paddingTop: '42px',
            px: '20px',
            position: 'absolute',
            width: 'max-content',
            top: '0',
            right: placement === 'right' ? '0' : 'auto',
            left: isAutoCenter ? '50%' : placement === 'left' ? '0' : 'auto',
            transform: isAutoCenter ? 'translateX(-50%)' : '0',
            backgroundColor: (theme) => theme.palette.grey[1275],
            zIndex: 10,
            ...sx,
          }}
        >
          <Stack justifyContent={'space-between'}>
            {title && (
              <Typography
                variant="dropdownElementTitleFont"
                sx={{
                  fontFamily: (theme) => theme.typography.fontFamily,
                  color: (theme) => theme.palette.cmp.grey,
                  paddingBottom: '42px',
                }}
              >
                {`${filterOptions?.length} ${title ?? ''}`}
              </Typography>
            )}
            <Grid container display="column" justifyContent={'space-between'}>
              {filterOptions?.map((filter) => (
                <Grid
                  item
                  key={filter.id}
                  xs={Math.floor(Math.max(12 / numColumns, 12 / (filterOptions?.length ?? 1)))}
                >
                  <OptionsContainer direction="column">
                    {filter.subtitle && (
                      <Typography
                        variant="dropdownElementSubtitleFont"
                        sx={{
                          fontFamily: (theme) => theme.typography.fontFamily,
                          color: (theme) => theme.palette.cmp.grey,
                          paddingBottom: '12px',
                          paddingLeft: '8px',
                        }}
                      >
                        {filter.subtitle}
                      </Typography>
                    )}
                    <OptionsWrapper
                      container
                      direction="column"
                      sx={{
                        width: isAutoWidth ? '416px' : '192px',
                        ...gridSx,
                      }}
                    >
                      <ScrollableBox
                        ref={(el) => {
                          if (el) {
                            scrollableRefs.current[filter.id] = el;
                          }
                        }}
                        sx={{
                          padding: theme.spacing(0.25),
                          ...(scrollableStatus[filter.id] && fadeStyle),
                        }}
                      >
                        {filter.options.map((option) => {
                          const isColumnDisabled =
                            filter.id === 'organization' ||
                            filter.id === 'businessArea' ||
                            filter.id === 'subBusinessArea';
                          const isSelected = isCheckboxChecked?.(filter.id, option.id) ?? false;
                          const isAnyOptionSelected = Object.values(filter.options).some(
                            (opt) => isCheckboxChecked?.(filter.id, opt.id) ?? false
                          );
                          const isDisabled = isAnyOptionSelected && !isSelected && isColumnDisabled;

                          return (
                            <Grid
                              key={`${option.id}`}
                              item
                              onKeyDown={(e) => {
                                if (e.key === ' ') {
                                  e.preventDefault();
                                  !isDisabled && handleOptionClick?.(filter.id, option.id);
                                }
                              }}
                            >
                              <ButtonBase
                                tabIndex={-1}
                                onClick={() => {
                                  !isDisabled && handleOptionClick?.(filter.id, option.id);
                                }}
                                disableRipple
                              >
                                {showCheckboxes && (
                                  <Checkbox
                                    disableRipple
                                    checked={isSelected}
                                    icon={
                                      isDisabled ? (
                                        <CheckboxIconDisabled />
                                      ) : (
                                        <CheckboxIconDropDown />
                                      )
                                    }
                                    checkedIcon={
                                      isDisabled ? (
                                        <CheckboxCheckedIconDropDownDisabled />
                                      ) : (
                                        <CheckboxCheckedIconDropDown />
                                      )
                                    }
                                    sx={{
                                      '&:hover': !isDisabled
                                        ? {
                                            backgroundColor: theme.palette.cmp.hoverGrey,
                                            borderRadius: '4px',
                                          }
                                        : {},
                                      ':has(input:focus-visible)': theme.accessibility.focusVisible(
                                        undefined,
                                        undefined,
                                        '4px'
                                      ),
                                    }}
                                  />
                                )}
                                <Typography
                                  tabIndex={showCheckboxes ? -1 : 0}
                                  display="inline"
                                  variant="bodySpacedSmall"
                                  align="left"
                                  sx={{
                                    fontFamily: (theme) => theme.typography.fontFamily,
                                    color: (theme) =>
                                      !isDisabled
                                        ? theme.palette.cmp.grey
                                        : theme.palette.grey[600],
                                    ':focus-visible': theme.accessibility.focusVisible(
                                      undefined,
                                      undefined,
                                      '4px'
                                    ),
                                  }}
                                >
                                  {option.displayName}
                                </Typography>
                              </ButtonBase>
                            </Grid>
                          );
                        })}
                      </ScrollableBox>
                    </OptionsWrapper>
                  </OptionsContainer>
                </Grid>
              ))}
            </Grid>

            {buttonText && (
              <>
                <Divider
                  style={{
                    marginLeft: '11px',
                    marginRight: '11px',
                    marginBottom: '27px',
                  }}
                />
                <Box
                  display="flex"
                  justifyContent="center"
                  style={{
                    paddingBottom: '35px',
                  }}
                >
                  <RoundedButton
                    text={buttonText}
                    disableRipple
                    handleClick={handleButtonClick}
                    containsResultCount
                    sx={{ width: 'auto' }}
                  />
                </Box>
              </>
            )}
          </Stack>
        </Box>
      </ElementBox>
    </ClickAwayListener>
  );
}

export default DropdownElement;
