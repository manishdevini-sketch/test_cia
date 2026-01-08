'use client';

// react
import React from 'react';
// mui
import { Box, styled, useTheme, SxProps, CircularProgress, Typography } from '@mui/material';
// components
import { OutlinedButton } from 'src/stories/components/Button';

export const NoDataBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing(8, 7),
  gap: theme.spacing(4),
  minHeight: 79,
  background: theme.newPalette.surface[97],
  borderRadius: theme.spacing(3),
  width: '100%',
}));
export const StyledFilledButton = styled(OutlinedButton)(({ theme }) => ({
  bottom: 0,
  right: 0,
  marginLeft: 0,
  backgroundColor: theme.newPalette.neutrals[20],
  color: theme.newPalette.common.white,
  border: `1px solid ${theme.newPalette.neutrals[20]}`,
  marginRight: theme.spacing(2),
}));
export const StyledOutlinedButton = styled(OutlinedButton)(({ theme }) => ({
  bottom: 0,
  right: 0,
  marginLeft: 0,
  backgroundColor: theme.newPalette.surface[97],
  color: theme.newPalette.texts[20],
  border: `1px solid ${theme.newPalette.neutrals[60]}`,
  marginRight: theme.spacing(2),
}));
export const StyledButtonLink = styled(OutlinedButton)(({ theme }) => ({
  bottom: 0,
  right: 0,
  marginLeft: 0,
  backgroundColor: 'transparent',
  color: theme.newPalette.texts[20],
  fontSize: '16px',
  border: 'transparent',
  padding: 0,
  textDecoration: 'underline',
  '&:hover': {
    backgroundColor: 'transparent',
    color: 'black',
    textDecoration: 'underline',
  },
}));
export interface INoDataMessage {
  programId?: string;
  title: string;
  subTitle?: string;
  isTableLoading?: boolean;
  isFilterDataEmpty?: boolean;
  sx?: SxProps;
  type?: string;
}
export function TableDataLoadingMessage({
  programId,
  title,
  subTitle,
  isTableLoading,
  isFilterDataEmpty,
  sx,
  type,
}: INoDataMessage) {
  const theme = useTheme();
  return (
    <NoDataBox
      sx={{
        paddingX: theme.spacing(41.875),
        paddingTop: theme.spacing(25.375),
        paddingBottom: theme.spacing(32.75),
        ...sx,
      }}
    >
      <Box
        component="section"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          width: '640px',
          alignSelf: 'center',
        }}
        gap={!isFilterDataEmpty ? 2 : 0}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress sx={{ color: '#1976d2' }} />
        </Box>
        <Typography sx={{ textAlign: 'center', fontSize: theme.spacing(3), fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography sx={{ textAlign: 'center', fontSize: theme.spacing(2), fontWeight: 400 }}>
          {subTitle}
        </Typography>
      </Box>
    </NoDataBox>
  );
}
export default TableDataLoadingMessage;
