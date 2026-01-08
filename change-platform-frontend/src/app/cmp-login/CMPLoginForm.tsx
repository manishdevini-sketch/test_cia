'use client';

// form
import { Stack, useTheme } from '@mui/material';

// msal
import { login } from 'src/auth/msal';

// button
import { FilledButton } from 'src/stories/components/Button';

// ----------------------------------------------------------------------

export default function CMPLoginForm() {
  const theme = useTheme();

  // login happens in msal login()
  // post-auth redirect happens in GuestGuard
  const handleLoginClick = login;

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ my: { sm: theme.spacing(3), md: theme.spacing(4), lg: theme.spacing(5) } }}
    >
      <FilledButton onClick={handleLoginClick} sx={{ textTransform: 'none' }}>
        Get started
      </FilledButton>
    </Stack>
  );
}
