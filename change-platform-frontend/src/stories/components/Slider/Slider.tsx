'use client';

// react
import React from 'react';

// mui
import {
  Slider as MuiSlider,
  SliderProps,
  Stack,
  styled,
  SxProps,
  Typography,
} from '@mui/material';

interface ISliderData {
  value: number;
  label: string;
}

export interface ISlider {
  sliderData?: ISliderData[];
  value: number;
  handleChange: (event: Event, newValue: number | number[]) => void;
  minValue: number;
  maxValue: number;
  steps: number;
  marks?: boolean;
  valueLabelFormat?: (val: number) => React.ReactNode;
  isCustomSlider: boolean;
  sx?: SxProps;
  sliderSx?: SxProps;
}

interface StyledSliderProps extends SliderProps {
  isBoolean: boolean;
}

export const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.graph.label.axis.s,
  color: theme.newPalette.common.black,
  lineHeight: '140%',
}));

const StyledSlider = styled(MuiSlider, {
  shouldForwardProp: (prop) => prop !== 'isBoolean',
})<StyledSliderProps>(({ theme, isBoolean }) => ({
  width: 337,
  color: theme.newPalette.primary.main,
  height: 8.44,
  padding: theme.spacing(1.875, 0),
  boxShadow: 'none',
  borderRadius: 32,
  margin: 0,
  '& .MuiSlider-thumb': {
    height: 19,
    width: 16.38,
    backgroundColor: theme.newPalette.primary.main,
    boxShadow: 'none',
    '&:focus, &:hover, &.Mui-active': {
      boxShadow: 'none',
      '@media (hover: none)': {
        boxShadow: theme.palette.grey[1950],
      },
    },
    '&:before': {
      boxShadow: 'none',
    },
    '&:after': {
      boxShadow: 'none',
    },
    border: `2px solid ${theme.newPalette.common.white}`,
    boxSizing: 'border-box',
    '&.Mui-focusVisible': {
      boxShadow: 'none',
    },
  },
  '& .MuiSlider-valueLabel': {
    display: 'flex',
    padding: theme.spacing(0.5, 1),
    flexDirection: 'column',
    top: -2,
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: theme.newPalette.common.white,
    color: theme.newPalette.neutrals[20],
    borderRadius: theme.spacing(0.5),
    fontWeight: theme.newTypography.fontWeightMedium,
    ...theme.newTypography.label.regular.s,
  },
  '& .MuiSlider-markLabel': {
    width: isBoolean ? 'auto' : 4,
    height: isBoolean ? 'auto' : 4,
    flexShrink: 0,
    background: theme.palette.grey[1950],
    borderRadius: isBoolean ? 0 : 2,
    color: isBoolean ? theme.newPalette.neutrals[20] : 'transparent',
  },
  '& .MuiSlider-markLabelActive': {
    background: theme.newPalette.primary.main,
  },
  '& .MuiSlider-track': {
    border: 'none',
    height: 12,
  },
  '& .MuiSlider-rail': {
    backgroundColor: theme.palette.grey[1950],
    height: 12,
    opacity: 1,
  },
  '& .MuiSlider-mark': {
    height: 12,
    color: theme.newPalette.common.white,
  },
  ...theme.applyStyles('dark', {
    color: theme.newPalette.primary.main,
  }),
}));

export default function Slider({
  sliderData,
  marks,
  value,
  handleChange,
  minValue,
  maxValue,
  steps,
  valueLabelFormat,
  isCustomSlider,
  sx,
  sliderSx,
}: ISlider) {
  return (
    <Stack sx={{ ...sx }}>
      <StyledSlider
        value={value}
        onChange={handleChange}
        step={steps}
        marks={marks || sliderData}
        min={minValue}
        max={maxValue}
        valueLabelDisplay="auto"
        valueLabelFormat={valueLabelFormat || ((val) => val)}
        track="normal"
        isBoolean={!isCustomSlider}
        sx={{ ...sliderSx }}
      />
      <Stack justifyContent="space-between" alignItems="center" direction="row">
        {isCustomSlider &&
          sliderData &&
          sliderData?.map((data) => (
            <StyledTypography key={`label-${data.value}`}>{data.label}</StyledTypography>
          ))}
      </Stack>
    </Stack>
  );
}
