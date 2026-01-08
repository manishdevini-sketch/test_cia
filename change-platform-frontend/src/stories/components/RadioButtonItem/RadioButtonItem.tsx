// mui
import { FormControlLabel, Grid, Radio, Box, SxProps, useTheme } from '@mui/material';

// react
import { ReactNode } from 'react';

interface RadioButtonItemProps {
  label?: ReactNode;
  isDisabled?: boolean;
  hasError?: boolean;
  size?: 'medium' | 'large';
  onClick?: () => void;
  value?: string;
  checked?: boolean;
  sx?: SxProps;
}

const RadioButtonItem = ({
  label,
  isDisabled,
  hasError = false,
  size,
  checked,
  onClick,
  value,
  sx,
}: RadioButtonItemProps) => {
  const theme = useTheme();

  let labelColor = theme.newPalette.neutrals[20];
  if (isDisabled) {
    labelColor = theme.palette.grey[2050];
  }
  if (hasError) {
    labelColor = theme.newPalette.alert[50];
  }

  const labelSize =
    size === 'large' ? theme.typography.bodyRegularSmallCard : theme.typography.bodyRegularSmall;

  return (
    <Grid
      container
      alignItems="center"
      display="inline-flex"
      sx={{
        columnGap: size === 'large' ? theme.spacing(1) : theme.spacing(0.5),
        ...sx,
      }}
    >
      <FormControlLabel
        sx={{
          margin: '0px',
        }}
        control={
          <Radio
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'column',
              padding: theme.spacing(1),

              '&.Mui-checked': {
                '.MuiSvgIcon-root': {
                  height: size === 'large' ? theme.spacing(3) : theme.spacing(2),
                  width: size === 'large' ? theme.spacing(3) : theme.spacing(2),
                  '&:first-of-type': {
                    stroke: 'white',
                    color: hasError ? theme.newPalette.alert[50] : theme.newPalette.blue[20],
                  },
                  '&:last-of-type': {
                    transform: 'scale(0.7)',
                    color: hasError ? theme.newPalette.alert[50] : theme.newPalette.blue[20],
                  },
                },
              },

              ':not(&.Mui-checked)': {
                '.MuiSvgIcon-root': {
                  height: size === 'large' ? theme.spacing(3) : theme.spacing(2),
                  width: size === 'large' ? theme.spacing(3) : theme.spacing(2),
                  '&:first-of-type': {
                    stroke: 'transparent',
                    color: hasError ? theme.newPalette.alert[50] : theme.newPalette.neutrals[60],
                    border: `${theme.spacing(0.125)}  transparent solid`,
                  },
                  '&:last-of-type': {
                    transform: 'scale(1.65)',
                    color: 'white',
                  },
                },
              },
            }}
          />
        }
        disabled={isDisabled}
        label={undefined}
        checked={checked}
        onClick={onClick}
        value={value}
      />
      <Box
        sx={{
          display: 'inline-flex',
          justifyContent: 'flex-start',
          alignItems: 'center',
          fontFamily: theme.typography.fontFamily,
          paddingTop: theme.spacing(0.25),
          margin: theme.spacing(0.875, 0),
          color: labelColor,
          ...labelSize,
        }}
      >
        {label}
      </Box>
    </Grid>
  );
};

export default RadioButtonItem;
