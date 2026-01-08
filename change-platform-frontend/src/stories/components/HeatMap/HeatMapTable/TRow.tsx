import { ReactNode } from 'react';
import { Typography, Box, TableRow, TableCell, SxProps, useTheme } from '@mui/material';
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';

// ----------------------------------------------------------------------

interface IProps {
  sx?: SxProps;
  label: string;
  values: number[];
  colors: string[];
  styles?: {
    cells?: SxProps;
  };
  formatTooltip?: (val: number) => string | ReactNode;
}

export default function TRow({ label, values, colors, formatTooltip, sx, styles }: IProps) {
  const theme = useTheme();
  return (
    <TableRow
      hover
      sx={{
        ...sx,
      }}
    >
      <TableCell sx={{ minWidth: '230px', p: 1, pl: 0, '&:first-of-type': { pl: 0 } }}>
        <Typography sx={{ ...theme.newTypography.label.regular.m, display: 'block' }}>
          {label}
        </Typography>
      </TableCell>
      {colors.map((e, index) => (
        <TableCell
          key={index}
          sx={{
            backgroundColor: e,
            minWidth: '100px',
            position: 'relative',
            border: '0.5px solid transparent',
            ...styles?.cells,
          }}
        >
          <Tooltip title={formatTooltip ? formatTooltip(values[index]) : values[index]}>
            <Box
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                top: 0,
                left: 0,
              }}
            />
          </Tooltip>
        </TableCell>
      ))}
    </TableRow>
  );
}
