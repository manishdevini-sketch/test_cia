import { Box, IconButton, Stack, Typography, styled, useTheme } from '@mui/material';

// utils
import dateFormats from 'src/theme/dates';
import { formatDate } from 'src/utils/formatTime';

// hooks
import useResponsive from 'src/hooks/useResponsive';

// components
import { useRouter } from 'next/navigation';
import { Dispatch, SetStateAction } from 'react';
import { ActionsDropdown } from 'src/stories/components/DropdownButton';
import { Iconify } from 'src/stories/components/Iconify';

// path
import { PATH_PAGE } from 'src/routes/paths';

// redux
import { setIsBulkUploadOpen } from 'src/redux/slices/common';
import { dispatch } from 'src/redux/store';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { ProjectEditorAccess } from 'src/auth/role-access-groups';

// ----------------------------------------------------------------------

const RootStyle = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center', // Ensure the contents are centered
  flex: 1, // Allow the component to grow and take available space
  padding: '10px 20px',
}));

// ----------------------------------------------------------------------

type Props = {
  date: Date;
  onNextDate: VoidFunction;
  onPrevDate: VoidFunction;
  programId: string;
  projectId: string;
  isOpenActions: boolean;
  setIsOpenActions?: Dispatch<SetStateAction<boolean>>;
};

export default function CalendarToolbar({
  date,
  onNextDate,
  onPrevDate,
  programId,
  projectId,
  isOpenActions,
  setIsOpenActions,
}: Props) {
  const isDesktop = useResponsive('up', 'sm');
  const theme = useTheme();
  const router = useRouter();

  const handleAddEvent = () => {
    router.push(
      `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpCommunications}${PATH_PAGE.communicationDetail}?isAddCommunication=true`
    );
  };

  return (
    <Box display="flex" flexDirection="row" alignItems="center" justifyContent="space-between">
      <RootStyle
        sx={{
          filter: isOpenActions ? 'blur(4px)' : '',
        }}
      >
        {isDesktop && <Stack direction="row" spacing={0.5} />}
        <Stack direction="row" alignItems="center" spacing={2}>
          <IconButton
            onClick={onPrevDate}
            sx={{
              border: '1px solid transparent',
              '&:focus-visible': {
                borderColor: theme.newPalette.cmp.blue,
              },
            }}
          >
            <Iconify icon="eva:arrow-ios-back-fill" width={20} height={20} />
          </IconButton>
          <Typography sx={{ ...theme.newTypography.label.medium.xl }}>
            {formatDate(date, dateFormats.calendarToolbar)}
          </Typography>
          <IconButton
            onClick={onNextDate}
            sx={{
              border: '1px solid transparent',
              '&:focus-visible': {
                borderColor: theme.newPalette.cmp.blue,
              },
            }}
          >
            <Iconify icon="eva:arrow-ios-forward-fill" width={20} height={20} />
          </IconButton>
        </Stack>
      </RootStyle>
      {!projectId ? null : (
        <RoleBasedGuard allowedRoles={ProjectEditorAccess}>
          <Box
            sx={{
              borderRadius: theme.spacing(1),
              position: 'relative',
              height: '52px',
              background: theme.newPalette.surface[96],
            }}
            alignContent="center"
          >
            <ActionsDropdown
              title={'Actions'}
              isOpen={isOpenActions}
              setIsOpen={setIsOpenActions}
              altTrailingIcon
              showPlusIcon={false}
              elementsData={[
                { title: 'Add Event', onClick: handleAddEvent },
                { title: 'Manage data', onClick: () => dispatch(setIsBulkUploadOpen(true)) },
              ]}
            />
          </Box>
        </RoleBasedGuard>
      )}
    </Box>
  );
}
