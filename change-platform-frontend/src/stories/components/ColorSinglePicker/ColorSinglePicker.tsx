'use client';

// @mui
import { Box, Radio, RadioGroup, BoxProps, RadioGroupProps, useTheme, alpha } from '@mui/material';

// react
import { useState } from 'react';

// components
import { Iconify } from 'src/stories/components/Iconify';

// ----------------------------------------------------------------------

interface Props extends RadioGroupProps {
  colors: string[];
}

export default function ColorSinglePicker({ colors, ...other }: Props) {
  const theme = useTheme();
  const [mouseEvent, setMouseEvent] = useState(false);

  return (
    <RadioGroup
      row
      {...other}
      onKeyDown={() => {
        setMouseEvent(false);
      }}
      onMouseEnter={() => {
        setMouseEvent(true);
      }}
      sx={[
        !mouseEvent && {
          ':focus-within': theme.accessibility.focusVisible(
            undefined,
            '4px',
            theme.shape.borderRadius
          ),
        },
      ]}
    >
      {colors.map((color) => {
        const isWhite = color === '#FFFFFF' || color === '#FFF' || color === 'white';

        return (
          <Radio
            key={color}
            value={color}
            color="default"
            icon={
              <IconColor
                sx={{
                  ...(isWhite && {
                    border: `solid 1px ${alpha(theme.newPalette.grey[60], 0.24)}`,
                    '& svg': { color: alpha(theme.newPalette.grey[60], 0.24) },
                  }),
                }}
              />
            }
            checkedIcon={
              <IconColor
                sx={{
                  transform: 'scale(1.4)',
                  '&:before': {
                    opacity: 0.48,
                    width: '100%',
                    content: "''",
                    height: '100%',
                    borderRadius: '50%',
                    position: 'absolute',
                    boxShadow: '4px 4px 8px 0 currentColor',
                  },
                  '& svg': { height: 12, color: theme.newPalette.common.white },
                  ...(isWhite && {
                    border: `solid 1px ${alpha(theme.newPalette.grey[60], 0.24)}`,
                    boxShadow: `4px 4px 8px 0 ${alpha(theme.newPalette.grey[60], 0.24)}`,
                  }),
                }}
              />
            }
            sx={{
              color,
              '&:hover': { opacity: 0.72 },
            }}
          />
        );
      })}
    </RadioGroup>
  );
}

// ----------------------------------------------------------------------

export function IconColor({ sx, ...other }: BoxProps) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        width: 20,
        height: 20,
        display: 'flex',
        borderRadius: '50%',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'currentColor',
        transition: theme.transitions.create('all', {
          duration: theme.transitions.duration.shortest,
        }),
        ...sx,
      }}
      {...other}
    >
      <Iconify icon={'eva:checkmark-fill'} />
    </Box>
  );
}
