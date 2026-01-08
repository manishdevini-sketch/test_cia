// react
import { IconifyIcon } from '@iconify/react';

// mui
import { Box, Grid, useTheme } from '@mui/material';

// stories
import {
  NoDataBox,
  StyledFilledButton,
  StyledOutlinedButton,
} from '@/stories/components/NoDataMessage/NoDataMessage';
import { SectionTitle } from '@/stories/components/SectionTitle';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';
import useRoles from 'src/hooks/useRoles';

// auth
import { OrganizationEditorAccess } from 'src/auth/role-access-groups';

// constant
import { supportButton } from 'src/_cmp_static';

type ButtonDetails = {
  buttonTitle: string;
  buttonIcon: IconifyIcon | string;
  buttonLink?: string;
};

type EmptyDataStateProps = {
  title: string;
  subTitle?: string;
  buttonDetails: ButtonDetails;
};

const EmptyDataState = ({ title, subTitle, buttonDetails }: EmptyDataStateProps) => {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const { handleEmailClick } = useContactSupport();

  return (
    <NoDataBox>
      <Box
        component="section"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
        gap={5}
      >
        <SectionTitle
          title={title}
          subtitle={subTitle ?? ''}
          sx={{
            '& .css-zmr5s7': {
              fontSize: theme.newTypography.title.h2,
              color: theme.newPalette.texts[20],
            },
            '& .css-hfx3m1-MuiTypography-root': {
              fontSize: theme.newTypography.title.h4,
              color: theme.newPalette.texts[35],
            },
          }}
        />
        {roleProvidesAccess(OrganizationEditorAccess) ? (
          <Grid item key={buttonDetails.buttonTitle}>
            <Box>
              <StyledFilledButton
                link={buttonDetails?.buttonLink ?? ''}
                size={'small'}
                icon={buttonDetails.buttonIcon}
              >
                {buttonDetails.buttonTitle}
              </StyledFilledButton>
            </Box>
          </Grid>
        ) : (
          <Grid item key={supportButton.buttonTitle}>
            <Box>
              <StyledOutlinedButton onClick={handleEmailClick} size={'small'}>
                {supportButton.buttonTitle}
              </StyledOutlinedButton>
            </Box>
          </Grid>
        )}
      </Box>
    </NoDataBox>
  );
};

export default EmptyDataState;
