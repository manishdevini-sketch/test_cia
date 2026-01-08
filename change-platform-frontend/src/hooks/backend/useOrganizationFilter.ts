'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setOrganizationOption,
  setErrorOrganizationOption,
} from 'src/redux/slices/organizationFilter';

// fallbackimport
import { fallbackOrganizationOption } from 'src/fallback/cmp/organizationFilter';

// utils
import fetcher from 'src/utils/fetcher';
import handleSuccessfulApiResponse from 'src/utils/handleSuccessfulApiResponse';

// config
import config from '@/config';

// validator
import {
  OrganizationOptionData,
  OrganizationOptionSchema,
} from 'src/validator/organization-filters';

// routes
import { PATH_API } from 'src/routes/paths';

// types
import { PageType } from 'src/@types/organizationFilters';
import { LevelType } from 'src/@types/global';
import { Level } from 'src/constants/levels';

interface IUseOrganizationFilterProps {
  clientId: string | undefined;
  projectId?: string;
  programId?: string;
  pageType: PageType;
}

const useOrganizationFilter = ({
  clientId,
  projectId,
  programId,
  pageType,
}: IUseOrganizationFilterProps) => {
  const { organizationOption, errorOrganizationOption } = useSelector(
    (state: TRootState) => state.organizationFilter
  );

  if (!projectId && !programId) {
    throw new Error('Error: Either project or program ID needs to be given.');
  }

  const dispatch = useDispatch();
  const isProjectLevel = !!projectId;
  const id = isProjectLevel ? projectId : programId;
  const level = isProjectLevel ? LevelType.PROJECT : LevelType.PROGRAM;

  // Organization Options

  const handleOrganizationOptionsGetError = (error) => {
    dispatch(setErrorOrganizationOption(error?.message.toString() || 'Validation failed'));
    dispatch(setOrganizationOption(fallbackOrganizationOption));
  };

  const filterMetaDataApi =
    id && clientId && level
      ? `${config.apiBaseUrl}${PATH_API.backendAdmin}/v6/filter-meta-data?clientId=${clientId}&id=${id}&level=${level}&pageType=${pageType}`
      : null;

  const {
    mutate: _mutateOrganizationOptions,
    isLoading: isLoadingOrganizationOption,
    isValidating: isValidatingOrganizationOption,
  } = useSWR(filterMetaDataApi, fetcher, {
    revalidateOnFocus: false,
    onSuccess: (res: { success: boolean; data: OrganizationOptionData }) => {
      // If the level is project, we need to add an index to the id to avoid duplicate keys
      if (!res?.data) {
        dispatch(setErrorOrganizationOption('Fetching failed'));
        dispatch(setOrganizationOption(fallbackOrganizationOption));
      } else {
        const data = {
          ...res?.data,
          allMasterData: {
            ...res?.data?.allMasterData,
            level: isProjectLevel
              ? res?.data?.allMasterData?.level?.map((item, index) =>
                  item.level === Level.Level4 ? { ...item, id: `${item.id}_${index}` } : item
                )
              : res?.data?.allMasterData?.level?.filter((item) => item.level !== Level.Level4),
          },
        };
        handleSuccessfulApiResponse(
          data,
          setOrganizationOption,
          OrganizationOptionSchema,
          handleOrganizationOptionsGetError,
          dispatch
        );
      }
    },
    onError: (res: { success: boolean; error: string }) => {
      dispatch(setErrorOrganizationOption(res?.error?.toString() || 'Fetching failed'));
      dispatch(setOrganizationOption(fallbackOrganizationOption));
    },
  });

  return {
    // Loading states
    isLoadingOrganizationOption,

    // Validating states
    isValidatingOrganizationOption,

    // Error states
    errorOrganizationOption,

    // Response data
    organizationOption,
  };
};

export default useOrganizationFilter;
