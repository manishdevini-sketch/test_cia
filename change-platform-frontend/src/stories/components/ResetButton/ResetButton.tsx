import React from 'react';
import { Typography, useTheme } from '@mui/material';
import { RESET_FILTER } from 'src/constants/changeImpact';

const ResetButton = ({ onClick }: { onClick: () => void }) => {
  const theme = useTheme();

  return (
    <Typography
      sx={{
        textDecoration: 'underline',
        cursor: 'pointer',
        width: '69px',
        height: '16px',
        top: '249px',
        left: '1298px',
        color: theme.newPalette.neutrals[20],
        ...theme.newTypography.label.medium.s,
        fontFamily: theme.newTypography.fontFamilySecondary,
        lineHeight: '15.6px',
      }}
      onClick={onClick}
    >
      {RESET_FILTER}
    </Typography>
  );
};

export default ResetButton;
