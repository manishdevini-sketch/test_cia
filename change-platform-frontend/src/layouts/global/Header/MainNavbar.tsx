/* eslint-disable no-console */

'use client';

// next
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// @mui
import { Box, Button, MenuItem, Stack, SxProps, Typography, styled, useTheme } from '@mui/material';

// components
import { BulkUploadModal } from 'src/stories/components/BulkUploadV2';
import { Iconify } from 'src/stories/components/Iconify';
import { LogoACNandChangeHub } from 'src/stories/components/Logo';

// layouts
import HeaderMenuWithAccount from 'src/layouts/global/HeaderMenuWithAccount';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsBulkUploadOpen, setIsAdminBulkUpload } from 'src/redux/slices/common';
import { setIsMouseEntered } from 'src/redux/slices/mainNavigation';
import { setIsOpenDetails } from 'src/redux/slices/projectNotification';

// msal
import { OrganizationViewerAccess, ProjectEditorAccess } from 'src/auth/role-access-groups';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';

// paths
import { PATH_PAGE } from 'src/routes/paths';

// contexts
import { TopicsEnum, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// config
import config from '@/config';
import { useState } from 'react';
import useBulkUpload from 'src/hooks/backend/useBulkUpload';

// hooks
import useProjectNotification from 'src/hooks/backend/useProjectNotification';

const StyledMenu = styled(MenuItem)(({ theme }) => ({
  ...theme.newTypography.title.h5,
  padding: theme.spacing(0.5, 0, 0),
  '&:hover': {
    backgroundColor: 'transparent',
    color: theme.newPalette.texts[20],
    opacity: 1,
  },
  '&:focus-visible': {
    backgroundColor: 'transparent',
    ...theme.accessibility.focusVisible(undefined, theme.spacing(1), theme.shape.borderRadius / 16),
  },
}));

const StyledTypography = styled(Typography)(({ theme }) => ({
  paddingRight: theme.spacing(1),
  fontWeight: theme.newTypography.fontWeightMedium,
  '&:hover': { color: theme.newPalette.texts[20], opacity: 1 },
}));

const StyledIconify = styled(Iconify)(({ theme }) => ({
  transition: 'transform .5s',
  width: 20,
  height: 20,
  '&:hover': {
    backgroundColor: 'transparent',
    color: theme.newPalette.texts[20],
    opacity: 1,
  },
}));

interface MainNavbarProps {
  sx?: SxProps;
  toggleDrawer: () => void;
  handleDrawerClose: () => void;
  isDrawerOpen: boolean;
}

function MainNavbar({ sx, toggleDrawer, handleDrawerClose, isDrawerOpen }: MainNavbarProps) {
  const theme = useTheme();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const isInsightsDashboardRoute = pathname === '/insights-dashboard';
  const isProgramsAndProjectsRoute = pathname?.includes('/cmp-my-programs');
  const isCreateProgramRoute = pathname === '/create-new-program';

  const { isOpenDetails } = useSelector((state: TRootState) => state.projectNotification);

  const { topic } = useProjectNotification();

  const getActivePage = () => {
    if (topic && isOpenDetails) {
      if (topic === TopicsEnum.STAKEHOLDER) {
        return TopicsEnum.STAKEHOLDER;
      }

      if (topic === TopicsEnum.CHANGEIMPACT) {
        return TopicsEnum.CHANGEIMPACT;
      }

      if (topic === TopicsEnum.COMMUNICATION) {
        return TopicsEnum.COMMUNICATION;
      }
    }

    if (pathname?.includes(PATH_PAGE.cmpStakeholderAnalysis)) {
      return TopicsEnum.STAKEHOLDER;
    }

    if (pathname?.includes(PATH_PAGE.changeImpactsAnalysis)) {
      return TopicsEnum.CHANGEIMPACT;
    }

    if (pathname?.includes(PATH_PAGE.cmpCommunications)) {
      return TopicsEnum.COMMUNICATION;
    }

    return null;
  };

  const activePage = getActivePage();

  // TODO: This could probably be deleted
  const readAndValidateMock = async () =>
    Promise.resolve({
      validationError: [],
      jsonArray: [],
    });

  // TODO: This could probably be deleted
  const uploadCallbackMock = (data: unknown[]) => {
    console.log('Uploading data:', data);
  };

  const handleWhiteSpaceClick = (_event: React.MouseEvent<HTMLDivElement>) => {
    // Check if the drawer is open and close it
    if (isDrawerOpen) {
      handleDrawerClose();
    }
  };

  const { isBulkUploadOpen } = useSelector((state: TRootState) => state.common);

  const { selectedProgram, selectedProject, selectedTopic } = useBulkUploadModal();

  const handleBulkUploadOpen = (isOpen: boolean) => dispatch(setIsBulkUploadOpen(isOpen));
  const handleAdminBulkUpload = (isAdminUpload: boolean) =>
    dispatch(setIsAdminBulkUpload(isAdminUpload));

  const handleAdminBulkUploadOpen = (e) => {
    handleDrawerClose();
    handleBulkUploadOpen(true);
    handleAdminBulkUpload(true);
    e.stopPropagation();
  };

  const handleModalClose = async () => {
    handleBulkUploadOpen(false);
    handleAdminBulkUpload(false);
  };

  return (
    <Stack
      onMouseEnter={() => dispatch(setIsMouseEntered(true))}
      onMouseLeave={() => dispatch(setIsMouseEntered(false))}
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        padding: theme.spacing(2, 0),
        mx: 'auto',
        borderBottom: isDrawerOpen ? `1px solid ${theme.palette.grey[1600]}` : '',
        ...sx,
      }}
      onClick={handleWhiteSpaceClick}
    >
      <Stack
        direction="row"
        justifyContent="flex-start"
        alignItems="center"
        columnGap={{ xl: 1.25, lg: 6.5, xs: 6.75 }}
        sx={{ padding: theme.spacing(0.25, 0) }}
      >
        <Box onClick={handleDrawerClose} sx={{ minWidth: { xl: 320, lg: 220, xs: 36 } }}>
          <LogoACNandChangeHub type={'cid'} />
        </Box>
        <Stack direction="row" alignItems="center" columnGap={5}>
          <RoleBasedGuard allowedRoles={OrganizationViewerAccess}>
            <Link
              href="/insights-dashboard"
              onClick={(e) => e.stopPropagation()}
              passHref
              style={{ textDecoration: 'none' }}
            >
              <StyledMenu
                tabIndex={0}
                onClick={handleDrawerClose}
                sx={{
                  opacity: isInsightsDashboardRoute ? 1 : 0.5,
                  color: isInsightsDashboardRoute
                    ? theme.newPalette.texts[20]
                    : theme.newPalette.texts[44],
                  '&:hover': {
                    opacity: 1,
                  },
                }}
              >
                Insights dashboard
              </StyledMenu>
            </Link>
          </RoleBasedGuard>
          <StyledMenu
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              toggleDrawer();
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              opacity: isDrawerOpen || isProgramsAndProjectsRoute || isCreateProgramRoute ? 1 : 0.5,
              color:
                isDrawerOpen || isProgramsAndProjectsRoute || isCreateProgramRoute
                  ? theme.newPalette.texts[20]
                  : theme.newPalette.texts[44],
            }}
          >
            <StyledTypography>Programs and projects</StyledTypography>
            <StyledIconify
              icon="material-symbols:keyboard-arrow-down"
              sx={{ transform: `rotate(${isDrawerOpen ? '-180deg' : '0deg'})` }}
            />
          </StyledMenu>
          <RoleBasedGuard allowedRoles={OrganizationViewerAccess}>
            {/* <Link
              disbaling the powerBI redirectiion by commenting out the code required for the the redirection until further changes are done
              href={config.powerBiUrl}
              target="_blank"
              onClick={(e) => {
                e.stopPropagation();
              }}
              
              href="#"
              onClick={(e) => {
                e.stopPropagation(); // Prevents further propagation of the click event.
                e.preventDefault(); // Prevents the default action, which would trigger a redirect.
              }}
              passHref
              style={{ textDecoration: 'none' }}
            > */}
            <StyledMenu
              tabIndex={-1}
              // onClick={handleDrawerClose}
              sx={{
                opacity: 0.5,
                color: theme.newPalette.texts[44],
                cursor: 'not-allowed', // Disable pointer cursor to indicate it's non-interactive.
                '&:hover': {
                  opacity: 0.5,
                },
                display: 'none', // Hide the Reports menu item.
              }}
            >
              Reports
            </StyledMenu>
            {/* </Link> */}
          </RoleBasedGuard>
        </Stack>
      </Stack>
      <Stack direction="row" alignItems="center" justifyContent="flex-end" columnGap={1}>
        <Box>
          <RoleBasedGuard allowedRoles={ProjectEditorAccess}>
            <Button
              onClick={(e) => {
                handleDrawerClose();
                handleBulkUploadOpen(true);
                dispatch(setIsOpenDetails(false));
                e.stopPropagation();
                e.preventDefault();
              }}
              sx={{ color: theme.palette.grey[1500], marginTop: theme.spacing(0.4) }}
            >
              <Iconify icon={'ic:outline-cloud-upload'} />
              <Typography sx={{ ...theme.typography.outlineButtonText, paddingLeft: 1 }}>
                Manage Data
              </Typography>
            </Button>
          </RoleBasedGuard>
          <BulkUploadModal
            open={isBulkUploadOpen}
            onClose={() => handleModalClose()}
            loading={false}
            readAndValidate={readAndValidateMock}
            uploadCallback={uploadCallbackMock}
            activePage={activePage as TopicsEnum}
          />
        </Box>
        <HeaderMenuWithAccount
          handleAdminBulkUploadOpen={(e) => handleAdminBulkUploadOpen(e)}
          handleDrawerClose={handleDrawerClose}
        />
      </Stack>
    </Stack>
  );
}

export default MainNavbar;
