'use client';

// react
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';

// @mui
import {
  Grid,
  Stack,
  useTheme,
  SortDirection,
  Typography,
  Box,
  useMediaQuery,
  Fade,
} from '@mui/material';

// constant
import { Status } from 'src/constants/projects';

// utils
import deepCopy from 'src/utils/deepCopy';

// static
import {
  breadCrumbsTitle,
  tabNames,
  fadeInTimeout,
  recentPrograms,
  noProgramsLabels,
  createProgramButton,
} from 'src/_cmp_static';

// components
import EmptyDataState from '@/cmp-my-programs/[programId]/NoDataState';
import CardList from '@/cmp-my-programs/[programId]/(project-overview)/projects/CardList';
import { Filter } from 'src/stories/components/SearchAndFilters/SearchAndFilters';
import { FilledButton } from 'src/stories/components/Button';
import { SectionTitle } from 'src/stories/components/SectionTitle';
import {
  FilterOption,
  TabSwitchFilter,
} from 'src/stories/components/TabSwitchFilter/TabSwitchFilter';
import { SkeletonLoading } from 'src/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from 'src/stories/components/SkeletonLoading/SkeletonLoading';
import { Search } from 'src/stories/components/Search/Search';
import { SelectComponent } from 'src/stories/components/Select/Select';
import NoPrograms from '@/cmp-my-programs/NoPrograms';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// hooks
import usePrograms from 'src/hooks/backend/usePrograms';
import useRoles from 'src/hooks/useRoles';

// validator
import { ProgramOverview, ProgramOverviewArray } from 'src/validator/program';

// path
import { PATH_PAGE } from 'src/routes/paths';

// auth
import { OrganizationEditorAccess } from 'src/auth/role-access-groups';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';

const NoProgramsMessage = ({ selectedIndex, programs, isEditor }) => {
  const labels = ['in-progress', 'completed', 'draft'];
  const status = labels[selectedIndex];

  const getProgramCountByStatus = (programStatus: Status): number =>
    programs.filter((program) => {
      if (
        program.percentCompleted === 100 &&
        program.status !== Status.Draft &&
        programStatus === Status.Complete
      ) {
        return true;
      }

      return programStatus === program.status && program.percentCompleted < 100;
    }).length;

  const completed = useMemo(() => getProgramCountByStatus(Status.Complete), [programs]);
  const inProgress = useMemo(() => getProgramCountByStatus(Status.InProgress), [programs]);
  const draft = useMemo(() => getProgramCountByStatus(Status.Draft), [programs]);

  const createButtonLink = `${PATH_PAGE.createNewProgram}`;
  const buttonDetails = { ...createProgramButton, buttonLink: createButtonLink };

  if (draft > 0 && completed === 0 && inProgress === 0) {
    return (
      <EmptyDataState
        title={noProgramsLabels.draftTitle}
        subTitle={noProgramsLabels.draftOnlySubtitle}
        buttonDetails={buttonDetails}
      />
    );
  }

  if (draft > 0 && completed > 0 && inProgress === 0) {
    return (
      <EmptyDataState
        title={noProgramsLabels.draftTitle}
        subTitle={noProgramsLabels.draftAndCompletedSubtitle}
        buttonDetails={buttonDetails}
      />
    );
  }

  if (draft === 0 && completed > 0 && inProgress === 0) {
    return (
      <EmptyDataState
        title={noProgramsLabels.completedTitle}
        subTitle={noProgramsLabels.completedOnlySubtitle}
        buttonDetails={buttonDetails}
      />
    );
  }

  return (
    <Box mt={5}>
      <NoDataMessage
        programId={''}
        content={'programs'}
        activeLabel={status}
        isTabSwitch
        isCreateMode={isEditor}
      />
    </Box>
  );
};

export enum Focus {
  Sort = 'sort',
  None = 'none',
}
export interface SortingOption {
  id: string;
  value: string;
  name: string;
}
function mapProgramToLabel(program: ProgramOverview) {
  if (program.percentCompleted === 100 || program.status === Status.Complete) {
    return Status.Complete;
  }
  if (program.status === Status.Draft) {
    return Status.Draft;
  }
  return Status.InProgress;
}

function applyFilter(
  status: Status,
  programs: ProgramOverviewArray,
  searchTerm: string,
  filters?: Filter
) {
  let filteredPrograms = deepCopy(programs);

  filteredPrograms = filteredPrograms.filter(
    (prog: ProgramOverview) =>
      // apply status
      mapProgramToLabel(prog) === status &&
      // apply search query
      (searchTerm ? prog.title.toLowerCase().includes(searchTerm.toLowerCase()) : true) &&
      // apply filters
      filters &&
      Object.keys(filters).every(
        (key) => filters[key]?.length === 0 || filters[key]?.includes(prog[key])
      )
  );
  return filteredPrograms;
}

