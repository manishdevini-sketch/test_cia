// @mui
import { Typography, Stack, useTheme } from '@mui/material';

// cmp mock
import { loginWelcomeMessage } from 'src/_cmp_static/_cmp_login';

// component
import CMPLoginForm from '@/cmp-login/CMPLoginForm';

// ----------------------------------------------------------------------

export default function LoginContent() {
  const theme = useTheme();
  return (
    <Stack
      direction="column"
      justifyContent="center"
      sx={{ height: '100%', rowGap: theme.spacing(2) }}
    >
      <Typography
        gutterBottom
        sx={{
          fontWeight: theme.typography.fontWeightNormal,
          color: theme.palette.cmp.gutter,
          fontSize: { sm: 26, md: 32, lg: 48, xl: 48 },
          lineHeight: { xl: '60px', lg: '60px', md: '44px', sm: '32px' },
        }}
      >
        {loginWelcomeMessage.welcomeText}
        <br />
        {loginWelcomeMessage.changeText}
      </Typography>
      <Typography
        sx={{
          fontWeight: theme.typography.fontWeightRegular,
          fontSize: { sm: 14, md: 16, lg: 24, xl: 24 },
          lineHeight: { xl: '36px', lg: '36px', md: '24px', sm: '22px' },
          color: theme.palette.common.black,
        }}
      >
        {loginWelcomeMessage.description}
      </Typography>
      <CMPLoginForm />
    </Stack>
  );
}
