import { forwardRef } from 'react';
import Link from 'next/link';
// @mui
import { Box, SxProps } from '@mui/material';

// ----------------------------------------------------------------------

interface ICMPLogo {
  disabledLink?: boolean;
  sx?: SxProps;
}

const CMPLogo = forwardRef(({ disabledLink = false, sx }: ICMPLogo, ref) => {
  const logo = (
    <Box
      ref={ref}
      component="img"
      src="/assets/logos/reinvention-navigator-logo.svg"
      sx={{ width: 212, height: 40, cursor: 'pointer', ...sx }}
    />
  );

  if (disabledLink) {
    return logo;
  }

  return <Link href="/">{logo}</Link>;
});

CMPLogo.displayName = 'CMPLogo';

export default CMPLogo;
