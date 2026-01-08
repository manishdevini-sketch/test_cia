'use client';

// react
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';

// @mui
import {
  Box,
  SortDirection,
  Grid,
  Stack,
  Typography,
  useTheme,
  useMediaQuery,
  Fade,
} from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// types
import { ProjectOverview, ProjectOverviewArray } from 'src/validator/project';

// auth
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { ProgramEditorAccess } from 'src/auth/role-access-groups';

// constant
import { Status } from 'src/constants/projects';

// utils
import deepCopy from 'src/utils/deepCopy';

// static
import {
  tabNames,
  myProjectsLabels,
  fadeInTimeout,
  createProjectButton,
  noProjectsLabels,
} from 'src/_cmp_static';

// components
import EmptyDataState from '@/[programId]/NoDataState';
import NoProjects from '@/cmp-my-programs/[programId]/NoProjects';
import CardList from '@/cmp-my-programs/[programId]/(project-overview)/projects/CardList';
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { Filter } from 'src/stories/components/SearchAndFilters/SearchAndFilters';
import {
  FilterOption,
  TabSwitchFilter,
} from 'src/stories/components/TabSwitchFilter/TabSwitchFilter';
import { FilledButton } from 'src/stories/components/Button';
import { SkeletonLoading } from 'src/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from 'src/stories/components/SkeletonLoading/SkeletonLoading';
import { Search } from 'src/stories/components/Search/Search';
import { SelectComponent } from 'src/stories/components/Select/Select';

// hooks
import useProjects from 'src/hooks/backend/useProjects';

