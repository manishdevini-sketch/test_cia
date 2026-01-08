'use client';

// react
import React from 'react';

// notistack
import { useSnackbar } from 'notistack';

// components
import { HeaderMenu } from 'src/stories/components/HeaderMenu';

// auth
import { logout, getAccountName } from 'src/auth/msal';

// hooks
import useAuth from 'src/hooks/useAuth';
import useAvatarImage from 'src/hooks/useAvatarImage';

// strings
import { workspaceText } from 'src/_cmp_static';
import { TRootState } from 'src/redux/rootReducer';
import { useSelector } from 'react-redux';
import useUserPreference from 'src/hooks/backend/useUserPreference';

// ----------------------------------------------------------------------
interface HeaderMenuWithAccountProps {
  handleDrawerClose: () => void;
  handleAdminBulkUploadOpen: (e) => void;
}

export default function HeaderMenuWithAccount({
  handleDrawerClose,
  handleAdminBulkUploadOpen,
}: HeaderMenuWithAccountProps) {
  const { clientInfo } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const { presistUserPreference } = useUserPreference();
  const userPreferenceTableDataItem = useSelector((state: TRootState) => state.userPreferenceTable);

  const handleLogout = async () => {
    try {
      if (userPreferenceTableDataItem?.userPreferenceTableData !== null) {
        await presistUserPreference();
      }
      // logout handles redirect
      await logout();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
      enqueueSnackbar('Unable to logout!', { variant: 'error' });
    }
  };
  const { imageInitial, imageUrl } = useAvatarImage();

  const userName = getAccountName();

  return (
    <HeaderMenu
      logout={handleLogout}
      displayName={userName}
      avatarLink={imageUrl?.toString() || ''}
      avatarInitial={imageInitial || ''}
      workspaceText={`${workspaceText} ${clientInfo?.name}`}
      handleDrawerClose={handleDrawerClose}
      handleAdminBulkUploadOpen={handleAdminBulkUploadOpen}
    />
  );
}
