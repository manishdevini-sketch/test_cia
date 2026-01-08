'use client';

import React from 'react';

// mui
import { Box, useTheme, Typography, Grid } from '@mui/material';

// components
import { FilledButton } from 'src/stories/components/Button';

// mock
import { emailDraftData } from 'src/_cmp_static';

export interface IEmailDraftProps {
  email?: string;
  onClick?: (prompt: string) => void;
}

const EmailDraft = ({ email, onClick }: IEmailDraftProps) => {
  const theme = useTheme();
  if (!email || email.length === 0) {
    return null;
  }

  const onCardClick = () => {
    onClick?.(emailDraftData.generateButtonPrompt);
  };

  const link = `mailto:?body=${encodeURIComponent(email)}`;

  return (
    <Box>
      <Grid container spacing={1} alignItems="center">
        <Grid item xs={12} marginBottom={2}>
          <Box
            sx={{
              backgroundColor: theme.newPalette.surface[96],
              borderRadius: theme.spacing(2),
              padding: theme.spacing(3),
            }}
          >
            <Typography
              sx={{ fontStyle: 'italic', ...theme.newTypography.body.regular.m }}
            >{`“${email}“`}</Typography>
          </Box>
        </Grid>
        <Grid item>
          <FilledButton
            onClick={onCardClick}
            icon="ic:baseline-replay"
            sx={{
              padding: theme.spacing(2),
              paddingRight: theme.spacing(3),
              alignItems: 'center',
            }}
            iconSx={{
              width: theme.spacing(2.125),
              height: theme.spacing(2.125),
            }}
          >
            <Typography sx={{ ...theme.newTypography.label.regular.l }}>
              {emailDraftData.generateButtonText}
            </Typography>
          </FilledButton>
        </Grid>
        <Grid item>
          <FilledButton
            externalLink={link}
            icon="material-symbols:drafts-outline"
            sx={{
              padding: theme.spacing(2),
              paddingRight: theme.spacing(3),
              alignItems: 'center',
            }}
            iconSx={{
              width: theme.spacing(2.125),
              height: theme.spacing(2.125),
            }}
          >
            <Typography sx={{ ...theme.newTypography.label.regular.l }}>
              {emailDraftData.actionButtonText}
            </Typography>
          </FilledButton>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EmailDraft;
