// react
import React from 'react';

// next
import Image from 'next/image';

// @mui
import { Grid, Box, Typography, SxProps, useTheme } from '@mui/material';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// components
import { FilledButton } from 'src/stories/components/Button';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// auth
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { ProgramEditorAccess, ProjectViewerAccess } from 'src/auth/role-access-groups';

// static
import { noProjectsLabels } from 'src/_cmp_static';

interface INoProjects {
  programId: string;
  isMegaMenu?: boolean;
  toggleDrawer?: () => void;
  sx?: SxProps;
}

const NoProjects = ({ programId, isMegaMenu = false, toggleDrawer, sx }: INoProjects) => {
  const { handleEmailClick } = useContactSupport();

  const theme = useTheme();
  return (
    <Grid
      container
      sx={{
        display: 'flex',
        flexFlow: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing(8),
        borderRadius: theme.spacing(4),
        background: theme.palette.grey[75],
        ...sx,
      }}
    >
      <Image
        priority
        src={'/assets/icons/programs/no-project.svg'}
        alt={noProjectsLabels.imageLabel}
        width={100}
        height={isMegaMenu ? 80 : 126}
      />
      <Typography
        variant="body1"
        component="p"
        sx={{
          color: theme.palette.cmp.darkGrey,
          fontSize: theme.spacing(4),
          lineHeight: '44px',
          textAlign: 'center',
        }}
      >
        {noProjectsLabels.header}
      </Typography>

      {/* only show this to program editor roles */}
      <RoleBasedGuard allowedRoles={ProgramEditorAccess}>
        <Typography
          variant="body2"
          component="p"
          sx={{
            color: theme.palette.cmp.darkGrey,
            fontSize: theme.spacing(2.25),
            lineHeight: theme.spacing(4),
          }}
        >
          {noProjectsLabels.setUpFirstProject}
        </Typography>
        <Box sx={{ marginTop: theme.spacing(4) }}>
          <FilledButton
            link={`${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.createNewProject}`}
            icon={'ep:plus'}
            size={isMegaMenu ? 'small' : 'medium'}
            onClick={() => toggleDrawer?.()}
            sx={{ textTransform: 'none' }}
          >
            {noProjectsLabels.createProject}
          </FilledButton>
        </Box>
      </RoleBasedGuard>
      {/* only show this to view-only roles */}
      <RoleBasedGuard allowedRoles={ProjectViewerAccess}>
        <Typography
          variant="body2"
          component="p"
          sx={{
            color: theme.palette.cmp.darkGrey,
            fontSize: '18px',
            lineHeight: theme.spacing(4),
          }}
        >
          {noProjectsLabels.createProjectNoAccess}
        </Typography>
        <Box sx={{ marginTop: theme.spacing(4) }}>
          <FilledButton
            onClick={handleEmailClick}
            sx={{ textTransform: 'none' }}
            aria-label={noProjectsLabels.contactSupportLabel}
          >
            {noProjectsLabels.contactSupport}
          </FilledButton>
        </Box>
      </RoleBasedGuard>
    </Grid>
  );
};

export default NoProjects;
