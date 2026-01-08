'use client';

// react
import { ReactNode } from 'react';

// next
import { usePathname } from 'next/navigation';

// mui
import { useTheme, Box, SxProps } from '@mui/material';

// hooks
import useAuth from 'src/hooks/useAuth';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// components
import { PageFooter } from 'src/stories/components/PageFooter';
import { Metadata } from 'src/stories/components/Metadata';
import { NoAuthPageFooter } from 'src/stories/components/PageFooter/PageFooter';
import PageMotion from '@/stories/components/Motion/PageMotion';

// static
import { MotionHierarchy } from 'src/_cmp_static/_motion';

interface IProps {
  title: string;
  children: ReactNode;
  sx?: SxProps;
  hideFooter?: boolean;
  footerSx?: SxProps;
  disabledBuildMotion?: boolean;
}

function PageLayout({ title, children, sx, hideFooter, footerSx, disabledBuildMotion }: IProps) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();

  const isDisplayFooter =
    pathname?.includes(PATH_PAGE.ciDetail) ||
    pathname?.includes(PATH_PAGE.createNewProject) ||
    pathname?.includes(PATH_PAGE.createNewProgram) ||
    pathname?.includes(PATH_PAGE.communicationDetail);

  const childrenLength = !children ? 0 : Array.isArray(children) ? children.length : 1;

  return (
    <Metadata
      title={title}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        background: 'transparent',
        ...sx,
      }}
    >
      <Box sx={{ flex: '1 0 auto', marginBottom: '96px' }}>
        <PageMotion
          disabledBuildMotion={disabledBuildMotion}
          id={`page-${title}-children`}
          index={MotionHierarchy.MAIN_CONTENT}
        >
          {children}
        </PageMotion>
      </Box>
      <PageMotion
        id={`page-layout-${title}-footer`}
        index={MotionHierarchy.PAGE_FOOTER + childrenLength}
        disabledScrollMotion
        disabledBuildMotion
      >
        {!hideFooter &&
          !isDisplayFooter &&
          (isAuthenticated ? (
            <PageFooter sx={{ ...footerSx }} />
          ) : (
            <NoAuthPageFooter sx={{ ...footerSx }} />
          ))}
      </PageMotion>
    </Metadata>
  );
}

export default PageLayout;
