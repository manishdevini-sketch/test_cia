'use client';

// react
import { useEffect } from 'react';

// @mui
import { useTheme } from '@mui/material';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { TRootState } from 'src/redux/rootReducer';

// types
import { NavigationCategory } from 'src/@types/navigation';

// components
import ChangePrograms from '@/cmp-my-programs/(change-programs)/ChangeProgram';
import { PageHeader } from 'src/stories/components/PageHeader';
import PageMotion from '@/stories/components/Motion/PageMotion';

// static
import { MotionHierarchy, headerContent } from 'src/_cmp_static';

function MyPrograms() {
  const dispatch = useDispatch();
  const theme = useTheme();

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Overview }));
  }, []);

  const hideDescription = useSelector(
    (state: TRootState) => state.expertViewToggle.isExpertViewEnabled
  );

  return (
    <PageMotion id={'Programs-overview'} index={MotionHierarchy.MAIN_CONTENT}>
      <PageHeader
        title={headerContent.title}
        description={headerContent.description}
        hideDescription={hideDescription}
        descriptionSx={{ paddingBottom: 24, lineHeight: '31.68px' }}
        sx={{ paddingTop: theme.spacing(9.5), paddingBottom: hideDescription ? 24 : 0 }}
      />
      <ChangePrograms />
    </PageMotion>
  );
}

// default role guard
export default MyPrograms;
