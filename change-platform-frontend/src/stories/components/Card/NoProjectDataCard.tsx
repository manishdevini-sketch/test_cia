'use client';

import React, { ReactNode } from 'react';

// mui
import { Typography, Paper, useTheme } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';

interface INoProjectDataCard {
  icon?: ReactNode;
  title: string;
  link: string;
  buttonTitle?: string;
  buttonIcon?: string;
}

export const NoProjectDataCard = ({
  icon,
  title,
  buttonTitle,
  buttonIcon,
  link,
}: INoProjectDataCard) => {
  const theme = useTheme();

  return (
    <Paper
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: theme.spacing(4),
        p: 3,
        boxShadow: theme.customShadows.z12,
        borderRadius: theme.newPalette.borderRadius.cardBorderRadius,
        backgroundColor: theme.newPalette.surface[96],
      }}
    >
      {icon}

      <Typography sx={{ ...theme.newTypography.body.regular.l }}>{title}</Typography>

      {buttonTitle && (
        <div style={{ position: 'relative', marginTop: '60px', marginRight: '10px' }}>
          <OutlinedButton
            link={link}
            size={'small'}
            endIcon={buttonIcon}
            sx={{ position: 'absolute', bottom: 0, right: 0 }}
          >
            {buttonTitle}
          </OutlinedButton>
        </div>
      )}
    </Paper>
  );
};

export default NoProjectDataCard;
