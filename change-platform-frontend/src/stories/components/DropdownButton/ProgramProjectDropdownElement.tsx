// react
import { useRef, useState } from 'react';

// mui
import {
  Box,
  Typography,
  SxProps,
  Stack,
  styled,
  useTheme,
  Button,
  Slide,
  Fade,
} from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

export interface ProgramProjectDropdownOptions {
  id: string;
  displayName: string;
  hasProjects?: boolean;
}

export interface ProjectDropdownOptions {
  id: string;
  name: string;
  hasProjects?: boolean;
}

export interface ProgramProjectDropdownElementProps {
  handleProgramOptionClick: (optionId: string, hasProjects?: boolean) => void;
  handleProjectOptionClick: (optionId: string) => void;
  programOptions: ProgramProjectDropdownOptions[];
  projectOptions: ProjectDropdownOptions[];
  selectedProgramId: string;
  sx?: SxProps;
}

const ElementBox = styled(Box)(({ theme }) => ({
  position: 'relative',
  borderRadius: '8px',
}));

export const ProgramProjectDropdownElement = ({
  handleProgramOptionClick,
  handleProjectOptionClick,
  programOptions,
  projectOptions,
  selectedProgramId,
  sx,
}: ProgramProjectDropdownElementProps) => {
  const theme = useTheme();
  const containerRef = useRef<HTMLElement>(null);
  const [shouldHaveProjectShadow, setShouldHaveProjectShadow] = useState<boolean>(false);

  return (
    <ElementBox
      alignContent="center"
      sx={{ borderTopLeftRadius: theme.spacing(1), borderTopRightRadius: theme.spacing(1), ...sx }}
    >
      <Box
        sx={{
          borderTopLeftRadius: '0',
          borderTopRightRadius: '0',
          overflow: 'hidden',
          borderRadius: (theme) => theme.spacing(1, 0, 1, 1),
          position: 'absolute',
          width: 'max-content',
          top: '0',
          right: '0',
          color: (theme) => theme.palette.common.white,
          backgroundColor: (theme) => theme.palette.chart.violet[5],
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          rowGap: (theme) => theme.spacing(1.5),
          minWidth: (theme) => theme.typography.pxToRem(500),
          padding: (theme) => theme.spacing(3.5),
          ...sx,
        }}
      >
        {/* Title: Filter your choice */}
        <Typography
          sx={{
            fontSize: theme.typography.pxToRem(36),
            fontFamily: theme.typography.fontFamily,
            lineHeight: theme.spacing(6),
          }}
        >
          Filter your choice
        </Typography>

        {/* Subtitle: Programs / Projects */}
        <Stack
          direction={'row'}
          alignItems={'center'}
          columnGap={0.5}
          sx={{
            ...theme.typography.formSectionTitle,
            fontWeight: theme.typography.fontWeightRegular,
            paddingY: theme.spacing(1.5),
            borderBottom: `2px solid ${theme.palette.common.white}`,
          }}
        >
          <Typography
            tabIndex={0}
            component={'div'}
            onClick={() => handleProgramOptionClick('', true)}
            sx={{
              cursor: 'pointer',
              fontSize: theme.typography.formSectionTitle.fontSize,
              ':focus-visible': theme.accessibility.focusVisible('2px solid white', '4px', '4px'),
            }}
            onKeyDown={(e) => {
              if (e.key === ' ') {
                e.preventDefault();
                handleProgramOptionClick('', true);
              }
            }}
          >
            Programs
          </Typography>
          <Fade in={!!selectedProgramId}>
            <Typography
              component={'div'}
              sx={{
                fontWeight: theme.typography.fontWeightMedium,
                fontSize: theme.typography.formSectionTitle.fontSize,
              }}
            >
              / Projects
            </Typography>
          </Fade>
        </Stack>

        {/* Dropdown Options */}
        <Box
          ref={containerRef}
          sx={{ position: 'relative', display: 'flex', flexDirection: 'column' }}
        >
          {/* Programs */}
          <Stack
            sx={{
              paddingY: theme.spacing(2),
            }}
          >
            {programOptions.map((programOption) => (
              <Button
                tabIndex={selectedProgramId ? -1 : 0}
                endIcon={
                  programOption.hasProjects && (
                    <Iconify
                      icon={'ic:round-keyboard-arrow-right'}
                      sx={{ width: theme.spacing(3), height: theme.spacing(3) }}
                    />
                  )
                }
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderRadius: 0,
                  borderBottom: `1px solid ${theme.palette.common.white}`,
                  padding: theme.spacing(2),
                  color: theme.palette.common.white,
                  ':last-child': {
                    borderBottom: 'none',
                  },
                  backgroundColor: (theme) =>
                    programOption.id === selectedProgramId
                      ? theme.palette.chart.violet[7]
                      : 'inherit',
                  ':hover': {
                    backgroundColor: (theme) => theme.palette.chart.violet[7],
                  },
                  ':focus, :active': {
                    backgroundColor: (theme) => theme.palette.chart.violet[8],
                  },
                }}
                onClick={() =>
                  handleProgramOptionClick(programOption.id, programOption.hasProjects)
                }
              >
                <Typography
                  component={'span'}
                  sx={{
                    ...theme.typography.headlineLabelRegularLarge,
                  }}
                >
                  {programOption.displayName}
                </Typography>
              </Button>
            ))}
          </Stack>

          {/* Projects */}
          <Slide
            in={!!selectedProgramId}
            direction="left"
            container={containerRef.current}
            onEntered={() => setShouldHaveProjectShadow(false)}
            onExited={() => setShouldHaveProjectShadow(true)}
          >
            <Stack
              sx={{
                height: '100%',
                paddingY: theme.spacing(1),
                position: 'absolute',
                zIndex: 20,
                borderRadius: (theme) => theme.spacing(1, 0, 1, 1),
                width: '100%',
                color: (theme) => theme.palette.common.white,
                backgroundColor: (theme) => theme.palette.chart.violet[5],
                boxShadow: (theme) =>
                  shouldHaveProjectShadow ? theme.customShadows.menuNestedShadow : 'none',
                overflow: 'auto',
              }}
            >
              {projectOptions.map((projectOption) => (
                <Button
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderRadius: (theme) => theme.spacing(1),
                    padding: theme.spacing(0.5, 2),
                    color: theme.palette.common.white,
                    ':last-child': {
                      borderBottom: 'none',
                    },
                    ':hover': {
                      backgroundColor: (theme) => theme.palette.chart.violet[7],
                    },
                    ':focus, :active': {
                      backgroundColor: (theme) => theme.palette.chart.violet[8],
                    },
                  }}
                  onClick={() => handleProjectOptionClick(projectOption.id)}
                >
                  <Typography
                    component={'span'}
                    sx={{
                      ...theme.typography.headlineLabelRegularLarge,
                    }}
                  >
                    {projectOption.name}
                  </Typography>
                </Button>
              ))}
            </Stack>
          </Slide>
        </Box>
      </Box>
    </ElementBox>
  );
};

export default ProgramProjectDropdownElement;
