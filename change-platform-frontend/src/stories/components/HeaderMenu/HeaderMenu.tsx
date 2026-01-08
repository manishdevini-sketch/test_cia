'use client';

// config
import config from '@/config';

// react
import { useEffect, useRef, useState, useCallback } from 'react';

// mui
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  styled,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

// components
import { MyAvatar } from 'src/stories/components/Avatar';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';
import useVersionInfo from 'src/hooks/backend/useVersionInfo';
import useDownloadFile from 'src/hooks/backend/useDownloadFile';
import useSubmitFeedback from 'src/hooks/backend/useSubmitFeedback';

// stories
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';
import { FilledButton } from '@/stories/components/Button';

// utils
import { shortenToDisplayLength } from 'src/utils/shortenToDisplayLength';
import { formatDate } from 'src/utils/formatTime';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { EnterpriseEditorAccess } from 'src/auth/role-access-groups';
import { isTrueSet } from 'src/utils/utils';

// icons
import CloseIcon from 'src/icons/closeIcon';
import useGetFeedback from 'src/hooks/backend/useGetFeedback';
import useAuth from 'src/hooks/useAuth';

import useUpdateClientLogo from 'src/hooks/backend/useUpdateClientLogo';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

export interface IHeaderMenuProps {
  logout: () => void;
  displayName: string;
  avatarLink: string;
  avatarInitial: string;
  workspaceText: string;
  handleDrawerClose: () => void;
  handleAdminBulkUploadOpen: (e) => void;
}

const TruncatedTypography = styled(Typography)(({ theme }) => ({
  maxWidth: '155px',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  color: theme.newPalette.neutrals[30],
}));

