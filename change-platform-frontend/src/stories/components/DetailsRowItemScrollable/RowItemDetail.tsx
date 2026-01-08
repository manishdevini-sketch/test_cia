'use client';

// mui
import { Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { Pill } from '@/stories/components/Display';

// types
import { IRowItemDetail } from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

// icon
import EmptyPlaceholderIcon from 'src/icons/emptyPlaceholderIcon';

interface Props {
  item: IRowItemDetail[];
  parentIndex: number;
  sx?: SxProps;
  columnSx?: SxProps;
}

const RowItemDetail = ({ item, parentIndex, sx, columnSx }: Props) => {
  const theme = useTheme();
  return (
    <Stack
      id="#rowItemDetail"
      direction={'row'}
      sx={{
        height: 'fit-content',
        alignItems: 'start',

        '#column': {
          p: theme.spacing(1.5, 0.75, 1.5, 1.5),
          width: '240px',

          '&:not(:last-child)': {
            flex: '0 0 15rem',
          },
          '&:last-child': {
            flex: '1 1 auto',
            mr: theme.spacing(4.5),
          },
        },
        backgroundColor:
          parentIndex % 2 === 0 ? theme.newPalette.common.white : theme.newPalette.surface[97],
        flexWrap: 'nowrap',
        ...sx,
      }}
    >
      {item.map((obj: IRowItemDetail) => (
        <Stack
          id="column"
          justifyContent={'center'}
          key={`row-item-detail-${parentIndex}-column-${obj.label}`}
          rowGap={1}
          sx={{
            height: '100%',
            gap: theme.spacing(0.5),
            padding: theme.spacing(1.5, 1.5),
            '&:first-child': {
              gap: theme.spacing(0.5),
            },
            '&:last-child': {
              pr: theme.spacing(3.5),
            },
            ...columnSx,
          }}
        >
          <Typography sx={{ ...theme.newTypography.label.medium.s }}>{obj.label}</Typography>
          <Stack
            direction="row"
            flexWrap="wrap"
            gap={1}
            sx={{
              scrollbarColor: `${theme.newPalette.surface[82]} transparent`,
              overflowY: (obj?.pill?.label?.length ?? 0) > 4 ? 'auto' : 'hidden',
              overflowX: 'hidden',
              scrollbarWidth: 'thin',
            }}
          >
            {obj.pill === null ? (
              <EmptyPlaceholderIcon />
            ) : obj?.pill?.label && Array.isArray(obj?.pill?.label) ? (
              obj?.pill?.label.map((val) => (
                <Pill
                  key={val}
                  label={val}
                  pillColor={obj.pill?.pillColor}
                  textColor={obj.pill?.textColor}
                  sx={{
                    maxWidth: '195px',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    padding: theme.spacing(0.75, 1.5),
                  }}
                />
              ))
            ) : (
              <EmptyPlaceholderIcon />
            )}
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
};

export default RowItemDetail;
