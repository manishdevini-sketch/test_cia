'use client';

// react
import React from 'react';

// animation
import { motion } from 'framer-motion';

// mui
import { Stack, useTheme } from '@mui/material';

const LoadingAnimation = () => {
  const theme = useTheme();

  return (
    <Stack
      sx={{
        width: '41px',
        height: '20px',
        marginTop: '10px',
        marginBottom: '10px',
        backgroundColor: theme.newPalette.surface[97],
        padding: '6px, 5px',
        overflow: 'hidden',
      }}
      direction={'row'}
    >
      <motion.div
        style={{
          width: '7px',
          height: '7px',
          backgroundColor: theme.newPalette.grey[80],
          borderRadius: theme.spacing(4),
          marginTop: '2px',
          marginRight: '5px',
          position: 'relative',
          top: '5px',
        }}
        animate={{ left: [40, 0, -15] }}
        transition={{
          delay: 0.5,
          duration: 1.0,
          repeat: Infinity,
          repeatType: 'loop',
          repeatDelay: 1,
          ease: [0.4, 0.5, 0.1, 1],
        }}
      />
      <motion.div
        style={{
          width: '7px',
          height: '7px',
          backgroundColor: theme.newPalette.grey[60],
          borderRadius: theme.spacing(4),
          marginTop: '2px',
          marginRight: '5px',
          position: 'relative',
          top: '5px',
        }}
        animate={{ left: [28, 0, -27] }}
        transition={{
          delay: 0.7,
          duration: 1.0,
          repeat: Infinity,
          repeatType: 'loop',
          repeatDelay: 1,
          ease: [0.4, 0.5, 0.1, 1],
        }}
      />
      <motion.div
        style={{
          width: '7px',
          height: '7px',
          backgroundColor: theme.newPalette.grey[30],
          borderRadius: theme.spacing(4),
          marginTop: '2px',
          position: 'relative',
          top: '5px',
        }}
        animate={{ left: [16, 0, -39] }}
        transition={{
          delay: 0.9,
          duration: 1.0,
          repeat: Infinity,
          repeatType: 'loop',
          repeatDelay: 1,
          ease: [0.4, 0.5, 0.1, 1],
        }}
      />
    </Stack>
  );
};

export default LoadingAnimation;
