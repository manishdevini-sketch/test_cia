'use client';

// react
import React, { useState, useEffect } from 'react';

// mui
import { Box, Stack, SxProps, useTheme } from '@mui/material';

// components
import RowItemLabel from '@/stories/components/DetailsRowItemScrollable/RowItemLabel';
import RowItemDetail from '@/stories/components/DetailsRowItemScrollable/RowItemDetail';
import ScrollableBox from '@/stories/components/SingleFilterDropdown/ScrollableBox';

// types
import { IPill } from '@/stories/components/Display/Pill';

// icon
import EmptyPlaceholderIcon from 'src/icons/emptyPlaceholderIcon';

export interface IRowItemDetail {
  label: string;
  pill: IPill | null;
}

interface Props {
  label: string;
  items: IRowItemDetail[][] | undefined;
  isLoading: boolean;
  sx?: SxProps;
  sxItemLabelBoxProps?: SxProps;
}

const DetailsRowItemScrollable = ({
  label,
  items = [],
  sx,
  isLoading = false,
  sxItemLabelBoxProps,
}: Props) => {
  const theme = useTheme();
  const [itemForShg, setItemForShg] = useState(false);

  useEffect(() => {
    if (items.length) {
      setItemForShg(true);
    }
  }, [items.length]);

  return (
    <Stack direction={'row'} sx={{ ...sx }}>
      <Box
        sx={{
          width: {
            md: theme.spacing(40),
            xs: theme.spacing(40),
            xl: theme.spacing(54),
            lg: theme.spacing(47.9),
            sm: theme.spacing(40),
          },
          ...sxItemLabelBoxProps,
        }}
      >
        <RowItemLabel label={label} count={items.length} />
      </Box>
      {isLoading || !itemForShg ? (
        <Box sx={{ mt: theme.spacing(4), paddingLeft: '10px' }}>
          <EmptyPlaceholderIcon />
        </Box>
      ) : (
        <ScrollableBox
          sx={{
            flex: 1,
            height: 'auto',
            maxHeight: 500,
            borderRadius: 0,
            scrollbarColor: `${theme.newPalette.surface[82]} transparent`,
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'thin',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {items.map((item, index) => (
            <RowItemDetail
              // eslint-disable-next-line react/no-array-index-key
              key={`${label}-row-item-detail-${index}`}
              item={item}
              parentIndex={index}
              columnSx={{
                minHeight: 'fit-content',
                backgroundColor:
                  index % 2 === 0 ? theme.newPalette.common.white : theme.newPalette.surface[97],
              }}
            />
          ))}
        </ScrollableBox>
      )}
    </Stack>
  );
};

export default DetailsRowItemScrollable;
