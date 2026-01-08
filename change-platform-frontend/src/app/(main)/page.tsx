'use client';

// guard
import GuestGuard from 'src/guards/GuestGuard';

// components
import { Metadata } from 'src/stories/components/Metadata';

// strings
import { background } from 'src/_cmp_static/_cmp_login';
import LoadingScreen from 'src/stories/components/LoadingScreen/LoadingScreen';

// ----------------------------------------------------------------------
// the homepage only displays the loading screen while GuestGuard determines the actual start page

export default function HomePage() {
  return (
    <GuestGuard>
      <Metadata
        title={`${background.title}`}
        sx={{
          py: 0,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
        }}
      >
        <LoadingScreen />
      </Metadata>
    </GuestGuard>
  );
}