export const HeaderMenu = ({
  logout,
  displayName,
  avatarLink,
  avatarInitial,
  workspaceText,
  handleDrawerClose,
  handleAdminBulkUploadOpen,
}: IHeaderMenuProps) => {
  const theme = useTheme();
  const { handleEmailClick } = useContactSupport();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [triggerFeedback, setTriggerFeedback] = useState(false);
  const { logoUrl } = useSelector((state: TRootState) => state.common);

  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { submitFeedback } = useSubmitFeedback();
  const { response } = useVersionInfo();
  const { triggerDownload } = useDownloadFile();
  const { getFeedbackData } = useGetFeedback();
  const { fetchLogo } = useUpdateClientLogo();

  const { clientInfo } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleClick = useCallback(
    (e) => {
      handleDrawerClose();
      setIsExpanded((prev) => !prev);
      e?.stopPropagation();
    },
    [handleDrawerClose]
  );

  useEffect(() => {
    if (
      clientInfo?.logo !== undefined &&
      clientInfo?.logo !== null &&
      clientInfo?.logo !== 'null' &&
      logoUrl === null
    ) {
      fetchLogo(clientInfo.logo);
    }
  }, [clientInfo, logoUrl]);

  const isMediumScreen = useMediaQuery(theme.breakpoints.down('lg'));

  const handleDownloadFile = useCallback(async () => {
    await triggerDownload(response?.version);
  }, [triggerDownload]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    localStorage.removeItem('redux-va');
    logout();
  };

  const handleLogoutClick = async () => {
    // Fetch the feedback data explicitly
    const isFeedbackEnabled = isTrueSet(config.isUserFeedbackEnabled);
    const data = isFeedbackEnabled ? await getFeedbackData() : null;

    if (isFeedbackEnabled && (!data || data.length === 0)) {
      setIsModalOpen(true);
      setIsExpanded(false);
    } else {
      logout();
    }

    localStorage.removeItem('redux-va');
  };

  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState(false);

  const handleSubmitFeedback = async () => {
    if (selectedStar === null) {
      setError(true);
      return;
    }

    try {
      await submitFeedback(selectedStar, feedback || 'null');

      setError(false);
      setIsModalOpen(false);
      logout();
    } catch (submitError) {
      console.error('Feedback submission failed. Please try again later.', submitError);
      setError(true);
    }
  };

  return (
    <Stack direction="column" rowGap={3} alignItems="center" justifyContent="center">
      <Stack
        ref={menuRef}
        direction="row"
        columnGap={{ lg: 1.5, xs: 5 }}
        alignItems="center"
        justifyContent="flex-start"
        sx={{ position: 'relative' }}
      >
        {!isMediumScreen && (
          <Stack direction="column" rowGap={0.5} alignItems="center" justifyContent="flex-start">
            <Box>
              <TruncatedTypography
                sx={{
                  ...theme.newTypography.label.semibold.m,
                }}
              >
                Welcome,
              </TruncatedTypography>
              <TruncatedTypography
                sx={{
                  ...theme.newTypography.label.semibold.m,
                }}
              >
                {displayName}
              </TruncatedTypography>
              {logoUrl ? (
                <img
                  src={logoUrl}
                  style={{
                    height: theme.spacing(3),
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <TruncatedTypography
                  sx={{
                    ...theme.newTypography.label.medium.m,
                  }}
                >
                  {workspaceText}
                </TruncatedTypography>
              )}
            </Box>
          </Stack>
        )}
        <Box sx={{ cursor: 'pointer' }} onClick={handleClick}>
          {avatarLink ? (
            <MyAvatar src={avatarLink} />
          ) : (
            <Avatar sx={{ width: theme.spacing(5.5), height: theme.spacing(5.5) }}>
              {avatarInitial}
            </Avatar>
          )}
        </Box>
      </Stack>
      {isExpanded && (
        <Stack
          direction="column"
          rowGap={2}
          sx={{
            padding: theme.spacing(1),
            backgroundColor: isExpanded ? theme.newPalette.common.white : 'transparent',
            boxShadow: isExpanded ? '0px 8px 10px rgba(0, 0, 0, 0.1)' : 'none',
            borderRadius: isExpanded ? theme.spacing(1) : '0',
            cursor: 'pointer',
            transform: `translate(${theme.spacing(0)}, 0%)`,
            position: 'absolute',
            height: 'auto',
            width: '208px',
            top: '108%',
            zIndex: 1,
            gap: '16px',
          }}
        >
          <Stack
            direction="column"
            rowGap={1.5}
            sx={{ padding: theme.spacing(0.75, 1) }}
            ref={menuRef}
          >
            <Button
              sx={{
                '&:hover': {
                  background: 'transparent',
                },
                p: theme.spacing(0),
                justifyContent: 'left',
                color: theme.newPalette.neutrals[20],
                height: '20px',
                gap: '4px',
              }}
            >
              <Tooltip
                title={`Released on: ${response?.releaseDate ? formatDate(response.releaseDate) : 'Unknown'}`}
                filteredPlacement="top-end"
                arrow
                size="small"
              >
                <Typography
                  sx={{
                    '&:hover': {
                      background: 'transparent',
                    },
                    p: theme.spacing(0),
                    justifyContent: 'left',
                    color: theme.newPalette.neutrals[60],
                    height: '20px',
                    gap: '4px',
                  }}
                >
                  {shortenToDisplayLength(`Version [${response?.version}]`, 40)}
                </Typography>
              </Tooltip>
            </Button>

            <hr />
            <Button
              onClick={handleDownloadFile}
              sx={{
                '&:hover': {
                  backgroundColor: theme.newPalette.blue[95],
                  borderRadius: theme.spacing(1),
                  marginRight: 2,
                },

                justifyContent: 'left',
                color: theme.newPalette.neutrals[10],
                height: '30px',
                gap: '4px',
              }}
            >
              Release Notes
            </Button>
            {config.isAdminOptionEnabled && isTrueSet(config.isAdminOptionEnabled) && (
              <RoleBasedGuard allowedRoles={EnterpriseEditorAccess}>
                <Button
                  onClick={handleAdminBulkUploadOpen}
                  sx={{
                    '&:hover': {
                      backgroundColor: theme.newPalette.blue[95],
                      borderRadius: theme.spacing(1),
                      marginRight: 2,
                    },

                    justifyContent: 'left',
                    color: theme.newPalette.neutrals[10],
                    height: '30px',
                    gap: '4px',
                  }}
                >
                  Admin Data
                </Button>
              </RoleBasedGuard>
            )}

            <Button
              onClick={handleEmailClick}
              sx={{
                '&:hover': {
                  backgroundColor: theme.newPalette.blue[95],
                  borderRadius: theme.spacing(1),
                  marginRight: 2,
                },

                justifyContent: 'left',
                color: theme.newPalette.neutrals[10],
                height: '30px',
                gap: '4px',
              }}
            >
              Contact Support
            </Button>

            <Button
              ref={buttonRef}
              onClick={handleLogoutClick}
              sx={{
                '&:hover': {
                  backgroundColor: theme.newPalette.blue[95],
                  borderRadius: theme.spacing(1),
                  marginRight: 2,
                },

                justifyContent: 'left',
                color: theme.newPalette.neutrals[10],
                height: '30px',
                gap: '4px',
              }}
            >
              Logout
            </Button>
          </Stack>
        </Stack>
      )}
      <Dialog
        open={isModalOpen}
        onClose={(event, reason) => {
          if (reason !== 'backdropClick') handleCloseModal();
        }}
        aria-labelledby="thanks-dialog-title"
        sx={{
          '& .MuiDialog-paper': {
            padding: theme.spacing(3),
            borderRadius: theme.spacing(2),
          },
        }}
      >
        <DialogTitle
          id="thanks-dialog-title"
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              textAlign: 'center',
              flexGrow: 1,
            }}
          >
            Thank you. You will be logged out of the session
          </Typography>
          <IconButton
            onClick={handleCloseModal}
            sx={{
              position: 'absolute',
              top: theme.spacing(0.5),
              right: theme.spacing(0.5),
              color: theme.newPalette.neutrals[10],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {error && selectedStar === null && (
            <Typography color="error" sx={{ marginTop: '8px', textAlign: 'center' }}>
              Please select a star rating before submitting.
            </Typography>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
            {['Poor', 'Bad', 'Average', 'Good', 'Great'].map((label, index) => (
              <Button
                key={label}
                onClick={() => {
                  const starValue = index + 1;
                  setSelectedStar((prev) => (prev === starValue ? null : starValue));
                }}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  color: index + 1 <= (selectedStar ?? 0) ? 'blue' : 'gray',
                }}
              >
                <span style={{ fontSize: '24px' }}>★</span>
                {label}
              </Button>
            ))}
          </Box>
          <TextField
            placeholder="Any Comments"
            multiline
            rows={4}
            variant="standard"
            value={feedback}
            onChange={(e) => {
              const input = e.target.value;
              if (input.length <= 256) {
                setFeedback(input);
              }
            }}
            InputProps={{
              disableUnderline: true,
            }}
            fullWidth
            helperText={`${feedback.length}/256`}
            FormHelperTextProps={{
              style: {
                textAlign: 'right',
                margin: '8px 0 0 0',
                fontSize: '12px',
                color: feedback.length === 256 ? 'red' : 'gray',
              },
            }}
            sx={{
              marginTop: '16px',
              padding: '8px',
              borderRadius: '8px',
              border: 'solid #ccc',
              position: 'relative',
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            <FilledButton
              onClick={handleSubmitFeedback}
              sx={{
                marginTop: theme.spacing(2),
              }}
            >
              Submit
            </FilledButton>

            <FilledButton
              onClick={handleCloseModal}
              sx={{
                marginTop: theme.spacing(2),
              }}
            >
              Cancel
            </FilledButton>
          </Box>
        </DialogContent>
      </Dialog>
    </Stack>
  );
};
