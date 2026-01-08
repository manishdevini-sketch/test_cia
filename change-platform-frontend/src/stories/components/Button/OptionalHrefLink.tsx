// react
import { ReactNode } from 'react';

// next
import Link from 'next/link';

export interface OptionalHrefLinkProps {
  children: ReactNode;
  href?: string;
}

export const OptionalHrefLink = ({ children, href }: OptionalHrefLinkProps) => {
  if (href) {
    return (
      <Link href={href} passHref style={{ textDecoration: 'none' }}>
        {children}
      </Link>
    );
  }

  return <>{children}</>;
};
