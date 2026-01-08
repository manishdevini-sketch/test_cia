// @mui
import { Divider, Grid, Stack, styled, Typography } from '@mui/material';

// react
import { ReactNode } from 'react';

import DOMPurify from 'dompurify';

export type StakeholderGroupAssociationModalHeaderProps = {
  leftHeading: string;
  rightHeading: string;
  leftDescription: ReactNode | string;
  rightDescription: ReactNode | string;
};

const StyledDivider = styled(Divider)(({ theme }) => ({
  height: '100%',
  borderColor: theme.newPalette.neutrals[70],
  width: '1px',
  // Ensure that divider is centered
  margin: '0 auto',
}));

const CenteredGrid = styled(Grid)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

const Wrapper = styled(Grid)(({ theme }) => ({
  padding: theme.spacing(3),
}));

const ModalHeader = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.title.h4,
}));

const ModalDescription = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.title.h5,
  // Override to maintain consistency with Figma design
  fontWeight: 400,
}));

const StakeholderGroupAssociationModalHeader = ({
  leftHeading,
  rightHeading,
  leftDescription,
  rightDescription,
}: StakeholderGroupAssociationModalHeaderProps) => (
  <Wrapper container spacing={2}>
    <Grid item xs={5.5}>
      <Stack rowGap={2}>
        <ModalHeader>{leftHeading}</ModalHeader>
        <ModalDescription
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(typeof leftDescription === 'string' ? leftDescription : ''),
          }}
        />
      </Stack>
    </Grid>
    <CenteredGrid item xs={1}>
      <StyledDivider orientation="vertical" flexItem variant="middle" />
    </CenteredGrid>
    <Grid item xs={5.5}>
      <Stack rowGap={2}>
        <ModalHeader>{rightHeading}</ModalHeader>
        <ModalDescription
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(
              typeof rightDescription === 'string' ? rightDescription : ''
            ),
          }}
        />
      </Stack>
    </Grid>
  </Wrapper>
);

export default StakeholderGroupAssociationModalHeader;
