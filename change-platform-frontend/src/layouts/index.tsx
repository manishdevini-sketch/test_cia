import { ReactNode } from 'react';
// guards
import AuthGuard from 'src/guards/AuthGuard';
// components
import MainLayout from 'src/layouts/main';
import LogoOnlyLayout from 'src/layouts/LogoOnlyLayout';
import GlobalLayout from 'src/layouts/global';

// ----------------------------------------------------------------------

type Props = {
  children: ReactNode;
  variant?: 'main' | 'logoOnly' | 'global';
};

export default function Layout({ variant = 'main', children }: Props) {
  if (variant === 'logoOnly') {
    return <LogoOnlyLayout> {children} </LogoOnlyLayout>;
  }

  if (variant === 'global') {
    return (
      <AuthGuard>
        <GlobalLayout>{children}</GlobalLayout>
      </AuthGuard>
    );
  }

  return <MainLayout>{children}</MainLayout>;
}
