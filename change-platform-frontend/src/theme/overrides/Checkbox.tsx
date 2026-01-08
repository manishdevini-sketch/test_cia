// mui
import { Theme } from '@mui/material/styles';

// icons
import {
  CheckboxIcon,
  CheckboxCheckedIcon,
  CheckboxIndeterminateIcon,
} from 'src/theme/overrides/CustomIcons';

// ----------------------------------------------------------------------

export default function Checkbox(theme: Theme) {
  return {
    MuiCheckbox: {
      defaultProps: {
        icon: <CheckboxIcon />,
        checkedIcon: <CheckboxCheckedIcon />,
        indeterminateIcon: <CheckboxIndeterminateIcon />,
      },

      styleOverrides: {
        root: {
          '&: hover': {
            backgroundColor: theme.newPalette.surface[95],
            borderRadius: theme.spacing(0.5),
          },
          // Selected
          '&.Mui-checked': {
            svg: {
              backgroundColor: theme.newPalette.blue[50],
              border: `${theme.spacing(0.125)} ${theme.newPalette.blue[20]} solid`,
              borderRadius: theme.spacing(0.25),
              fill: theme.newPalette.common.white,
            },
            '&.Mui-focused': {
              borderRadius: theme.spacing(0.5),
              border: `${theme.spacing(0.125)}  ${theme.newPalette.blue[20]} solid`,
            },
            '&.Mui-disabled': {
              svg: {
                backgroundColor: theme.newPalette.surface[95],
                border: `${theme.spacing(0.125)} ${theme.newPalette.neutrals[70]} solid`,
                color: theme.newPalette.neutrals[70],
                fill: theme.newPalette.neutrals[60],
              },
            },
          },

          // Unselected
          ':not(&.Mui-checked)': {
            svg: {
              backgroundColor: theme.newPalette.common.white,
              border: `${theme.spacing(0.125)} ${theme.newPalette.neutrals[60]} solid`,
              borderRadius: theme.spacing(0.25),
            },
            '&.Mui-focused': {
              backgroundColor: theme.newPalette.common.white,
              borderRadius: theme.spacing(0.5),
              border: `${theme.spacing(0.125)}  ${theme.newPalette.blue[20]} solid`,
            },
            '&.Mui-disabled': {
              svg: {
                backgroundColor: theme.newPalette.surface[95],
                border: `${theme.spacing(0.125)} ${theme.newPalette.neutrals[70]} solid`,
                color: theme.newPalette.neutrals[70],
              },
            },
          },
          '& .MuiSvgIcon-fontSizeMedium': {
            width: 16,
            height: 16,
          },
          '& .MuiSvgIcon-fontSizeLarge': {
            width: 24,
            height: 24,
          },
        },
      },
    },
  };
}
