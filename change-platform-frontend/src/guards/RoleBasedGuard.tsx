'use client';

// @mui
import { Container, Typography } from '@mui/material';

// assets
import { ForbiddenIllustration } from 'src/assets';

// types
import { Roles } from 'src/@types/auth';

// components
import { MotionContainer, varBounce } from 'src/components/animate';
import Error from 'src/stories/components/Error/Error';

// framer-motion
import { m } from 'framer-motion';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';
import useRoles from 'src/hooks/useRoles';

// auth
import { ProjectViewerAccess, DefaultAccess } from 'src/auth/role-access-groups';

// ----------------------------------------------------------------------

type RoleBasedGuardProp = {
  // roles that are allowed access
  allowedRoles?: Roles[];
  // false if Forbidden error message is to be shown
  hideForbiddenNoticeText?: boolean;
  // false if Forbidden image is to be shown
  hideForbiddenNoticeImage?: boolean;
  // false if element should be silently hidden
  hideForbiddenNotice?: boolean;
  // wrapped components
  children: React.ReactNode;
};

/**
 * Component level access restriction
 * In general, when restricting component visibility, no message should be shown.
 * This behavior is described by the Hide/Show Principle in the UX guidelines for RBAC.
 *
 * Multiple access groups can be combined with a spread operator: [...ProjectEditorAccess, ...ProgramEditorAccess]
 *
 * example usage: silently hide a button component when a user can edit projects but only view programs
 * <RoleBasedGuard
 *    allowedRoles={[...ProjectEditorAccess, ...ProgramViewerAccess]}
 * >
 *   <OutlinedButton someProp={"value"} >
 *    Edit Item
 *   </OutlinedButton
 * </RoleBasedGuard>
 */
export default function RoleBasedGuard({
  // ProjectViewer is the default level of access
  allowedRoles = ProjectViewerAccess,
  // by default, no restriction messaging will be shown per UX guidelines
  hideForbiddenNoticeText = true,
  hideForbiddenNoticeImage = true,
  hideForbiddenNotice = true,
  children,
}: RoleBasedGuardProp) {
  const { roleProvidesAccess } = useRoles();
  const { handleEmailClick } = useContactSupport();

  // does the user have the required role?
  const hasAccess = roleProvidesAccess(allowedRoles);

  // by default, return without rendering children
  if (!hasAccess && hideForbiddenNotice) {
    // if component is hidden, render nothing
    return <></>;
  }
  if (!hasAccess && !hideForbiddenNotice) {
    // render an error message
    return (
      <Error
        title="Something went wrong, please go back and try again"
        description={
          <span>
            If the error persists, some possible reasons are the page that you were trying to access
            does not exist or you do not have access. Please{' '}
            <a href="#" onClick={handleEmailClick} style={{ textDecoration: 'underline' }}>
              contact support
            </a>{' '}
            or your Accenture person of contact for information.
          </span>
        }
        buttonText="Restart your journey"
      />
    );
  }
  if (!hasAccess && hideForbiddenNotice && !hideForbiddenNoticeImage) {
    // render the legacy error messaging
    return (
      <Container component={MotionContainer} sx={{ textAlign: 'center', my: 5 }}>
        {!hideForbiddenNoticeText && (
          <>
            <m.div variants={varBounce().in}>
              <Typography variant="h3" paragraph>
                Permission Denied
              </Typography>
            </m.div>
            <m.div variants={varBounce().in}>
              <Typography sx={{ color: 'text.secondary' }}>
                You do not have permission to access this page
              </Typography>
            </m.div>
          </>
        )}

        {!hideForbiddenNoticeImage && (
          <m.div variants={varBounce().in}>
            <ForbiddenIllustration sx={{ height: 260, my: { xs: 5, sm: 10 } }} />
          </m.div>
        )}
      </Container>
    );
  }
  // by default, render children
  return <>{children}</>;
}

// Page level access restriction
export const withRoleBasedGuard = (WrappedComponent, allowedRoles = DefaultAccess) =>
  function RoleBasedGuard(props) {
    const { handleEmailClick } = useContactSupport();
    const { roleProvidesAccess } = useRoles();

    // does the user have the required role?
    const roleHasAccess = roleProvidesAccess(allowedRoles);

    if (!roleHasAccess) {
      return (
        <PageLayout title="Permission Denied">
          <Error
            title="Something went wrong, please go back and try again"
            description={
              <span>
                If the error persists, some possible reasons are the page that you were trying to
                access does not exist or you do not have access. Please{' '}
                <a href="#" onClick={handleEmailClick} style={{ textDecoration: 'underline' }}>
                  contact support
                </a>{' '}
                or your Accenture person of contact for information.
              </span>
            }
            buttonText="Restart your journey"
          />
        </PageLayout>
      );
    }

    return <WrappedComponent {...props} />;
  };
