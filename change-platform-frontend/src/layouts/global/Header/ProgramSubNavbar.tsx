// next
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// react-redux
import { useMemo, useState, useEffect, useRef } from 'react';
import { TRootState } from 'src/redux/rootReducer';
import { setIsPageDisabled, setIsLoaded } from 'src/redux/slices/programNavigation';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedDate } from 'src/redux/slices/communication';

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
import { MegaMenuProgram, MegaMenuProgramArray } from 'src/validator/program';

// hooks
import useRoles from 'src/hooks/useRoles';

// constants
import { Status } from 'src/constants/projects';

// RBAC
import { ProgramViewerAccess, ProjectEditorAccess } from 'src/auth/role-access-groups';

// components
import { Iconify } from '@/stories/components/Iconify';
import { Tooltip } from '@/stories/components/Tooltip';
import { TPlacement } from '@/stories/components/Tooltip/Tooltip';

// static
import { programNavDisabledMessage } from 'src/_cmp_static';

const ProgramTypography = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.texts[44],
  ...theme.newTypography.title.h5,
}));

const LinkText = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.texts[44],
  ...theme.typography.subNavbar,
}));

export type NavigationCategories =
  | NavigationCategory.ChangeImpacts
  | NavigationCategory.Stakeholder
  | NavigationCategory.Communications;

interface ISubNavbar {
  currentRoute: string;
  programId: string;
  programs: MegaMenuProgramArray;
  isLoadingProgram?: boolean;
  isValidatingProgram?: boolean;
  isMegaMenu?: boolean;
  onClick?: () => void;
  tooltipPlacement?: TPlacement;
  tooltipSx?: SxProps;
  sx?: SxProps;
}

