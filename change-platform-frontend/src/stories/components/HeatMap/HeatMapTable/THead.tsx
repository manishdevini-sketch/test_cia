import {
  IconButton,
  Stack,
  TableHead,
  TableRow,
  TableCell,
  Typography,
  SxProps,
  useTheme,
} from '@mui/material';

// icons
import SortIcon from 'src/icons/sortIcon';

// components
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';

export interface ITHead {
  label: string;
  labels: string[];
  tooltip?: string;
  onLabelClick?: () => void;
}

interface IProps {
  sx?: SxProps;
  values: ITHead[];
  sortIconColors?: string[];
  numberOfCols: number;
  labelStyles?: {
    last?: SxProps;
    default?: SxProps;
  };
}

export default function THead({ values, sortIconColors, numberOfCols, sx, labelStyles }: IProps) {
  const sizeOfCells = (numberOfLabels: number, roundUp: boolean = false): number =>
    roundUp ? Math.ceil(numberOfCols / numberOfLabels) : numberOfCols / numberOfLabels;

  const theme = useTheme();

  return (
    <TableHead
      sx={{
        ...sx,
        '& tr': {
          '& th': {
            boxShadow: 'none !important',
          },
        },
      }}
    >
      {values.map((e, valueIndex) => (
        <TableRow
          key={e.label}
          sx={{
            pb: 1,
            '& th': {
              backgroundColor: 'inherit',
            },
          }}
        >
          <TableCell
            sx={{
              pt: 1.25,
              pb: 1.25,
              px: 1.25,
              '&:first-of-type': {
                pl: 0,
                borderRadius: '0',
              },
            }}
          >
            {e.label && (
              <Stack direction="row" alignItems="center">
                <Typography
                  sx={{
                    ...theme.newTypography.label.medium.m,
                    display: 'block',
                    color: theme.newPalette.neutrals[30],
                  }}
                >
                  {`${e.label}`}
                </Typography>
                {e.onLabelClick && (
                  <Tooltip title={e.tooltip} enterNextDelay={500}>
                    <IconButton
                      sx={{ '&:hover': { backgroundColor: 'transparent' } }}
                      onClick={e.onLabelClick}
                    >
                      <SortIcon colors={sortIconColors} />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            )}
          </TableCell>
          {e.labels.map((label, index, array) => (
            <TableCell
              align="center"
              sx={{
                pt: 1.25,
                pb: 1.25,
                px: 1.25,
                borderLeft: () =>
                  index === Math.floor(array.length / 2)
                    ? `1px solid ${theme.newPalette.neutrals[80]}`
                    : 'none',
                borderBottom: () => `1px solid ${theme.newPalette.neutrals[80]}`,
                '&:last-of-type': {
                  pr: 1.25,
                },
              }}
              key={label}
              colSpan={
                index === array.length - 1
                  ? sizeOfCells(array.length, true)
                  : sizeOfCells(array.length)
              }
            >
              <Typography
                sx={{
                  ...theme.newTypography.caption.regular,
                  ...{ color: () => theme.newPalette.neutrals[30] },
                  ...(valueIndex === values.length - 1
                    ? {
                        display: 'block',
                        ...labelStyles?.last,
                      }
                    : {
                        display: 'block',
                        fontSize: theme.newTypography.label.semibold.m.fontSize,
                        fontWeight: theme.newTypography.label.semibold.m.fontWeight,
                        lineHeight: theme.newTypography.label.semibold.m.lineHeight,
                        ...labelStyles?.default,
                      }),
                }}
              >
                {label}
              </Typography>
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableHead>
  );
}
