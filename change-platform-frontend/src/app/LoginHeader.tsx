// mui
import { Stack, useTheme } from '@mui/material';

// components
import { AccentureLogo } from 'src/stories/components/Logo';
import CMPLogo from 'src/app/CMPLogo';

export default function LoginHeader() {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 9,
        maxWidth: '100%',
        padding: {
          xl: theme.spacing(5.625, 11.25, 0, 11.25),
          lg: theme.spacing(3.75, 5, 0, 5),
          md: theme.spacing(3.75, 5, 0, 5),
          xs: theme.spacing(3.5, 4, 0, 4),
        },
      }}
    >
      <CMPLogo />
      <AccentureLogo />
    </Stack>
  );
}