export default function ProgramSubNavbar({
  currentRoute,
  programId,
  programs,
  isLoadingProgram,
  isValidatingProgram,
  isMegaMenu,
  onClick,
  tooltipPlacement,
  tooltipSx,
  sx,
}: ISubNavbar) {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useDispatch();
  const { roleProvidesAccess } = useRoles();
  const roleHasAccess = roleProvidesAccess([...ProgramViewerAccess, ...ProjectEditorAccess]);
  const isMediumScreen = useMediaQuery(theme.breakpoints.down('lg'));
  const isLargeScreen = useMediaQuery(theme.breakpoints.down('xl'));

  const variables = useSelector((state: TRootState) => state.calculations);
  const { isPageDisabled } = useSelector((state: TRootState) => state.programNavigation);
  const { isMouseEntered } = useSelector((state: TRootState) => state.mainNavigation);

  const { cmpStakeholderAnalysis, changeImpactsAnalysis, cmpCommunications, cmpMyPrograms } =
    PATH_PAGE;
  const programOverviewPath = `${cmpMyPrograms}/${programId}`;
  const activeCategory = variables.activeNavigationCategory;

  const [hoveredItem, setHoveredItem] = useState<string>('');
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [isHoveringContainer, setIsHoveringContainer] = useState<boolean>(false);
  const [isHoveringTooltip, setIsHoveringTooltip] = useState<boolean>(false);
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const [program, setProgram] = useState<MegaMenuProgram | undefined>();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const programTitle = isLoadingProgram || isValidatingProgram ? 'Loading...' : program?.title;

  const hasActiveProjects =
    program && program?.projects
      ? program?.projects.some(
        (project) => project.status === Status.Complete || project.status === Status.InProgress
      )
      : false;

  const activeProgramDisplayName = useMemo(() => {
    let maxDisplayLen = 24;
    if (isMediumScreen) {
      maxDisplayLen = 13;
    } else if (isLargeScreen) {
      maxDisplayLen = 19;
    }

    let name = program?.title;

    if (name && name?.length > maxDisplayLen) {
      name = `${name.slice(0, maxDisplayLen - 3)}...`;
    }
    return name;
  }, [
    programId,
    program,
    isMediumScreen,
    isLargeScreen,
    programTitle,
    isLoadingProgram,
    isValidatingProgram,
  ]);

  const subMenu = useMemo(
    () => [
      {
        name: NavigationCategory.ProgramOverview,
        path: `${cmpMyPrograms}/${programId}`,
        data: 0,
      },
      {
        name: NavigationCategory.Stakeholder,
        path: `${cmpMyPrograms}/${programId}${cmpStakeholderAnalysis}`,
        data: program?.sgCount,
      },
      {
        name: NavigationCategory.ChangeImpacts,
        path: `${cmpMyPrograms}/${programId}${changeImpactsAnalysis}`,
        data: program?.ciCount,
      },
      {
        name: NavigationCategory.Communications,
        path: `${cmpMyPrograms}/${programId}${cmpCommunications}`,
        data: program?.commsCount,
      },
    ],
    [programId, program]
  );

  useEffect(() => {
    if (programs && programId) {
      const programDetails = programs.find((prog) => prog.id === programId);
      if (programDetails) {
        setProgram(programDetails);
      }
    }
  }, [programs, programId]);

  useEffect(() => {
    if (program) {
      setIsDataLoaded(true);
    } else {
      setIsDataLoaded(false);
    }
  }, [program, isLoadingProgram, isValidatingProgram]);

  useEffect(() => {
    if (isDataLoaded) {
      subMenu.forEach((menu) => {
        if (menu.path !== programOverviewPath) {
          const isCurrentPathDisabled = !isDataLoaded || menu?.data === 0 || !roleHasAccess;

          dispatch(
            setIsPageDisabled({
              key: menu.name,
              value: isCurrentPathDisabled,
            })
          );
          dispatch(setIsLoaded(true));
          if (isCurrentPathDisabled && currentRoute === menu.path) {
            router.push(programOverviewPath);
          }
        }
      });
    }
  }, [subMenu, programId, currentRoute, isDataLoaded]);

  useEffect(() => {
    if (!isMouseEntered || (!isHoveringContainer && !isHoveringTooltip && hoveredItem)) {
      setShowTooltip(true);
      setHoveredItem('');
    }
  }, [isMouseEntered]);

  useEffect(() => {
    dispatch(setSelectedDate(new Date()));
  }, []);

  // Show tooltip when hovering for more than 0.2 seconds
  const handleMouseEnter = (name: string) => {
    clearTimeout(timeoutId as NodeJS.Timeout);
    setHoveredItem(name);
    const id = setTimeout(() => {
      setShowTooltip(true);
    }, 200);
    setTimeoutId(id);
  };

  const handleMouseLeave = () => {
    setIsHoveringContainer(false);
    setIsHoveringTooltip(false);
    setTimeout(() => {
      if (!isHoveringContainer) {
        setShowTooltip(false);
        setHoveredItem('');
      }
    }, 100);
  };

  // Handle mouse entering the container
  const handleMouseEnterContainer = () => {
    setIsHoveringContainer(true);
    if (hoveredItem) {
      setShowTooltip(true);
    }
  };

  // Handle mouse entering the tooltip
  const handleTooltipMouseEnter = () => {
    setIsHoveringTooltip(true);
    setShowTooltip(true);
  };

  const isMenuDisabled =
    currentRoute !== programOverviewPath &&
    (!hasActiveProjects || (hasActiveProjects && program?.sgCount === 0));

  return (
    <Stack
      id="SubNavbar"
      direction="row"
      justifyContent="flex-start"
      alignItems="center"
      columnGap={{ xl: 6.25, xs: 5.25 }}
      sx={{
        minHeight: theme.spacing(10),
        ...sx,
      }}
    >
      {isMediumScreen || isMegaMenu ? null : (
        <ProgramTypography sx={{ minWidth: { xl: 272, lg: 222 } }}>
          {activeProgramDisplayName}
        </ProgramTypography>
      )}
      <Stack
        direction={isMegaMenu ? 'column' : 'row'}
        alignItems={isMegaMenu ? 'flex-start' : 'center'}
        columnGap={{ xs: 4, lg: 3 }}
        pl={isMegaMenu ? 0 : { xs: 13.75, lg: 3.5 }}
        sx={{
          ...(isMegaMenu && { rowGap: 1 }),
        }}
      >
        {subMenu.map((el) => {
          const tooltipMessage = programNavDisabledMessage.tooltipMessage.replace(
            '[nav label]',
            el.name.toLowerCase()
          );
          const isCurrentPathDisabled =
            el.path === programOverviewPath ? false : isPageDisabled[el.name];
          const isDisabled =
            isCurrentPathDisabled ||
            (isMenuDisabled && el.name !== NavigationCategory.ProgramOverview);
          const menuItemContent = (
            <MenuItem
              onMouseEnter={() => handleMouseEnter(el.name)}
              onClick={onClick}
              sx={{
                color: theme.palette.primary.main,
                padding: theme.spacing(0.5, 0, 0),
                '&:hover': {
                  backgroundColor: 'transparent',
                },
                cursor: isDisabled
                  ? `url(${programNavDisabledMessage.cursorIcon}), help`
                  : 'pointer',
                ...(isMegaMenu && {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }),
              }}
            >
              <LinkText
                sx={{
                  opacity:
                    (currentRoute === el.path || activeCategory === el.name) &&
                      el.name !== activeProgramDisplayName
                      ? 1
                      : 0.8,
                  color: isDisabled
                    ? theme.newPalette.texts[60]
                    : el.path === currentRoute || isMegaMenu
                      ? theme.newPalette.texts[20]
                      : theme.newPalette.texts[44],
                  borderBottom:
                    currentRoute === el.path && !isDisabled
                      ? `2px solid ${theme.newPalette.texts[20]}`
                      : '2px solid transparent',
                  borderColor:
                    currentRoute === el.path ? theme.newPalette.texts[20] : 'transparent',
                  '&:hover': {
                    opacity: isDisabled ? 0.8 : 1,
                    ...(!isDisabled &&
                      isMegaMenu && { borderBottom: `2px solid ${theme.newPalette.texts[20]}` }),
                  },
                  ...(isMegaMenu && {
                    fontSize: theme.spacing(1.5),
                    fontStyle: 'normal',
                    lineHeight: '130%',
                    fontWeight: !isDisabled ? 500 : theme.typography.fontWeightRegular,
                  }),
                }}
              >
                {el.name}
              </LinkText>
              {isMegaMenu && (
                <Iconify
                  icon={'mdi:arrow-forward'}
                  sx={{
                    color: isDisabled ? theme.newPalette.texts[60] : theme.newPalette.texts[20],
                    width: theme.spacing(2),
                    height: theme.spacing(2),
                  }}
                />
              )}
            </MenuItem>
          );
          return isDisabled ? (
            <div
              key={el.name}
              ref={containerRef}
              onMouseEnter={handleMouseEnterContainer}
              onMouseLeave={handleMouseLeave}
              style={{ position: 'relative' }}
            >
              <Tooltip
                title={tooltipMessage}
                size="large"
                buttonLabel={programNavDisabledMessage.buttonLabel}
                formatButtonText={false}
                open={showTooltip && hoveredItem === el.name}
                ref={tooltipRef}
                placement={tooltipPlacement}
                onMouseEnter={handleTooltipMouseEnter}
                onMouseLeave={handleMouseLeave}
                buttonSx={{ width: 'fit-content', padding: theme.spacing(0.8, 1.5) }}
                onButtonClick={() => {
                  if (onClick) {
                    onClick();
                  }
                  router.push(PATH_PAGE.faqs);
                }}
                tooltipSx={tooltipSx}
              >
                {menuItemContent}
              </Tooltip>
            </div>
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
