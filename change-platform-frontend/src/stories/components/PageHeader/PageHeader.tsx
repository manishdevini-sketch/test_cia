import { ReactNode } from 'react';

// @mui
import { Grid, Stack, SxProps, Typography, styled } from '@mui/material';

const StyledTitle = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.grey[30],
  ...theme.newTypography.title.h1,
}));

const StyledDescription = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.grey[30],
  ...theme.newTypography.title.h3,
}));

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode | null;
  sx?: SxProps;
  hideDescription?: boolean;
  descriptionSx?: SxProps;
}

export const PageHeader = ({
  title,
  description,
  sx,
  hideDescription,
  descriptionSx,
  ...props
}: PageHeaderProps) => (
  <Grid container {...props}>
    <Grid item xs={9} sx={{ maxWidth: '96%', flexDirection: '85%' }}>
      <Stack direction="column" sx={(theme) => ({ rowGap: theme.spacing(2) })}>
        <StyledTitle sx={{ ...sx }}>{title}</StyledTitle>
        {description && !hideDescription && (
          <Grid item xs={12}>
            <StyledDescription sx={{ ...descriptionSx }}>{description}</StyledDescription>
          </Grid>
        )}
      </Stack>
    </Grid>
  </Grid>
);
