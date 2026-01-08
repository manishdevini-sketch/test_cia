'use client';

// @mui
import { Button, Stack, Box, SxProps, Typography, useTheme } from '@mui/material';

// components
import { Tooltip } from 'src/stories/components/Tooltip';

type TfilterValue = string | number[];

type TenableFilter = (id: string) => void;
type TdisableFilter = (id: string) => void;

export interface IColorDotFilter {
  id: string;
  code: string;
  tooltip?: string;
  label: string;
  value: TfilterValue;
}

interface IColorDotFilterButton {
  buttonData: IColorDotFilter;
  sx?: SxProps;
}

interface IProps {
  valuesObj?: { [filterId: string]: boolean };
  options?: IColorDotFilter[];
  enableFilter?: TenableFilter;
  disableFilter?: TdisableFilter;
  sx?: SxProps;
  buttonSx?: SxProps;
}

function ColorDotFilterButton({ buttonData, sx }: IColorDotFilterButton) {
  const { label, code, id, tooltip } = buttonData;
  const theme = useTheme();

  return (
    <Tooltip title={tooltip}>
      <Button
        variant="text"
        sx={{
          gap: 0,
          color: 'inherit',
          fontWeight: 'inherit',
          py: 0,
          px: 0,
          '&:hover': {
            backgroundColor: 'transparent',
          },
          ...sx,
        }}
      >
        <Stack direction="column" justifyItems={'center'} display="grid">
          <Typography
            sx={{
              fontWeight: 'Bold',
              pb: theme.spacing(0.5),
              color: theme.newPalette.grey[30],
              ...theme.newTypography.label.regular.s,
            }}
          >
            {label}
          </Typography>
          <Box sx={{ width: 56, height: 6, borderRadius: '2px', backgroundColor: code }} />
        </Stack>
      </Button>
    </Tooltip>
  );
}

export const ColorDotFilter = ({ options, sx, buttonSx }: IProps) => (
  <Stack direction="row" alignItems="center" sx={{ ...sx }}>
    {options?.map((option) => (
      <ColorDotFilterButton key={option.label} buttonData={option} sx={buttonSx} />
    ))}
  </Stack>
);
