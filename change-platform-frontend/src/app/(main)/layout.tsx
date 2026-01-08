import React, { ReactNode } from 'react';
import MainLayout from 'src/layouts/main';

export default function RootMainLayout({ children }: { children: ReactNode }) {
  return <MainLayout>{children}</MainLayout>;
}
