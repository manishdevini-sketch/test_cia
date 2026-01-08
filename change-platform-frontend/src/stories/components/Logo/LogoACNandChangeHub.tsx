'use client';

// next
import Link from 'next/link';

// @mui
import { Box, useMediaQuery, useTheme } from '@mui/material';

// auth
import useAuth from 'src/hooks/useAuth';

interface ILogoACNandChangeHub {
  type?: string;
}

function LogoACNandChangeHub({ type }: ILogoACNandChangeHub) {
  const theme = useTheme();

  // get the landing page from AuthContext
  const { landingPage } = useAuth();
  const cidLogo = '/assets/logos/reinvention-navigator-logo.svg';
  const cpLogo = '/assets/logos/accenture-change-platform-logo.svg';
  const acnLogo = '/assets/logos/accenture-logo.svg';

  const isLargeOrExtraLargeScreen = useMediaQuery(theme.breakpoints.up('lg'));
  const mainNavbarLogo = isLargeOrExtraLargeScreen ? cidLogo : acnLogo;
  const logoWidth = isLargeOrExtraLargeScreen ? 160 : 36;

  const logoSvg = type === 'cp' ? cpLogo : mainNavbarLogo;
  const logo = (
    <Box
      component="img"
      src={logoSvg}
      sx={{
        height: type === 'cid' ? 40 : 39,
        width: logoWidth,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
    />
  );

  return (
    <Link href={landingPage} style={{ minWidth: '172px' }}>
      {logo}
    </Link>
  );
}

export default LogoACNandChangeHub;
