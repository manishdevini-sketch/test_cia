'use client';

// react
import { ReactNode } from 'react';

// @mui
import { Box, Paper, SxProps, Typography, useTheme } from '@mui/material';

// components
import Image from 'next/image';
import { OutlinedButton } from 'src/stories/components/Button';

export interface IBulkUploadCardData {
  id: string;
  title: string | ReactNode;
  description: string | ReactNode;
  icon: string;
  link: string;
  actionButtonTitle: string;
}

interface IBulkUploadCardProps {
  cardData: IBulkUploadCardData;
  sx?: SxProps;
}

export default function BulkUploadCard({ cardData, sx }: IBulkUploadCardProps) {
  const { title, description, icon, link, actionButtonTitle } = cardData;
  const theme = useTheme();

  const downloadTemplateClicked = () => {
    console.log('clicked download template', link);
  };

  return (
    <Paper
      sx={{
        flex: '1 1 33%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'left',
        p: 4,
        borderRadius: theme.newPalette.borderRadius.cardBorderRadius,
        backgroundColor: theme.newPalette.surface[96],
        height: 'auto',
        rowGap: 2,
        ...sx,
      }}
    >
      <Box>
        <Image src={icon} alt="React Image" width={40} height={40} />
      </Box>
      <Box
        className="upperbox"
        sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'flex-start',
          gap: 1,
        }}
      >
        <Typography
          component="p"
          sx={{ ...theme.newTypography.title.h3, color: theme.newPalette.primary.text }}
        >
          {title}
        </Typography>
      </Box>
      <Box className="midbox">
        <Typography
          component="p"
          sx={{
            mt: 0.5,
            ...theme.newTypography.body.regular.m,
            color: theme.newPalette.primary.text,
          }}
        >
          {description}
        </Typography>
      </Box>
      <Box
        className="lowerbox"
        sx={{ mt: 6, display: 'flex', alignItems: 'right', justifyContent: 'right' }}
      >
        {actionButtonTitle.length > 0 && (
          <OutlinedButton size="small" onClick={downloadTemplateClicked}>
            {actionButtonTitle}
          </OutlinedButton>
        )}
      </Box>
    </Paper>
  );
}
