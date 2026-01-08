'use client';

// react
import React from 'react';

// mui
import {
  RadioGroup,
  FormControlLabel,
  Checkbox,
  Radio,
  MenuItem,
  styled,
  SxProps,
  Box,
  BoxProps,
  useTheme,
} from '@mui/material';

// types
import { IOption } from 'src/@types/option';

// components
import { CustomChip } from 'src/stories/components/CustomChip';
import { Iconify } from 'src/stories/components/Iconify';

const StyledMenuItem = styled(MenuItem)(({ theme }) => ({
  padding: theme.spacing(0, 2),
  marginBottom: 1,
  alignItems: 'center',
  '&:focus-visible': {
    backgroundColor: 'transparent',
  },
  '&:hover': { backgroundColor: 'transparent' },
  '&.Mui-selected': {
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: 'transparent',
    },
  },
}));

export const StyledRadio = styled(Radio)(({ theme }) => ({
  color: theme.newPalette.grey[80],
  '&.MuiRadio-root': {
    ':not(.Mui-checked)': {
      '&:hover': {
        borderRadius: theme.spacing(2),
      },
    },
    '&.Mui-checked': {
      color: theme.newPalette.blue[40],
      '.MuiSvgIcon-root': {
        '&:first-of-type': {
          stroke: 'white',
        },
        '&:last-of-type': {
          transform: 'scale(0.7)',
        },
      },
      '&:hover': {
        '.MuiSvgIcon-root:first-of-type': {
          stroke: theme.newPalette.grey[90],
        },
        borderRadius: theme.spacing(2),
      },
    },
  },
}));

interface StyledBoxProps extends BoxProps {
  selected: boolean;
  isDisabled: boolean;
}

export const StyledBox = styled(Box, {
  shouldForwardProp: (propName) => propName !== 'isDisabled',
})(({ isDisabled }: StyledBoxProps) => {
  const theme = useTheme();
  return {
    width: theme.spacing(3.75),
    height: theme.spacing(3.75),
    marginLeft: theme.spacing(0.75),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing(0.75),
    borderRadius: theme.spacing(0.5),
    '&:hover': {
      background: !isDisabled ? theme.newPalette.grey[90] : 'transparent',
    },
  };
});

export interface ICustomMenuItem {
  option: IOption;
  isCheckbox?: boolean;
  handleOption: () => void;
  sx?: SxProps;
  selected?: boolean;
  selectedValue: string;
  isDisabled?: boolean;
}

const CustomMenuItem = ({
  option,
  isCheckbox,
  handleOption,
  selected,
  selectedValue,
  isDisabled,
  sx,
}: ICustomMenuItem) => {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      handleOption();
    }
  };

  const theme = useTheme();
  return (
    <StyledMenuItem key={option.id} value={option.value} sx={sx} onKeyDown={handleKeyDown}>
      <RadioGroup value={selectedValue}>
        <FormControlLabel
          control={
            isCheckbox ? (
              <StyledBox selected={selected as boolean} isDisabled={isDisabled as boolean}>
                <Checkbox
                  checked={selected}
                  onClick={handleOption}
                  value={option.id}
                  disabled={isDisabled}
                  icon={
                    <Iconify
                      icon={'system-uicons:checkbox-empty'}
                      sx={{
                        width: 20,
                        height: 20,
                        color: theme.newPalette.grey[70],
                        borderRadius: theme.spacing(0.5),
                        '& path': {
                          fill: isDisabled
                            ? theme.newPalette.surface[92]
                            : theme.newPalette.common.white,
                        },
                        '&:focus': {
                          borderColor: theme.newPalette.blue[60],
                        },
                      }}
                    />
                  }
                  checkedIcon={
                    <Iconify
                      icon={'bx:check'}
                      sx={{
                        margin: theme.spacing(0.25),
                        width: 15,
                        height: 15,
                        color: isDisabled
                          ? theme.newPalette.grey[70]
                          : theme.newPalette.common.white,
                        border: isDisabled
                          ? `1px solid ${theme.newPalette.grey[70]}`
                          : `1px solid ${theme.newPalette.blue[40]}`,
                        borderRadius: theme.spacing(0.3),
                        backgroundColor: isDisabled
                          ? theme.newPalette.surface[92]
                          : theme.newPalette.blue[60],
                        '&:focus': {
                          borderColor: theme.newPalette.blue[60],
                        },
                      }}
                    />
                  }
                />
              </StyledBox>
            ) : (
              <StyledRadio
                sx={{
                  '&:hover': { backgroundColor: 'transparent' },
                  '&:after': { transform: 'scale(0.7)' },
                }}
                checked={selected}
                onClick={handleOption}
                value={option.id}
              />
            )
          }
          label={
            isCheckbox ? (
              option.name
            ) : (
              <CustomChip
                label={option.name}
                sx={{
                  color: option.color,
                  backgroundColor: option.backgroundColor,
                  padding: '1px',
                  marginLeft: '6px',
                }}
              />
            )
          }
        />
      </RadioGroup>
    </StyledMenuItem>
  );
};

export default CustomMenuItem;
