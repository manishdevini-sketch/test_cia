import React, { ReactNode } from 'react';
import LogoOnlyLayout from 'src/layouts/LogoOnlyLayout';

export default function RootMainLayout({ children }: { children: ReactNode }) {
  return <LogoOnlyLayout>{children}</LogoOnlyLayout>;
}
