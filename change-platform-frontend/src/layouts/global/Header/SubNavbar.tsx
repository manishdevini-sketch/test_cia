'use client';

// next
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// react-redux
import { useMemo, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsPageDisabled, setIsLoaded } from 'src/redux/slices/projectNavigation';

// @mui
import {
  MenuItem,
  Stack,
  SxProps,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
} from '@mui/material';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';

// hooks
import useProject from 'src/hooks/backend/useProject';
import useReferenceData from 'src/hooks/backend/useReferenceData';

// utils
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';

const ProjectTypography = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.texts[44],
  ...theme.newTypography.title.h5,
}));

const LinkText = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.texts[44],
  ...theme.typography.subNavbar,
}));

interface ISubNavbar {
  currentRoute: string;
  programId: string;
  projectId: string;
  sx?: SxProps;
}

export default function SubNavbar({ currentRoute, programId, projectId, sx }: ISubNavbar) {
  const theme = useTheme();
  const router = useRouter();
  const isMediumScreen = useMediaQuery(theme.breakpoints.down('lg'));
  const isLargeScreen = useMediaQuery(theme.breakpoints.down('xl'));
  const dispatch = useDispatch();

  const variables = useSelector((state: TRootState) => state.calculations);
  const activeCategory = variables.activeNavigationCategory;

  const {
    cmpStakeholderAnalysis,
    changeImpactsAnalysis,
    cmpCommunications,
    cmpMyPrograms,
    cmpMyProjects,
  } = PATH_PAGE;

  const { isLoadingProject, isValidatingProject, project } = useProject(programId, projectId);

  const projectTitle = isLoadingProject || isValidatingProject ? 'Loading...' : project?.title;

  const { referenceData, isLoadingReferenceData } = useReferenceData({
    projectId,
  });

  const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(
    referenceData?.orgLevels,
    4,
    true
  );

  const isStakeholderDataEmpty = stakeholderData.length < 1;

  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);
  const { isPageDisabled } = useSelector((state: TRootState) => state.projectNavigation);

  const projectOverviewPath = `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}`;
  const projectStakeholderPath = `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}${cmpStakeholderAnalysis}`;
  const changeImpactsPath = `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}${changeImpactsAnalysis}`;
  const communicationsPath = `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}${cmpCommunications}`;

  useEffect(() => {
    if (!isLoadingReferenceData) {
      setIsDataLoaded(true);
    } else {
      setIsDataLoaded(false);
    }
  }, [isLoadingReferenceData, projectId]);

  const activeProjectDisplayName = useMemo(() => {
    let maxDisplayLen = 24;
    if (isMediumScreen) {
      maxDisplayLen = 13;
    } else if (isLargeScreen) {
      maxDisplayLen = 19;
    }

    let name = projectTitle;

    if (name?.length > maxDisplayLen) {
      name = `${name.slice(0, maxDisplayLen - 3)}...`;
    }
    return name;
  }, [
    projectId,
    isMediumScreen,
    isLargeScreen,
    projectTitle,
    isLoadingProject,
    isValidatingProject,
  ]);

  const subMenu = [
    {
      name: NavigationCategory.ProjectOverview,
      path: `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}`,
    },
    {
      name: NavigationCategory.Stakeholder,
      path: `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}${cmpStakeholderAnalysis}`,
    },
    {
      name: NavigationCategory.ChangeImpacts,
      path: `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}${changeImpactsAnalysis}`,
    },
    {
      name: NavigationCategory.Communications,
      path: `${cmpMyPrograms}/${programId}${cmpMyProjects}/${projectId}${cmpCommunications}`,
    },
  ];

  useEffect(() => {
    if (currentRoute !== changeImpactsPath || currentRoute !== communicationsPath) {
      if (isDataLoaded) {
        subMenu.forEach((menu) => {
          if (menu.path !== projectOverviewPath && menu.path !== projectStakeholderPath) {
            const isCurrentPathDisabled = isStakeholderDataEmpty;
            dispatch(
              setIsPageDisabled({
                key: menu.name,
                value: isCurrentPathDisabled,
              })
            );
            dispatch(setIsLoaded(true));
            if (isCurrentPathDisabled && currentRoute === menu.path) {
              router.push(projectStakeholderPath);
            }
          }
        });
      }
    }
  }, [subMenu, projectId, currentRoute, stakeholderData]);

  return (
    <Stack
      id="SubNavbar"
      direction="row"
      justifyContent="flex-start"
      alignItems="center"
      columnGap={{ xl: 6.25, xs: 5.25 }}
      sx={{ minHeight: theme.spacing(10), ...sx }}
    >
      {isMediumScreen ? null : (
        <ProjectTypography sx={{ minWidth: { xl: 272, lg: 222 } }}>
          {activeProjectDisplayName}
        </ProjectTypography>
      )}
      <Stack
        direction="row"
        alignItems="center"
        columnGap={{ xs: 4, lg: 3 }}
        pl={{ xs: 13.75, lg: 3.5 }}
      >
        {subMenu.map((el) => {
          const isDraft = project && project?.status === 'Draft';
          // Check if the project status is draft
          const isDisabled =
            el.path === projectOverviewPath
              ? false // If the path matches projectOverviewPath, enable it
              : isPageDisabled[el.name] || isDraft; // Disable if the page is disabled or project is in draft status

          const menuItemContent = (
            <Link href={el.path} key={el.name} passHref style={{ textDecoration: 'none' }}>
              <MenuItem
                sx={{
                  color: theme.palette.primary.main,
                  padding: theme.spacing(0.5, 0, 0),
                  '&:hover': {
                    backgroundColor: 'transparent',
                  },
                }}
              >
                <LinkText
                  sx={{
                    opacity:
                      (currentRoute === el.path || activeCategory === el.name) &&
                      el.name !== `${activeProjectDisplayName}`
                        ? 1
                        : 0.5,
                    color:
                      currentRoute === el.path || activeCategory === el.name
                        ? theme.newPalette.texts[20]
                        : isDisabled
                          ? theme.newPalette.texts[60]
                          : theme.newPalette.texts[44],
                    borderBottom:
                      (currentRoute === el.path || activeCategory === el.name) &&
                      el.name !== `${activeProjectDisplayName}`
                        ? `2px solid ${theme.newPalette.texts[20]}`
                        : 'none',
                    borderColor:
                      currentRoute === el.path || activeCategory === el.name
                        ? theme.newPalette.texts[20]
                        : 'transparent',
                    '&:hover': {
                      opacity: isDisabled ? 0.8 : 1,
                    },
                  }}
                >
                  {el.name}
                </LinkText>
              </MenuItem>
            </Link>
          );
          return isDisabled ? (
            <Typography
              key={el.name}
              sx={{
                opacity: 0.8,
                color: theme.newPalette.texts[60],
                padding: theme.spacing(0.5, 0, 0),
                cursor: 'not-allowed',
                fontWeight: 500,
              }}
            >
              {el.name}
            </Typography>
          ) : (
            <Link href={el.path} key={el.name} passHref style={{ textDecoration: 'none' }}>
              {menuItemContent}
            </Link>
          );
        })}
      </Stack>
    </Stack>
  );
}
