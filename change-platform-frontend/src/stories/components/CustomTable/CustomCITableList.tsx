'use client';

// react
import React, { useState } from 'react';

// mui
import { Stack, useTheme, IconButton, Typography, Button, styled } from '@mui/material';

// icon
import ArrowUpIcon from 'src/icons/arrowUpIcon';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import ScrollableBox from 'src/stories/components/SingleFilterDropdown/ScrollableBox';
import { Tooltip } from '@/stories/components/Tooltip';
import { ChangeImpact } from '@/stories/components/EmployeeExperienceDetails/EmployeeExperienceDetails';
import ArrowDownIcon from 'src/icons/arrowDownIcon';

export type CustomCITableListProps = {
  data: any;
  isContentMaximize?: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onClickImpact: (id: string, projId: string | undefined) => void;
  onClickId: (id: string, projId: string | undefined) => void;
  onSort?: (type: string) => void;
};

const TextButton = styled(Button)(({ theme }) => ({
  color: theme.newPalette.texts[35],
  backgroundColor: 'transparent',
  padding: 0,
  minWidth: 0,
  ...theme.newTypography.button.s,
  '&:hover': {
    textDecoration: 'underline',
    backgroundColor: 'transparent',
    color: theme.newPalette.blue[50],
    textUnderlineOffset: 'auto',
    textDecorationThickness: 'auto',
  },
  '&:active': {
    backgroundColor: 'transparent',
    color: theme.newPalette.texts[35],
  },
}));

export const CustomCITableList = ({
  data,
  isContentMaximize = false,
  onClick,
  onClickImpact,
  onClickId,
  onSort,
}: CustomCITableListProps) => {
  const theme = useTheme();
  const [sortedData, setSortedData] = useState(data); // State for sorted data
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc'); // State for sort order

  const MAX_CHARACTER_LIMIT = 25;

  // Function to handle sorting
  const handlesort = () => {
    const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newSortOrder);

    const sorted = [...sortedData].sort((a, b) => {
      if (newSortOrder === 'asc') {
        return a.name.localeCompare(b.name); // Sort A-Z
      }
      return b.name.localeCompare(a.name); // Sort Z-A
    });

    setSortedData(sorted);
  };

  return (
    <Stack
      sx={{
        width: 280,
        backgroundColor: theme.newPalette.surface[97],
        padding: theme.spacing(2),
        borderRadius: '8px',
      }}
    >
      <Stack pb={isContentMaximize ? 1 : 3}>
        <ScrollableBox
          sx={{
            backgroundColor: theme.newPalette.surface[97],
            height: isContentMaximize ? 554 : 344,
            overflowY: 'auto',
            ...theme.typography.checkboxLabel,
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-thumb': {
              background: theme.palette.grey[375],
              borderRadius: theme.spacing(1.25),
              border: `${theme.spacing(0.9)} solid ${theme.palette.grey[375]}`,
              backgroundClip: 'content-box',
            },
            '&::-webkit-scrollbar-track': {
              margin: theme.spacing(1),
            },
          }}
          scrollSx={{
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-thumb': {
              background: theme.palette.grey[375],
              borderRadius: theme.spacing(1.25),
              border: `${theme.spacing(0.9)} solid ${theme.palette.grey[375]}`,
              backgroundClip: 'content-box',
            },
            '&::-webkit-scrollbar-track': {
              margin: theme.spacing(1),
            },
          }}
        >
          <Stack pr={1}>
            <Stack
              direction="row"
              alignItems={'center'}
              sx={{
                padding: theme.spacing(1.5, 0, 1.5, 0),
                borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
              }}
            >
              <Stack
                width={sortedData.length > 7 && !isContentMaximize ? '72.9%' : '70.2%'}
                sx={{
                  color: '#58565D',
                  fontFamily: theme.newTypography.fontFamilySecondary,
                  ...theme.newTypography.label.medium.s,
                }}
              >
                <Stack direction="row" alignItems="center">
                  {'Change impacts'}

                  <IconButton size="small" onClick={handlesort}>
                    {sortOrder === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />}
                  </IconButton>
                </Stack>
              </Stack>

              <Typography
                sx={{
                  color: '#58565D',
                  fontFamily: theme.newTypography.fontFamilySecondary,
                  ...theme.newTypography.label.medium.s,
                }}
              >
                {'ID'}
              </Typography>
            </Stack>

            {sortedData.map((item) => (
              <Stack
                key={item.changeImpactId}
                direction="row"
                sx={{
                  padding: theme.spacing(1.5, 0, 1.5, 0),
                  borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
                }}
              >
                <TextButton
                  onClick={() => onClickImpact(item.changeImpactUId, item?.projectId)}
                  sx={{
                    textAlign: 'left',
                  }}
                >
                  {item.name.length > MAX_CHARACTER_LIMIT ? (
                    <Tooltip title={item.name} filteredPlacement="top-start" arrow size="small">
                      <Typography
                        sx={{
                          textDecoration: 'underline',
                          fontWeight: theme.newTypography.fontWeightRegular,
                          fontFamily: theme.newTypography.fontFamilySecondary,
                          ...theme.newTypography.label.regular.s,
                          width: 150,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.name}
                      </Typography>
                    </Tooltip>
                  ) : (
                    <Typography
                      sx={{
                        textDecoration: 'underline',
                        fontWeight: theme.newTypography.fontWeightRegular,
                        fontFamily: theme.newTypography.fontFamilySecondary,
                        ...theme.newTypography.label.regular.s,
                        width: 150,
                      }}
                    >
                      {item.name}
                    </Typography>
                  )}
                </TextButton>
                <TextButton onClick={() => onClickId(item.changeImpactUId, item?.projectId)}>
                  <Typography
                    sx={{
                      textDecoration: 'underline',
                      fontWeight: theme.newTypography.fontWeightRegular,
                      fontFamily: theme.newTypography.fontFamilySecondary,
                      ...theme.newTypography.label.regular.s,
                      width: 80,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.changeImpactId}
                  </Typography>
                </TextButton>
              </Stack>
            ))}
          </Stack>
        </ScrollableBox>
      </Stack>
      {isContentMaximize && (
        <Stack sx={{ padding: theme.spacing(7.375, 6.5625, 0, 6.5625) }}>
          <OutlinedButton size={'small'} endIcon={'mdi:open-in-new'} onClick={onClick}>
            Review table
          </OutlinedButton>
        </Stack>
      )}
    </Stack>
  );
};
