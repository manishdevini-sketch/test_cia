import { Theme } from '@mui/material/styles';
// ----------------------------------------------------------------------

export default function Radio(theme: Theme) {
  return {
    MuiRadio: {
      styleOverrides: {
        root: {
          // Selected
          '&.Mui-checked': {
            '.MuiSvgIcon-root': {
              height: theme.spacing(2),
              width: theme.spacing(2),

              '&:first-of-type': {
                stroke: 'white',
                color: theme.newPalette.blue[20],
              },
              '&:last-of-type': {
                transform: 'scale(0.7)',
                color: theme.newPalette.blue[20],
              },
            },
            '&:hover': {
              '.MuiSvgIcon-root:first-of-type': {
                stroke: theme.newPalette.surface[95],
              },
              backgroundColor: theme.newPalette.surface[95],
            },
            '&.Mui-focused': {
              border: `${theme.spacing(0.125)}  ${theme.newPalette.blue[50]} solid`,
            },
            '&.Mui-disabled': {
              '.MuiSvgIcon-root': {
                '&:first-of-type': {
                  stroke: 'white',
                  color: theme.newPalette.neutrals[70],
                },
                '&:last-of-type': {
                  transform: 'scale(.7)',
                  color: theme.palette.grey[2050],
                  background: theme.newPalette.surface[92],
                  borderRadius: theme.spacing(4),
                },
              },
            },
          },

          // Unselected
          ':not(&.Mui-checked)': {
            '.MuiSvgIcon-root': {
              height: theme.spacing(2),
              width: theme.spacing(2),
              '&:first-of-type': {
                stroke: 'transparent',
                color: theme.newPalette.neutrals[60],
                border: `${theme.spacing(0.125)}  transparent solid`,
              },
              '&:last-of-type': {
                transform: 'scale(1.65)',
                color: 'white',
              },
            },
            '&:hover': {
              backgroundColor: theme.newPalette.surface[95],
            },
            '&.Mui-focused': {
              border: `${theme.spacing(0.125)}  ${theme.newPalette.blue[50]} solid`,
            },
            '&.Mui-disabled': {
              '.MuiSvgIcon-root': {
                '&:first-of-type': {
                  color: theme.newPalette.neutrals[70],
                  border: `${theme.spacing(0.125)}  transparent solid`,
                },
                '&:last-of-type': {
                  transform: 'scale(1.65)',
                  color: theme.newPalette.surface[92],
                },
              },
            },
          },
          padding: theme.spacing(1),
          svg: {
            fontSize: 24,
            '&[font-size=small]': {
              fontSize: 20,
            },
          },
        },
      },
    },
  };
}
