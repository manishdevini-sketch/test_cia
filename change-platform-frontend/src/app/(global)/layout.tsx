// react
import { ReactNode } from 'react';

// guards
import AuthGuard from 'src/guards/AuthGuard';
import GlobalLayout from 'src/layouts/global';

export default function RootGlobalLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <GlobalLayout>{children}</GlobalLayout>
    </AuthGuard>
  );
}
