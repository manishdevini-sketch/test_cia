'use client';

// react
import { useState } from 'react';

// mui
import { Box, FormControlLabel, FormGroup, List, ListItem, Stack, useTheme } from '@mui/material';

// components
import CheckboxItem from 'src/stories/components/SingleFilterDropdown/CheckboxItem';
import ScrollableBox from 'src/stories/components/SingleFilterDropdown/ScrollableBox';
import SearchField from 'src/stories/components/SingleFilterDropdown/SearchField';
import { FilledButton, OutlinedButton } from 'src/stories/components/Button';
import { Tooltip } from '@/stories/components/Tooltip';

// types
import type { Item } from 'src/stories/components/SingleFilterDropdown/SingleFilterDropdown';

// static data
import { orgFilterSelector } from 'src/_cmp_static';

const MAX_CHARACTER_LIMIT = 79;

interface SingleFilterDropdownElementProps<T> {
  title?: string;
  list: Item<T>[];
  onClick: () => void;
  onClear: () => void;
  onSearch: (e) => void;
  onSelect: (item: Item<T>) => void;
  rightAlignment: boolean;
}

const SingleFilterDropdownElement = <T,>({
  title,
  list,
  onClick,
  onClear,
  onSearch,
  onSelect,
  rightAlignment,
}: SingleFilterDropdownElementProps<T>) => {
  const theme = useTheme();
  const [focusedItemId, setFocusedItemId] = useState<string | null>(null);

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.grey[350],
        position: 'absolute',
        padding: theme.spacing(2.5),
        width: '430px',
        borderRadius: theme.shape.borderRadius / 6,
        zIndex: 13,
        ...(rightAlignment
          ? {
              right: 0,
              borderTopRightRadius: 0,
            }
          : {
              borderTopLeftRadius: 0,
            }),
        boxShadow: '0px 8px 12px 0px rgba(0, 0, 0, 0.08)',
      }}
    >
      <SearchField onChange={onSearch} title={title || ''} />
      <ScrollableBox
        sx={{
          marginTop: theme.spacing(2.625),
          ...(list.length === 0 && {
            color: theme.palette.grey[1500],
            padding: theme.spacing(2.5, 3.4375),
            '& .MuiBox-root': {
              overflowY: 'hidden',
            },
          }),
          overflow: 'auto',
          height: '336px',
          ...theme.typography.checkboxLabel,
          '&::-webkit-scrollbar': {
            width: 8,
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: theme.newPalette.neutrals[50],
            borderRadius: 4,
          },
        }}
      >
        {list.length === 0 ? (
          'No matches found.'
        ) : (
          <List sx={{ m: theme.spacing(2, 1), p: 0 }}>
            <FormGroup>
              <Stack gap={0.5}>
                {list.map((item) => {
                  const formControlLabel = (
                    <FormControlLabel
                      sx={{
                        ...theme.typography.checkboxLabel,
                        color: theme.palette.cmp.metricsTextGrey,
                        m: 0,
                        '.MuiFormControlLabel-label': {
                          display: '-webkit-box',
                          WebkitBoxOrient: 'vertical',
                          WebkitLineClamp: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        },
                      }}
                      control={
                        <CheckboxItem
                          item={item}
                          onChange={onSelect}
                          onFocus={() => setFocusedItemId(item.id)}
                          onBlur={() => setFocusedItemId(null)}
                        />
                      }
                      label={item.name}
                    />
                  );

                  return (
                    <ListItem
                      // tabIndex={0}
                      key={item.id}
                      sx={{
                        p: theme.spacing(13 / 16, 1.5),
                        ':hover, &.Mui-focusVisible, :focus': {
                          outline: 'none',
                        },
                        borderRadius: theme.shape.borderRadius / 16,
                        ...(item.selected && {
                          backgroundColor: theme.palette.cmp.itemSelectedColor,
                        }),
                        ...(focusedItemId === item.id && {
                          backgroundColor: theme.newPalette.surface[92],
                        }),
                      }}
                      onMouseEnter={() => setFocusedItemId(item.id)}
                      onMouseLeave={() => setFocusedItemId(null)}
                    >
                      <div>
                        {item?.name?.length > MAX_CHARACTER_LIMIT ? (
                          <Tooltip
                            title={item.name}
                            filteredPlacement="top-start"
                            arrow
                            size="small"
                          >
                            {formControlLabel}
                          </Tooltip>
                        ) : (
                          formControlLabel
                        )}
                      </div>
                    </ListItem>
                  );
                })}
              </Stack>
            </FormGroup>
          </List>
        )}
      </ScrollableBox>
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
          mt: theme.spacing(3),
        }}
      >
        <OutlinedButton
          size={'small'}
          icon={'ic:baseline-refresh'}
          onClick={onClear}
          aria-label={orgFilterSelector.clearSelections}
          sx={{ border: 'none', textTransform: 'none' }}
        >
          Clear all selections
        </OutlinedButton>
        <FilledButton
          size={'small'}
          sx={{ width: '127px', textTransform: 'none' }}
          onClick={onClick}
          aria-label={orgFilterSelector.showResults}
        >
          Show results
        </FilledButton>
      </Stack>
    </Box>
  );
};

export default SingleFilterDropdownElement;
