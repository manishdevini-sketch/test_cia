'use client';

// react
import React, { MouseEvent, ReactNode } from 'react';

// mui
import { IconButton, MenuItem, Menu, styled, MenuProps, SxProps, useTheme } from '@mui/material';

// icons
import ThreeDotsIcon from 'src/icons/threedotsIcon';

const ITEM_HEIGHT = 34;

const StyledMenu = styled((props: MenuProps) => (
  <Menu
    elevation={0}
    anchorOrigin={{
      vertical: 'bottom',
      horizontal: 'right',
    }}
    transformOrigin={{
      vertical: 'top',
      horizontal: 'right',
    }}
    {...props}
  />
))(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: theme.spacing(1),
    minWidth: 186,
    color: theme.palette.grey[850],
    background: theme.palette.grey[350],
    boxShadow: '0px 4px 24px 8px rgba(0, 0, 0, 0.12)',
    padding: theme.spacing(1),
    '& .MuiMenu-list': {
      padding: theme.spacing(0.5, 0),
    },
    '& .MuiMenuItem-root': {
      '& .MuiSvgIcon-root': {
        fontSize: 14,
        background: 'yellow',
      },
      '&:hover': {
        color: theme.palette.grey[1000],
        backgroundColor: 'theme.palette.grey[1100]',
        borderRadius: theme.spacing(0.5),
      },
    },
  },
}));

interface IThreeDotsDropdown {
  open: boolean;
  options: Array<{
    value: string | number;
    name: string | ReactNode;
  }>;
  anchorEl: null | HTMLElement;
  handleClose: () => void;
  handleClick: (e: MouseEvent<HTMLElement>) => void;
  handleSelectOption: (e: MouseEvent<HTMLElement>) => void;
  sx?: SxProps;
  iconSx?: SxProps;
}

const ThreeDotsDropdown = ({
  open,
  anchorEl,
  options,
  handleClose,
  handleClick,
  handleSelectOption,
  sx,
  iconSx,
}: IThreeDotsDropdown) => {
  const theme = useTheme();

  return (
    <>
      <IconButton
        aria-label="more"
        id="long-button"
        aria-controls={open ? 'long-menu' : undefined}
        aria-expanded={open ? 'true' : undefined}
        aria-haspopup="true"
        onClick={handleClick}
        sx={{
          backgroundColor: 'transparent',
          borderRadius: 0,
          border: 'none',
          '&:hover': {
            backgroundColor: theme.palette.cmp.greyShades[200],
          },
          ':focus-visible': theme.accessibility.focusVisible(undefined, undefined, '100%'),
          ...iconSx,
        }}
      >
        <ThreeDotsIcon />
      </IconButton>
      <StyledMenu
        id="long-menu"
        MenuListProps={{
          'aria-labelledby': 'long-button',
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            style: {
              maxHeight: ITEM_HEIGHT * 4.5,
              width: '186px',
            },
          },
        }}
        sx={{ marginTop: 0, ...sx }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            onClick={handleSelectOption}
            sx={{
              ':focus-visible': {
                backgroundColor: 'transparent',
                ...theme.accessibility.focusVisible(undefined, undefined, '4px'),
              },
            }}
          >
            {option.name}
          </MenuItem>
        ))}
      </StyledMenu>
    </>
  );
};

export default ThreeDotsDropdown;
