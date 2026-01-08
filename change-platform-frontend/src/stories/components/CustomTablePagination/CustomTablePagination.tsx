/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

// react
import { useState, useEffect } from 'react';

// @mui
import { IconButton, Select, MenuItem, useTheme, Typography, Stack, SxProps } from '@mui/material';

// icons
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import LastPageIcon from '@mui/icons-material/LastPage';

// utils
import { sortAscendingByNumber } from 'src/utils/sortAscendingByNumber';

interface ICustomTablePagination {
  handleShowChange?: (e: any) => void;
  rowSelectionValue: number[];
  length: number;
  pageValue: number;
  handlePageChange: (e: any, event: any) => void;
  totalPage: number;
  showResultPerPage?: boolean;
  isOmitPageResult?: boolean;
  sx?: SxProps;
  columnGap?: number;
}

export const CustomTablePagination = ({
  handleShowChange,
  rowSelectionValue,
  length,
  pageValue,
  handlePageChange,
  totalPage,
  showResultPerPage,
  isOmitPageResult = false,
  sx,
  columnGap,
}: ICustomTablePagination) => {
  const theme = useTheme();
  const [currentRowsPerPage, setCurrentRowsPerPage] = useState<number>(rowSelectionValue[0]);

  useEffect(() => {
    // Ensure currentRowsPerPage is valid and falls back to length if needed
    if (
      currentRowsPerPage == null ||
      !rowSelectionValue.includes(currentRowsPerPage) ||
      currentRowsPerPage > length
    ) {
      setCurrentRowsPerPage(rowSelectionValue.find((val) => val <= length) || length);
    }
  }, [rowSelectionValue, length, currentRowsPerPage]);

  const handleOnChange = (e: any) => {
    const value = Number(e.target.value);
    setCurrentRowsPerPage(value);
    if (handleShowChange) {
      handleShowChange(e);
    }
  };

  const selectStyles = {
    backgroundColor: theme.newPalette.surface[96],
    border: 'transparent',
    borderRadius: theme.spacing(1),
    ...theme.newTypography.body.regular.m,
    '& .MuiSelect-select': {
      padding: theme.spacing(1, 1.25, 1, 2),
      color: theme.newPalette.neutrals[20],
      ...theme.newTypography.label.regular.l,
      fontFamily: theme.newTypography.fontFamilySecondary,
      fontWeight: 400,
      fontStyle: 'normal',
    },
    '& .MuiSelect-icon': {
      color: theme.newPalette.texts[20],
    },
    '&.MuiOutlinedInput-root': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: 'transparent',
      },
    },
    ':has(div:focus-visible)': theme.accessibility.focusVisible(),
  };

  const textStyles = {
    ...theme.newTypography.label.regular.s,
    color: theme.newPalette.common.black,
    lineHeight: theme.spacing(2),
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontStyle: 'normal',
  };

  const iconButtonStyles = {
    color: theme.newPalette.common.black,
    '&:hover': {
      color: theme.newPalette.blue[50],
      backgroundColor: 'transparent',
    },
    '&:active': {
      color: theme.newPalette.blue[50],
    },
    '&.Mui-disabled': {
      color: theme.newPalette.texts[60],
    },
  };

  return (
    <Stack
      direction="row"
      alignItems="center"
      columnGap={columnGap || 3.5}
      justifyContent="flex-end"
      sx={{ my: theme.spacing(3.5), ...sx }}
    >
      {showResultPerPage && !isOmitPageResult && (
        <Stack direction="row" columnGap={1.5} alignItems="center">
          <Typography sx={textStyles}>Rows per page</Typography>
          <Select
            value={currentRowsPerPage}
            onChange={handleOnChange}
            color="info"
            sx={selectStyles}
            IconComponent={ArrowDropDownIcon}
          >
            {rowSelectionValue
              .filter((x) => x <= length)
              .sort(sortAscendingByNumber)
              .map((rs) => (
                <MenuItem key={`${rs}-table-pagination`} value={rs}>
                  {rs}
                </MenuItem>
              ))}
          </Select>
        </Stack>
      )}

      <Stack direction="row" columnGap={1.5} alignItems="center">
        <Typography sx={textStyles}>
          {`${currentRowsPerPage * pageValue + 1}-${Math.min(
            currentRowsPerPage * (pageValue + 1),
            length
          )} of ${length}`}
        </Typography>
      </Stack>
      <Stack direction="row" alignItems="center">
        <IconButton
          onClick={(event) => handlePageChange(event, 0)}
          disabled={pageValue === 0}
          sx={iconButtonStyles}
        >
          <FirstPageIcon />
        </IconButton>
        <IconButton
          onClick={(event) => {
            event.preventDefault();
            handlePageChange(event, Math.max(pageValue - 1, 0));
          }}
          disabled={pageValue === 0}
          sx={iconButtonStyles}
        >
          <KeyboardArrowLeftIcon />
        </IconButton>
        <IconButton
          data-testid="next-page-button"
          onClick={(event) => {
            event.preventDefault();
            handlePageChange(event, Math.min(pageValue + 1, totalPage - 1));
          }}
          disabled={pageValue === totalPage - 1}
          sx={iconButtonStyles}
        >
          <KeyboardArrowRightIcon />
        </IconButton>
        <IconButton
          onClick={(event) => handlePageChange(event, totalPage - 1)}
          disabled={pageValue === totalPage - 1}
          sx={iconButtonStyles}
        >
          <LastPageIcon />
        </IconButton>
      </Stack>
    </Stack>
  );
};
