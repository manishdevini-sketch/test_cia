// react
import { ReactNode } from 'react';
import { IconifyIcon } from '@iconify/react';

// mui
import { useTheme, SxProps, Typography } from '@mui/material';

// next
import Link from 'next/link';

// components
import { Iconify } from 'src/stories/components/Iconify';

export interface TextLinkProps {
  children: ReactNode;
  href: string;
  sx?: SxProps;
  icon?: IconifyIcon | string;
  onClick?: () => void;
}

export const TextLink = ({ children, href, icon, onClick, sx }: TextLinkProps) => {
  const theme = useTheme();
  return (
    <Link href={href}>
      <Typography
        variant="headlineLabelSemiboldMedium"
        sx={{
          ...theme.typography.graphTextSmall,
          color: theme.newPalette.neutrals[20],
          fontWeight: theme.typography.fontWeightNormal,
          display: 'inline-flex',
          flexDirection: 'row',
          textDecoration: 'none',
          ...sx,
        }}
        onClick={onClick}
      >
        {children}
        <Iconify
          icon={icon as string}
          sx={{ marginLeft: '10px', width: theme.spacing(2), height: theme.spacing(2) }}
        />
      </Typography>
    </Link>
  );
};
