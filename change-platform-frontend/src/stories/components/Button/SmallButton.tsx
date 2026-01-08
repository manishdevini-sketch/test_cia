import { Button, SxProps, useTheme } from '@mui/material';
import { ReactNode } from 'react';

type ButtonProps = {
  handleClick?: () => void;
  children: ReactNode;
  sx?: SxProps;
};

export function SmallButton({ handleClick, children, sx }: ButtonProps) {
  const theme = useTheme();
  return (
    <Button
      color="inherit"
      size="small"
      onClick={handleClick}
      sx={{
        display: 'inline-block',
        padding: '1px',
        minHeight: 0,
        minWidth: 0,
        '&.MuiButton-root': {
          lineHeight: '0px !important',
          '&:focus-visible': {
            outline: `2px solid ${theme.newPalette.action.focus}`,
            outlineOffset: theme.spacing(1),
          },
        },
        ...sx,
      }}
    >
      {children}
    </Button>
  );
}
