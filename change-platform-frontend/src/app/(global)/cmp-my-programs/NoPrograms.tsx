'use-client';

// next
import Image from 'next/image';

// @mui
import { Stack, styled, Typography, useTheme } from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import { FilledButton } from 'src/stories/components/Button';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// static
import { noProgramsLabels } from 'src/_cmp_static';

// auth
import { OrganizationEditorAccess, ProgramViewerAccess } from 'src/auth/role-access-groups';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';

const StyledTypography = styled(Typography)(({ theme }) => ({
  color: theme.palette.grey[450],
  ...theme.typography.formSectionTitle,
  fontWeight: theme.typography.fontFamily,
}));

const NoPrograms = () => {
  const theme = useTheme();
  const { handleEmailClick } = useContactSupport();

  return (
    <Stack
      p={8}
      direction="column"
      justifyContent="center"
      alignItems="center"
      sx={{ background: theme.palette.grey[75], borderRadius: theme.spacing(4), width: '100%' }}
    >
      <Image
        priority
        src={'/assets/icons/programs/no-project.svg'}
        alt="No programs"
        width={100}
        height={100}
      />
      <Typography
        sx={{
          color: theme.palette.grey[450],
          ...theme.typography.headlineSection,
        }}
      >
        {noProgramsLabels?.header}
      </Typography>

      {/* only show this to program editor roles */}
      <RoleBasedGuard allowedRoles={OrganizationEditorAccess}>
        <Stack rowGap={4} alignItems="center" justifyContent="center">
          <StyledTypography>{noProgramsLabels?.subHeader}</StyledTypography>
          <FilledButton
            link={`${PATH_PAGE.createNewProgram}`}
            icon={'ep:plus'}
            sx={{ textTransform: 'none' }}
          >
            {noProgramsLabels?.createProgram}
          </FilledButton>
        </Stack>
      </RoleBasedGuard>
      {/* only show this to view-only roles */}
      <RoleBasedGuard allowedRoles={ProgramViewerAccess}>
        <Stack rowGap={4} alignItems="center" justifyContent="center">
          <StyledTypography>{noProgramsLabels?.createProgramNoAccess}</StyledTypography>
          <FilledButton
            aria-label={noProgramsLabels?.ariaLabel}
            onClick={handleEmailClick}
            sx={{ textTransform: 'none' }}
          >
            {noProgramsLabels?.contactSupport}
          </FilledButton>
        </Stack>
      </RoleBasedGuard>
    </Stack>
  );
};

export default NoPrograms;
