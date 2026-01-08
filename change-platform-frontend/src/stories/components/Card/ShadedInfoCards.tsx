'use client';

import React from 'react';

// mui
import { Typography, Paper, useTheme, SxProps, Stack, Box } from '@mui/material';

// components
import Image from 'next/image';

export interface IShadedInfoCards {
  title: string;
  icon: string;
  description: string;
  onClick?: () => void;
  sx?: SxProps;
}

const ShadedInfoCards = ({ title, icon, description, onClick, sx }: IShadedInfoCards) => {
  const theme = useTheme();

  const FormattedDescription = () => {
    const descriptionComponents = description.split('\n').map((line, index) => (
      <Typography
        key={index}
        sx={{
          ...theme.newTypography.label.regular.s,
          color: theme.newPalette.neutrals[30],
          alignItems: 'center',
          wordWrap: 'break-word',
        }}
      >
        {line}
        <br />
      </Typography>
    ));

    return <>{descriptionComponents ?? null}</>;
  };

  return (
    <Paper
      onClick={onClick}
      sx={{
        display: 'flex',
        justifyContent: 'left',
        gap: theme.spacing(1),
        p: theme.spacing(2.5),
        height: '100%',
        borderRadius: theme.newPalette.borderRadius.cardSmallBorderRadius,
        backgroundColor: theme.newPalette.neutrals[90],
        cursor: onClick ? 'pointer' : 'default',
        ...sx,
      }}
    >
      <Stack direction="column">
        {icon ? (
          <Box
            style={{
              paddingBottom: theme.spacing(2.625),
            }}
          >
            <Image src={icon} alt="React Image" width={45} height={45} />
          </Box>
        ) : null}
        <Typography
          sx={{
            ...theme.newTypography.label.medium.l,
            color: theme.newPalette.neutrals[30],
            alignItems: 'center',
            paddingBottom: theme.spacing(0.5),
          }}
        >
          {title}
        </Typography>
        <FormattedDescription />
      </Stack>
    </Paper>
  );
};

export default ShadedInfoCards;