const NoProjectsMessage = ({
  selectedIndex,
  projects,
  programId,
}: {
  selectedIndex: number;
  projects: ProjectOverviewArray;
  programId: string;
}) => {
  const labels = ['in-progress', 'completed', 'draft'];
  const { noProjectsInStatus } = myProjectsLabels;
  const msg = noProjectsInStatus.replace('_projectStatus_', labels[selectedIndex]);

  const getProjectCountByStatus = (projectStatus: Status): number =>
    projects.filter((project) => {
      if (
        project.percentCompleted === 100 &&
        project.status !== Status.Draft &&
        projectStatus === Status.Complete
      ) {
        return true;
      }

      return projectStatus === project.status && (project?.percentCompleted ?? 0) < 100;
    }).length;

  const completed = useMemo(() => getProjectCountByStatus(Status.Complete), [projects]);
  const inProgress = useMemo(() => getProjectCountByStatus(Status.InProgress), [projects]);
  const draft = useMemo(() => getProjectCountByStatus(Status.Draft), [projects]);

  const createButtonLink = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.createNewProject}`;
  const buttonDetails = { ...createProjectButton, buttonLink: createButtonLink };

  if (draft > 0 && completed === 0 && inProgress === 0) {
    return (
      <EmptyDataState
        title={noProjectsLabels.draftTitle}
        subTitle={noProjectsLabels.draftOnlySubtitle}
        buttonDetails={buttonDetails}
      />
    );
  }

  if (draft > 0 && completed > 0 && inProgress === 0) {
    return (
      <EmptyDataState
        title={noProjectsLabels.draftTitle}
        subTitle={noProjectsLabels.draftAndCompletedSubtitle}
        buttonDetails={buttonDetails}
      />
    );
  }

  if (draft === 0 && completed > 0 && inProgress === 0) {
    return (
      <EmptyDataState
        title={noProjectsLabels.completedTitle}
        subTitle={noProjectsLabels.completedOnlySubtitle}
        buttonDetails={buttonDetails}
      />
    );
  }

  return (
    <Box mt={5}>
      <Typography>{msg}</Typography>
    </Box>
  );
};
interface MyProjectsProps {
  programId: string;
}

export enum Focus {
  Sort = 'sort',
  None = 'none',
}
export interface SortingOption {
  id: string;
  value: string;
  name: string;
}

function mapProjectToLabel(project: ProjectOverview) {
  if (project.percentCompleted === 100 || project.status === Status.Complete) {
    return Status.Complete;
  }
  if (project.status === Status.Draft) {
    return Status.Draft;
  }
  return Status.InProgress;
}

function applyFilter(
  status: Status,
  projects: ProjectOverviewArray,
  searchTerm: string,
  filters?: Filter
) {
  let filteredProjects = deepCopy(projects);

  filteredProjects = filteredProjects.filter(
    (proj: ProjectOverview) =>
      // apply status
      mapProjectToLabel(proj) === status &&
      // apply search query
      (searchTerm ? proj.title.toLowerCase().includes(searchTerm.toLowerCase()) : true) &&
      // apply filters
      filters &&
      Object.keys(filters).every(
        (key) => filters[key]?.length === 0 || filters[key]?.includes(proj[key])
      )
  );
  return filteredProjects;
}

function MyProjects({ programId }: MyProjectsProps) {
  const [filters] = useState<Filter>({ status: [], stakeholderGroup: [] });
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [status, setStatus] = useState<Status>(Status.InProgress);
  const [activeProjects, setActiveProjects] = useState<ProjectOverviewArray>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sortOption, setSortOption] = useState<string>('High risk to low risk');
  const [numMatchingItems, setNumMatchingItems] = useState<number[]>([]);
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [showContent, setShowContent] = useState<boolean>(true);
  const [clickedOnTab, setClickedOnTab] = useState<boolean>(false);

  const { projects, isLoadingProjects, isValidatingProjects } = useProjects(programId);

  const optionData: FilterOption[] = [
    { label: Status.InProgress, displayName: tabNames.inProgress },
    { label: Status.Complete, displayName: tabNames.complete },
    { label: Status.Draft, displayName: tabNames.draft },
  ];

  const onSwitchTab = useCallback(
    (index: number) => {
      if (index !== selectedIndex) {
        setIsLoading(true);
        setSelectedIndex(index);
        setStatus(optionData[index].label as Status);
      }
    },
    [selectedIndex, optionData]
  );

  const theme = useTheme();
  const isLargeScreen = useMediaQuery(theme.breakpoints.up('lg'));
  const isExtraLargeScreen = useMediaQuery(theme.breakpoints.up('xl'));
  const getSortWidth = () => {
    if (isLargeScreen) {
      return 316;
    }
    if (isExtraLargeScreen) {
      return 398;
    }
    return 200;
  };

  const customApplySort = (projectList, columnName, sortDir) => {
    const sortedProjects = projectList.slice().sort((a, b) => {
      const getTitle = (project) => project.title?.toLowerCase() || '';

      if (columnName === 'title') {
        const titleA = getTitle(a);
        const titleB = getTitle(b);
        return sortDir === 'asc' ? titleA.localeCompare(titleB) : titleB.localeCompare(titleA);
      }

      if (columnName === 'riskLevel') {
        const riskOrder = { High: 3, Medium: 2, Low: 1, Unknown: 0 };
        const riskA = a.riskLevel ? riskOrder[a.riskLevel] : riskOrder.Unknown;
        const riskB = b.riskLevel ? riskOrder[b.riskLevel] : riskOrder.Unknown;

        if (riskA !== riskB) {
          return sortDir === 'asc' ? riskA - riskB : riskB - riskA;
        }

        // Secondary sort by title in A to Z order
        return getTitle(a).localeCompare(getTitle(b));
      }

      if (columnName === 'modifiedOn') {
        const dateA = new Date(a.modifiedOn).getTime();
        const dateB = new Date(b.modifiedOn).getTime();
        if (!Number.isNaN(dateA) && !Number.isNaN(dateB) && dateA !== dateB) {
          return sortDir === 'asc' ? dateA - dateB : dateB - dateA;
        }
        // Secondary sort by title in A to Z order
        return getTitle(a).localeCompare(getTitle(b));
      }

      // Default to secondary sort by title in A to Z order
      return getTitle(a).localeCompare(getTitle(b));
    });
    return sortedProjects;
  };

  const projectSortOptions: SortingOption[] = [
    { id: '1', value: 'A to Z', name: 'A to Z' },
    { id: '2', value: 'Z to A', name: 'Z to A' },
    { id: '3', value: 'High risk to low risk', name: 'High risk to low risk' },
    { id: '4', value: 'Low risk to high risk', name: 'Low risk to high risk' },
    { id: '5', value: 'Last modified, newest', name: 'Last modified, newest' },
    { id: '6', value: 'Last modified, oldest', name: 'Last modified, oldest' },
  ];

  const applySortingBasedOnOption = (option: string) => {
    let columnName: string;
    let sortDir: SortDirection;

    switch (option) {
      case 'A to Z':
        columnName = 'title';
        sortDir = 'asc';
        break;
      case 'Z to A':
        columnName = 'title';
        sortDir = 'desc';
        break;
      case 'High risk to low risk':
        columnName = 'riskLevel';
        sortDir = 'desc';
        break;
      case 'Low risk to high risk':
        columnName = 'riskLevel';
        sortDir = 'asc';
        break;
      case 'Last modified, newest':
        columnName = 'modifiedOn';
        sortDir = 'desc';
        break;
      case 'Last modified, oldest':
        columnName = 'modifiedOn';
        sortDir = 'asc';
        break;
      default:
        return;
    }
    setActiveProjects((prevProjects) => customApplySort(prevProjects, columnName, sortDir));
  };

  const handleSortChange = (selectedValue: string[]) => {
    const newSortOption = selectedValue[0];
    setSortOption(newSortOption);
    applySortingBasedOnOption(newSortOption);
  };
  const getMaxSearchItemsTab = (arr) => {
    let maxIndex = 0;
    // eslint-disable-next-line no-plusplus
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] > arr[maxIndex]) {
        maxIndex = i;
      }
    }
    return maxIndex;
  };

  useEffect(() => {
    // Simulate loading delay
    setIsLoading(true);
    const timer = setTimeout(() => {
      if (!isLoadingProjects && !isValidatingProjects) {
        const newprojs = applyFilter(status, projects, searchTerm, filters);
        setActiveProjects(newprojs);
        setIsLoading(false);
      }
      const matchingItems = optionData.map(
        (option) => applyFilter(option.label as Status, projects, searchTerm, filters).length
      );

      setNumMatchingItems(matchingItems);
      applySortingBasedOnOption(sortOption);
    }, 500);

    return () => clearTimeout(timer);
  }, [status, filters, projects, searchTerm]);

  useEffect(() => {
    applySortingBasedOnOption(sortOption);
  }, [sortOption]);

  const renderNoProjectsMessage = () => {
    if (searchTerm && activeProjects.length === 0) {
      return (
        <Typography sx={{ mt: theme.spacing(5) }}>
          Your keyword search delivered zero matches. Try again with different keywords.
        </Typography>
      );
    }
    return (
      <NoProjectsMessage selectedIndex={selectedIndex} projects={projects} programId={programId} />
    );
  };

  useEffect(() => {
    if (!isLoadingProjects && !isValidatingProjects)
      setShowContent(projects && projects.length > 0);
  }, [isLoadingProjects, isValidatingProjects, projects]);

  const tabSwitchSearchAndSelectProjects =
    !projects || projects.length === 0 ? (
      <NoProjects programId={programId} />
    ) : (
      <Stack direction="column" rowGap={5}>
        <Stack direction="row" justifyContent="space-between" sx={{ whiteSpace: 'nowrap' }}>
          <SectionTitle title="My projects" sx={{ width: 'fit-content' }} />
          <RoleBasedGuard allowedRoles={ProgramEditorAccess}>
            <FilledButton
              link={`${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.createNewProject}`}
              icon={'ep:plus'}
              sx={{ textTransform: 'none' }}
              aria-label={myProjectsLabels.createProjectLabel}
            >
              {myProjectsLabels.createProject}
            </FilledButton>
          </RoleBasedGuard>
        </Stack>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
          <TabSwitchFilter
            filterArray={projects.map((project) => ({
              label: mapProjectToLabel(project),
              displayName: project.title,
            }))}
            options={optionData}
            numMatchingItems={numMatchingItems}
            selectedIndex={selectedIndex}
            onSelectIndex={(e) => {
              setClickedOnTab(true);
              onSwitchTab(e);
            }}
          />
          <Stack direction="row" columnGap={0.75} ref={queryRef}>
            <Search
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setClickedOnTab(false);
              }}
              onSubmit={(event) => {
                event.preventDefault();
              }}
              sx={{ alignSelf: 'flex-end' }}
              inputSx={{
                minWidth: { xl: 398, lg: 316, xs: 'auto' },
                maxWidth: { xl: 'auto', lg: 'auto', xs: 200 },
              }}
            />
            <SelectComponent
              options={projectSortOptions}
              width={getSortWidth()}
              height={47}
              multiple={false}
              isDisabled={false}
              statusMode={false}
              isEditMode
              hasError={false}
              titleText="Sort by"
              onSelect={handleSortChange}
              value={[sortOption]}
              titleSxProps={{ mt: 0 }}
              formControlSxProps={{ mb: 0 }}
            />
          </Stack>
        </Stack>
      </Stack>
    );

  return (
    <Stack direction="column" rowGap={5}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SECTION_TITLE}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{ alignItems: 'normal' }}
      >
        {isLoadingProjects || isValidatingProjects ? null : tabSwitchSearchAndSelectProjects}
      </SkeletonLoading>

      <Fade in={showContent} unmountOnExit>
        <Stack>
          {!activeProjects.length && !isLoading && renderNoProjectsMessage()}

          {/* projects list */}
          {isLoading ? (
            <Grid container spacing={1.25} sx={{ alignItems: 'stretch' }}>
              {/* Do I add more arrays? It's very similar to ChangeProgram. Maybe a to-do to create a reusable template? */}
              <SkeletonLoading variant={SkeletonLoadingType.CARDS} sx={{ width: '100%' }} />
            </Grid>
          ) : (
            <Fade
              in={activeProjects.length > 0}
              timeout={{ enter: fadeInTimeout, exit: fadeInTimeout }}
            >
              <Grid sx={{ width: '100%' }}>
                <CardList programId={programId} activeTabProjects={activeProjects} />
              </Grid>
            </Fade>
          )}
        </Stack>
      </Fade>
    </Stack>
  );
}

export default MyProjects;
