'use client';

// react
import { Dispatch, SetStateAction, useState } from 'react';

// mui
import { Grid, SxProps, useTheme } from '@mui/material';

// hooks
import useProgramsProjects from 'src/hooks/backend/useProgramsProjects';

// components
import { MegaMenu } from '@/stories/components/MegaMenu';

interface IMegaMenuContent {
  handleClose: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: Dispatch<SetStateAction<boolean>>;
  currentRoute: string;
  sx: SxProps;
}

export const MegaMenuContent = ({
  handleClose,
  isDrawerOpen,
  setIsDrawerOpen,
  currentRoute,
  sx,
}: IMegaMenuContent) => {
  const theme = useTheme();

  const [activeProgram, setActiveProgram] = useState<string>('');

  const { programsProjects, isLoadingProgramsProjects, errorProgramsProjects, fetchFailed } =
    useProgramsProjects();

  const handleMouseEnter = (_id: string) => {
    setActiveProgram(_id);
  };

  const toggleDrawer = () => {
    if (setIsDrawerOpen) {
      setIsDrawerOpen(!isDrawerOpen);
    }
  };

  return (
    <Grid sx={{ padding: theme.spacing(15, 0, 12, 0) }}>
      <MegaMenu
        handleClose={handleClose}
        handleMouseEnter={handleMouseEnter}
        toggleDrawer={toggleDrawer}
        activeProgram={activeProgram}
        programs={programsProjects}
        isLoadingPrograms={isLoadingProgramsProjects}
        errorPrograms={errorProgramsProjects}
        fetchFailed={fetchFailed}
        programId={activeProgram}
        projects={[]}
        currentRoute={currentRoute}
        sx={{ ...sx }}
      />
    </Grid>
  );
};
