'use client';

// react
import { useState } from 'react';

// mui
import { Box, Stack, SxProps, TableCell, Typography, useMediaQuery, useTheme } from '@mui/material';

// components
import { Iconify } from '@/stories/components/Iconify';

// hooks
import { SortOrder } from 'src/hooks/useTableMods';

export const ComparisonTableHead = (args) => {
  const theme = useTheme();
  const [isHover, setIsHover] = useState(false);
  const { label, field, handleSort, sortOrder, sortKey, isHidden, getFieldWidth, getMaxWidth } =
    args;

  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  const TableHeaderStyle: SxProps = {
    cursor: 'pointer',
    textAlign: 'left',
    width: getFieldWidth(field, isXLUp),
    paddingY: 0,
    paddingX: theme.spacing(1.1),
    [theme.breakpoints.up('xl')]: {
      fontSize: '16px',
      lineHeight: '24px',
      '&:first-of-type': {
        paddingLeft: theme.spacing(4),
      },
      '&:last-of-type': {
        paddingRight: theme.spacing(4),
      },
    },
    [theme.breakpoints.down('xl')]: {
      '&:first-of-type': {
        paddingLeft: theme.spacing(3),
      },
      '&:last-of-type': {
        paddingRight: theme.spacing(1),
      },
    },
    color: theme.newPalette.texts[35],
    '&:active': {
      color: theme.newPalette.blue[50],
    },
    '&:focus-visible': {
      outline: `1px solid ${theme.newPalette.blue[50]}`,
      borderRadius: 0,
      outlineOffset: -2,
    },
    backgroundColor: 'transparent',
    '&:first-of-type': {
      boxShadow: 'none',
      position: 'sticky',
      left: 0,
      backgroundColor: theme.newPalette.common.white,
    },
    '&:last-of-type': {
      boxShadow: 'none',
    },
    ...theme.vaTypography.label.m.regular,
    fontWeight: theme.vaTypography.fontWeightRegular,
    [theme.breakpoints.down('lg')]: {
      fontSize: '14px',
      lineHeight: '20px',
    },
  };

  const isHighLow = label === 'Project' || label === 'Program';

  const getSortArrow = (
    _field: string,
    _sortKey: string,
    _sortOrder: string,
    _isHover: boolean,
    shouldSort: boolean
  ) => {
    const commonArrowProps: SxProps = {
      width: 24,
      color: shouldSort ? theme.newPalette.blue[50] : 'inherit',
    };

    const isAscending = _field === _sortKey && _sortOrder === SortOrder.ASC;
    const shouldShowAscending = isAscending || (_field !== _sortKey && _isHover);

    return (
      <Iconify
        icon={shouldShowAscending ? 'mdi:arrow-up' : 'mdi:arrow-down'}
        sx={commonArrowProps}
      />
    );
  };

  const getSortArrowHighLow = (
    _field: string,
    _sortKey: string,
    _sortOrder: string,
    _isHover: boolean,
    shouldSort: boolean
  ) => {
    const commonArrowProps: SxProps = {
      width: 24,
      color: shouldSort ? theme.newPalette.blue[50] : 'inherit',
    };
    const isAscending = _field === _sortKey && _sortOrder === SortOrder.ASC;
    const shouldShowAscending = isAscending || (_field !== _sortKey && _isHover);

    return (
      <Iconify
        icon={shouldShowAscending ? 'mdi:arrow-up' : 'mdi:arrow-down'}
        sx={commonArrowProps}
      />
    );
  };

  return (
    <TableCell
      key={`header-${field}`}
      tabIndex={0}
      sx={TableHeaderStyle}
      onClick={() => handleSort(field)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleSort(field);
      }}
      onMouseEnter={() => {
        setIsHover(true);
      }}
      onMouseLeave={() => {
        setIsHover(false);
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ width: getMaxWidth(field) }}
        columnGap={0.5}
      >
        <Typography>{isHidden ? '' : label}</Typography>
        <Box
          sx={{
            display: 'inline-block',
            verticalAlign: 'top',
            alignContent: 'center',
            width: 24,
            height: 24,
            borderRadius: '100%',
            backgroundColor: isHover ? theme.newPalette.surface[92] : 'transparent',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {field === sortKey || (!isHidden && isHover)
              ? isHighLow
                ? getSortArrow(field, sortKey, sortOrder, isHover, true)
                : getSortArrowHighLow(field, sortKey, sortOrder, isHover, true)
              : ''}
          </div>
        </Box>
      </Stack>
    </TableCell>
  );
};
