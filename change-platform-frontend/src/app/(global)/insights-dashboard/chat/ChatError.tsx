'use client';

// mui
import { useTheme, Stack, Typography, alpha } from '@mui/material';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

// components
import { OutlinedChatButton } from 'src/stories/components/Button/OutlinedChatButton';

// static
import { problemTitle, failedAPIReqErrorMessage } from 'src/_cmp_static/_cmp_chat';

// hooks
import useAuth from 'src/hooks/useAuth';

export interface ChatErrorProps {
  errorCode: number;
}

export const ChatError = ({ errorCode }: ChatErrorProps) => {
  const theme = useTheme();
  const { clientInfo } = useAuth();
  const isDefinedClient = clientInfo?.name !== undefined ? `– ${clientInfo?.name}` : '';
  const email = 'customer.navigators@accenture.com';
  const subject = `Support Request Reinvention Navigator Version 1.3.0 ${isDefinedClient}`;
  const body =
    'Dear User,\n\nPlease provide a brief description and screenshots of the issue you encounter (bug report, technical issue, missing editing rights, etc.), its urgency, your location or any additional information and feedback to help us assist you as soon as possible.\n\nThank you for your cooperation.\n\nYour Reinvention Navigator Support Team';
  const MAIL_LINK = `mailto:${email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return (
    <Stack
      direction="row"
      padding={theme.spacing(3)}
      sx={{
        width: { xl: '870px', lg: '710px', xs: '710px' },
        borderRadius: '16px',
        boxShadow: `0px 2px 8px 0px ${alpha('#636363', 0.2)}`,
      }}
    >
      <WarningAmberOutlinedIcon
        sx={{
          color: theme.newPalette.alert[50],
          width: { xl: '40px', lg: '32px', xs: '32px' },
          height: { xl: '40px', lg: '32px', xs: '32px' },
          marginRight: { xl: theme.spacing(3), lg: theme.spacing(2), xs: theme.spacing(2) },
        }}
      />
      <Stack direction="column">
        <Typography
          sx={{
            ...theme.vaTypography.title.h4.medium,
            color: theme.newPalette.texts[20],
            marginBottom: theme.spacing(1),
          }}
        >
          {problemTitle}
        </Typography>
        <Typography
          sx={{
            ...theme.vaTypography.bodyS.regular,
            color: theme.newPalette.texts[20],
            marginBottom: theme.spacing(3),
          }}
        >
          {failedAPIReqErrorMessage(errorCode)}
        </Typography>

        <OutlinedChatButton
          sx={{
            width: '179px',
            height: '40px',
            ...theme.newTypography.button.m,
            color: theme.newPalette.texts[20],
            border: `1px solid ${theme.palette.cmp.stroke60Bright}`,
            textTransform: 'none',
          }}
          onClick={() => window.open(MAIL_LINK)}
        >
          Contact support
        </OutlinedChatButton>
      </Stack>
    </Stack>
  );
};

export default ChatError;
