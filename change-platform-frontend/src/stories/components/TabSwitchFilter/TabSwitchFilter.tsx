'use client';

// react
import React from 'react';

// mui
import { Typography, styled, SxProps, Box, useTheme } from '@mui/material';

export interface FilterOption {
  label: string;
  displayName: string;
}
export interface FilterItem {
  label: string;
}

export interface TabSwitchFilterProps {
  options: FilterOption[];
  filterArray?: FilterItem[];
  selectedIndex: number;
  onSelectIndex?: (index: number) => void;
  hasDivider?: boolean;
  sx?: SxProps;
  activeSx?: string;
  inActiveSx?: string;
  isDisabled?: boolean;
  numMatchingItems?: number[];
}

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.label.medium.s,
}));

const Divider = styled(Box)(({ theme }) => ({
  width: '1px',
  height: '22px',
  background: theme.newPalette.grey[90],
  marginLeft: '16px',
  marginRight: '16px',
}));

export const TabSwitchFilter = ({
  options,
  filterArray,
  selectedIndex,
  onSelectIndex,
  hasDivider = true,
  isDisabled = false,
  sx,
  activeSx,
  inActiveSx,
  numMatchingItems,
  ...props
}: TabSwitchFilterProps) => {
  const theme = useTheme();

  const active = activeSx ?? theme.newPalette.action.focus;
  const inActive = inActiveSx ?? theme.newPalette.grey[30];

  return (
    <Box
      sx={{
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'row',
      }}
      {...props}
    >
      {options.map((option: FilterOption, index) => {
        const isActive = selectedIndex === index;
        const matchingItems =
          numMatchingItems?.[index] ??
          filterArray?.filter((item) => item.label === option.label).length ??
          0; // Use numMatchingItems if provided, otherwise use the original calculation

        if (isDisabled) {
          return (
            <Box key={option.label}>
              {selectedIndex === index ? (
                <StyledTypography sx={{ color: theme.newPalette.grey[70] }}>
                  {option.displayName}
                </StyledTypography>
              ) : null}
            </Box>
          );
        }

        return (
          <Box
            key={option.label}
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              '&:hover': {
                cursor: 'pointer',
              },
            }}
            onClick={() => onSelectIndex?.(index)}
          >
            <Typography
              variant="filterButtonText"
              sx={{
                color: isActive ? active : inActive,
                textDecoration: isActive && !isDisabled ? 'underline' : 'none',
                textUnderlineOffset: '8px',
                mr: !hasDivider ? 2 : 0,
                ...sx,
                '&:focus-visible': {
                  outlineOffset: theme.spacing(1),
                },
              }}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onSelectIndex?.(index);
                }
              }}
            >
              {`${option.displayName} ${matchingItems ? `(${matchingItems})` : ''}`}
            </Typography>
            {hasDivider && index !== options.length - 1 ? <Divider /> : <Box />}
          </Box>
        );
      })}
    </Box>
  );
};
