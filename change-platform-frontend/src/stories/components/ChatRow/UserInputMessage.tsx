'use client';

// mui
import { Stack, useTheme, Box, Typography } from '@mui/material';

// components
import { MyAvatar } from 'src/stories/components/Avatar';

export interface UserInputMessageProps {
  // TODO - once APIs return consistent data, change it back to UIChatMessage
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  message: string;
  profilePicUrl?: string | undefined;
}

export function UserInputMessage({ message, profilePicUrl }: UserInputMessageProps) {
  const theme = useTheme();
  const regex = /^None of the above\s?\//;

  return (
    <Box
      sx={{
        width: '100%',
        height: 'fit-content',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: theme.spacing(6),
        marginBottom: theme.spacing(6),
      }}
    >
      <Stack
        direction={'row'}
        justifyContent={'flex-end'}
        sx={{
          width: 'fit-content',
          maxWidth: '650px',
          minHeight: '64px',
          maxHeight: 'fit-content',
          backgroundColor: '#F4FFD7',
          borderRadius: '40px',
          border: '1px solid #E3F3B8',
          padding: '16px 16px 16px 24px',
        }}
      >
        <Typography
          sx={{
            marginRight: theme.spacing(1.25),
            ...theme.vaTypography.chatUserMessage,
            color: theme.newPalette.texts[20],
            whiteSpace: 'pre-line',
            wordBreak: 'break-word',
          }}
        >
          {regex.test(message) ? 'None of the above' : message}
        </Typography>
        <MyAvatar src={profilePicUrl} sx={{ width: theme.spacing(4), height: theme.spacing(4) }} />
      </Stack>
    </Box>
  );
}
