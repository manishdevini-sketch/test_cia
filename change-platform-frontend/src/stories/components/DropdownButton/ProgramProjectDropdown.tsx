'use client';

// react
import { useMemo, useState } from 'react';

// redux
import { useDispatch } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';

// mui
import { Box, alpha, useTheme } from '@mui/material';

// components
import {
  DropdownButton,
  DropdownButtonProps,
  ProgramProjectDropdownElement,
  ProgramProjectDropdownOptions,
} from 'src/stories/components/DropdownButton';
import { Iconify } from 'src/stories/components/Iconify';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// mock
import { mockPrograms, mockProjects } from 'src/_cmp_mock';

export interface ProgramProjectDropdownProps
  extends Omit<DropdownButtonProps, 'isOpen' | 'setIsOpen'> {
  title: string;
  disabled?: boolean;
  handleButtonClick?: () => {};
  onProgramProjectSwitch: (programId: string, projectId: string) => void;
}
export const ProgramProjectDropdown = (props: ProgramProjectDropdownProps) => {
  const { title, disabled, onProgramProjectSwitch } = props;

  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();

  const dispatch = useDispatch();
  const router = useRouter();

  const path = usePathname() as string;

  // TODO: Use mock programs and projects for now until we have the usePrograms hook in place
  // and useProject can fetch all projects without programId
  const programFilterOptions: ProgramProjectDropdownOptions[] = mockPrograms.map((program) => ({
    id: program.id,
    displayName: `${program.displayName} (${mockProjects.reduce(
      (total, item) => (item.programId === program.id ? total + 1 : total),
      0
    )})`,
    hasProjects:
      mockProjects.reduce((total, item) => (item.programId === program.id ? total + 1 : total), 0) >
      0,
  }));

  const [selectedProgramId, setSelectedProgramId] = useState<string>('');

  const projectOptions = useMemo(
    () =>
      mockProjects.filter((project) => {
        if (project.programId === selectedProgramId) {
          return {
            id: project.id,
            displayName: project.name,
          };
        }
      }),
    [selectedProgramId]
  );

  const getLastPathSegment = (path: string) => {
    const parts = path.split('/').filter(Boolean);
    const lastSegment = parts[parts.length - 1];
    return /^\d+$/.test(lastSegment) ? '/' : `/${lastSegment}/`;
  };

  const handleProgramOptionClick = (optionId: string, hasProjects?: boolean) => {
    if (hasProjects) {
      setSelectedProgramId(optionId);
    } else {
      setIsOpen(false);
      onProgramProjectSwitch(selectedProgramId, optionId);
      setSelectedProgramId(selectedProgramId);
      router.replace(`${PATH_PAGE.cmpMyPrograms}/${optionId}${getLastPathSegment(path)}`);
    }
  };

  const handleProjectOptionClick = (optionId: string) => {
    setIsOpen(false);
    onProgramProjectSwitch(selectedProgramId, optionId);
    setSelectedProgramId('');
  };

  const buttonTextColor = disabled
    ? alpha(theme.palette.grey[950], 0.15)
    : theme.palette.common.white;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        width: 'fit-content',
      }}
    >
      <DropdownButton
        {...props}
        title={title}
        isOpen={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        icon={<Iconify icon={'ic:baseline-filter-list'} sx={{ color: buttonTextColor }} />}
        disabled={disabled}
        withHorizontalDivider={false}
        isCurveyTransition
        buttonSx={{
          height: '44px',
          minWidth: '290px',
          borderBottomLeftRadius: isOpen ? 0 : theme.spacing(1),
          borderBottomRightRadius: isOpen ? '0' : theme.spacing(1),
          position: 'relative',
        }}
        buttonTextSx={{
          color: buttonTextColor,
          fontWeight: theme.typography.fontWeightNormal,
        }}
        sx={{
          backgroundColor: disabled ? 'transparent' : theme.palette.chart.violet[5],
          ':hover': {
            backgroundColor: disabled
              ? 'transparent'
              : isOpen
                ? theme.palette.chart.violet[5]
                : theme.palette.chart.violet[7],
          },
          ':focused': {
            border: `2px solid ${theme.palette.action.focus}`,
          },
        }}
        dropDownElement={
          <ProgramProjectDropdownElement
            programOptions={programFilterOptions}
            projectOptions={projectOptions}
            handleProgramOptionClick={handleProgramOptionClick}
            handleProjectOptionClick={handleProjectOptionClick}
            selectedProgramId={selectedProgramId}
          />
        }
      />
    </Box>
  );
};