export default function ChangePrograms() {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const isEditor = roleProvidesAccess(OrganizationEditorAccess);
  const { programs, isLoadingPrograms, isValidatingPrograms } = usePrograms();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activePrograms, setActivePrograms] = useState<ProgramOverviewArray>(programs);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [status, setStatus] = useState<Status>(Status.InProgress);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filters] = useState<Filter>({ status: [] });
  const [sortOption, setSortOption] = useState<string>('High risk to low risk');
  const [numMatchingItems, setNumMatchingItems] = useState<number[]>([]);
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [showContent, setShowContent] = useState<boolean>(true);
  const [clickedOnTab, setClickedOnTab] = useState<boolean>(false);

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

  const customApplySort = (programList, columnName, sortDir) => {
    const sortedPrograms = programList.slice().sort((a, b) => {
      const getTitle = (program) => program.title?.toLowerCase() || '';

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
    return sortedPrograms;
  };

  const programSortOptions: SortingOption[] = [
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
    setActivePrograms((prevPrograms) => customApplySort(prevPrograms, columnName, sortDir));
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
    setIsLoading(true);
    const timer = setTimeout(() => {
      if (!isLoadingPrograms && !isValidatingPrograms) {
        const newprogs = applyFilter(status, programs as ProgramOverviewArray, searchTerm, filters);
        setActivePrograms(newprogs);
        setIsLoading(false);
      }
      const matchingItems = optionData.map(
        (option) =>
          applyFilter(option.label as Status, programs as ProgramOverviewArray, searchTerm, filters)
            .length
      );

      setNumMatchingItems(matchingItems);
      applySortingBasedOnOption(sortOption);
    }, 500);

    // Cleanup function to clear the timeout
    return () => clearTimeout(timer);
  }, [status, filters, programs, isLoadingPrograms, isValidatingPrograms, searchTerm]);

  useEffect(() => {
    applySortingBasedOnOption(sortOption);
  }, [sortOption]);

  const renderNoProgramsMessage = () => {
    if (searchTerm && activePrograms.length === 0) {
      return (
        <Typography sx={{ mt: theme.spacing(5) }}>
          Your keyword search delivered zero matches. Try again with different keywords.
        </Typography>
      );
    }
    return (
      <NoProgramsMessage selectedIndex={selectedIndex} programs={programs} isEditor={isEditor} />
    );
  };

  useEffect(() => {
    if (!isLoadingPrograms && !isValidatingPrograms)
      setShowContent(programs && programs.length > 0);
  }, [isLoadingPrograms, isValidatingPrograms, programs]);

  return (
    <Stack direction="column" rowGap={5}>
      <SkeletonLoading
        variant={SkeletonLoadingType.SECTION_TITLE}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{ alignItems: 'normal' }}
      >
        {isLoadingPrograms || isValidatingPrograms ? null : !programs || programs.length === 0 ? (
          <NoPrograms />
        ) : (
          <Stack direction="column" rowGap={5}>
            <Stack direction="row" justifyContent="space-between" sx={{ whiteSpace: 'nowrap' }}>
              <SectionTitle
                title={recentPrograms.title}
                subtitle={recentPrograms.subtitle}
                sx={{ width: 'fit-content' }}
              />

              {/* Create New Program Button  */}
              <RoleBasedGuard allowedRoles={OrganizationEditorAccess}>
                <FilledButton link={`${PATH_PAGE.createNewProgram}`} icon={'ep:plus'}>
                  {breadCrumbsTitle.add}
                </FilledButton>
              </RoleBasedGuard>
            </Stack>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
              <TabSwitchFilter
                filterArray={programs.map((program) => ({
                  label: mapProgramToLabel(program),
                  displayName: program.title,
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
                  options={programSortOptions}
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
        )}
      </SkeletonLoading>

      <Fade in={showContent} unmountOnExit>
        <Stack>
          {!activePrograms.length && !isLoading && renderNoProgramsMessage()}

          {/* programs list */}
          {isLoading ? (
            <Grid container spacing={1.25} sx={{ alignItems: 'stretch' }}>
              {Array.from(new Array(6)).map((_, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <Grid item key={index} sx={{ display: 'flex', minWidth: '100%' }}>
                  <SkeletonLoading variant={SkeletonLoadingType.CARDS} sx={{ width: '100%' }} />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Fade
              in={activePrograms.length > 0}
              timeout={{ enter: fadeInTimeout, exit: fadeInTimeout }}
            >
              <Grid sx={{ width: '100%' }}>
                <CardList activeTabPrograms={activePrograms} />
              </Grid>
            </Fade>
          )}
        </Stack>
      </Fade>
    </Stack>
  );
}
