'use client';

import { ReactNode } from 'react';
// next
import { usePathname } from 'next/navigation';
// @mui
import { Box, Stack } from '@mui/material';
//
import MainFooter from 'src/layouts/main/MainFooter';
import MainHeader from 'src/layouts/main/MainHeader';

// ----------------------------------------------------------------------

type Props = {
  children: ReactNode;
};

export default function MainLayout({ children }: Props) {
  const pathname = usePathname();

  const isHome = pathname === '/';

  return (
    <Stack sx={{ minHeight: 1 }}>
      <MainHeader />

      {children}

      <Box sx={{ flexGrow: 1 }} />

      {!isHome ? (
        <MainFooter />
      ) : (
        <Box
          sx={{
            py: 5,
            textAlign: 'center',
            position: 'relative',
            bgcolor: 'background.default',
          }}
        />
      )}
    </Stack>
  );
}
