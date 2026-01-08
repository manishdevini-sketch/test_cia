/* eslint-disable guard-for-in */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable eqeqeq */

'use client';

import { get, isNull, isUndefined } from 'lodash';
// react
import { use, useEffect, useState } from 'react';

// next
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

// @mui
import { Box, Stack, styled, useTheme } from '@mui/material';

// lodash
import _isEqual from 'lodash/isEqual';

// zod
import { ZodError } from 'zod';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import {
  impactDetailInitialState,
  setImpactDataDetails,
} from 'src/redux/slices/changeImpactDetail';
import { addNotification } from 'src/redux/slices/notification';

// layout
import Layout from 'src/layouts';
import PageLayout from 'src/layouts/PageLayout';

// components
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { MultiActionButton } from 'src/stories/components/Button';
import { PreventUnsavedStateLoss } from 'src/stories/components/PreventUnsavedStateLoss';
import { ImpactOverview } from '@/change-impact-detail/ImpactOverview';
import AttributeTable from '@/change-impact-detail/AttributeTable';
import DeletionModal from 'src/stories/components/DeletionModal/DeletionModal';
import { DiscardChangesModal } from '@/stories/components/DeletionModal/DiscardChangesModal';
import {
  flattenNestedData,
  NestedData,
  getLowestColumnName,
} from '@/stories/components/AddCategoryListModal/utils';
import {
  getBPHColumnName,
  getCategoryNameByKey,
  CATEGORIES_KEY_LIST,
  getCategoriesKeyByName,
} from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/PageConfiguration';

// hooks
import useProject from 'src/hooks/backend/useProject';
import useProgram from 'src/hooks/backend/useProgram';
import useMasterData from 'src/hooks/backend/useMasterData';
import useProjectChangeImpacts from 'src/hooks/backend/useProjectChangeImpacts';
import useRoles from 'src/hooks/useRoles';
import useAuth from 'src/hooks/useAuth';
import useProjectChangeImpactsBatchDelete from 'src/hooks/backend/useProjectChangeImpactsBatchDelete';
import useLinkClickHandler from 'src/hooks/useLinkClickHandler';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { NotificationAlert } from '@/stories/components/Notification';
import { ModalType } from 'src/@types/formPageConfiguration';
import { STATUS } from 'src/layouts/global';

// validator
import { CIDetail } from 'src/validator/change-impacts';
import { ChangeImpactDetailValidationSchema } from 'src/validator/forms/change-impacts';
import { ReferenceData } from 'src/validator/referenceData';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// cmp static
import {
  cIActionButtonTitle,
  ciBreadCrumbsTitle,
  categoryDefaultLabels,
  communicationlocationErrorText,
} from 'src/_cmp_static';
import {
  ciTblDeleteSuccessMessage,
  ciTblDeleteErrorMessage,
  deleteChangeImpact,
  ciTblUpdateSuccessMessage,
  ciTbSuccessMessage,
  ciTbErrorMessage,
  NO_IMPACT_RECOMMENDATION,
  ALERT_NOTIFICATION,
} from 'src/_cmp_static/_validation_modal';

// constants
import { SubcategoriesEnum } from 'src/constants/changeImpact';

// auth
import RoleBasedGuard, { withRoleBasedGuard } from 'src/guards/RoleBasedGuard';
import { ProjectEditorAccess, ProjectViewerAccess } from 'src/auth/role-access-groups';

// utils
import { updateData } from 'src/utils/utils';
import useProjectChangeImpactSummary from 'src/hooks/backend/useProjectChangeImpactSummary';
//  --------------------------------------------------------------------

const StickyBox = styled(Box)(({ theme }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: theme.palette.common.white,
}));

export interface ErrorsInterface {
  [key: string]: string;
}
export interface IHandleForm {
  value: number | string | Date | string[] | { [key: string]: string }[] | undefined;
  name: string;
  categoryName?: string;
  keyName?: string;
  rowId?: string;
  subRowId?: string;
  subKeyName?: string;
  id?: string;
}
export interface GenericChildProps {
  changeImpactDetails: CIDetail;
  changeImpactTemporary: IChangeImpactTemporary;
  isAddImpact: boolean;
  isEditMode: boolean;
  showEditIcon: boolean;
  onDividerClick: () => void;
  isErrorFree: boolean;
  hasError?: boolean;
  errorMessage?: string;
  errors: ErrorsInterface;
  manipulate?: ({ name, func }: { name: string; func: (value: string[]) => string[] }) => void;
  onFormChange?: ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => void;
  onChangeCategories?: ({ categoryName, value, name }: IHandleForm) => void;
  onAdd?: (key: string, item: Record<string, unknown>) => void;
  onDelete?: (key: string, index: number) => void;
  handleGetlevel04Ids?: (data: IChangeImpactTemporary) => any[];
  organizationOptions?: ReferenceData;
  subcategories: any[];
  subCategoryScoreApplyValue?: subCategoryScoreApplyValueInterface;
  setSubCategoryScoreApplyValue?: (object) => void;
  handleSubcategoryScoreValueCheckBox?: (string) => void;
  calculateWithAIAlert?: string;
  oldCIDetails?: {
    people: {};
    process: {};
    technology: {};
    degreeOfImpactPeople: string;
    degreeOfImpactProcess: string;
    degreeOfImpactTechnology: string;
    aiGeneratedFields: string[];
  };
  hasLocationError?: boolean;
}

export interface subCategoryScoreApplyValueInterface {
  isSwitchApplyToAllAISScore: boolean;
  degreeOfImpactPeople: boolean;
  degreeOfImpactProcess: boolean;
  degreeOfImpactTechnology: boolean;
  peoplePrevStateForSubCategory: object | null;
  processPrevStateForSubCategory: object | null;
  technologyPrevStateForSubCategory: object | null;
  degreeOfImpactPeoplePrevStateCategory: string | null;
  degreeOfImpactProcessPrevStateCategory: string | null;
  degreeOfImpactTechnologyPrevStateCategory: string | null;
}

interface INotes {
  notes?: string | null;
  modifiedBy?: string | null;
  modifiedOn?: string | null;
}

export interface IChangeImpactTemporary extends CIDetail {
  locations?: string[] | null;
  notes?: INotes | null;
}

interface IChangeImpactDetail {
  params: { programId: string; projectId: string; impactId: string };
}

/**
 * Enriches a change impact object by deriving and setting hierarchical IDs (level 1 and level 2)
 * based on the selected level 3 IDs using a provided key structure.
 *
 * This function uses nested reference data to derive higher-level IDs (level 1 and level 2)
 * from the deepest level (level 3) in the provided `changeImpact` object.
 *
 * @param {CIDetail} changeImpact - The change impact detail object containing selectedKey IDs.
 * @param {NestedData[]} nestedData - The nested reference data structure that contains the data mappings.
 * @param {Object} keyMapping - An object mapping for levels 1, 2, and 3 to the respective property names in changeImpact.
 * @param {Object} mappingRule - The mapping rule for nested data that relates the levels (e.g., level2 -> 'level_2').
 * @param {String} selectedKey - The selected key for filtering the items.
 *
 * @returns {CIDetail} The updated change impact object with derived level 1 and level 2 IDs added.
 * If selectedKey is empty, all fields are set to undefined.
 */
function withDerivedIdsFromDeepestLevel(
  changeImpact: CIDetail,
  nestedData: NestedData[],
  keyMapping: { level1Key: string; level2Key: string; level3Key: string },
  mappingRule: { [key: string]: string },
  selectedKey?: string
): CIDetail {
  const updatedChangeImpact = { ...changeImpact };

  const { level1Key, level2Key, level3Key } = keyMapping;

  const flattenedData = flattenNestedData(nestedData, mappingRule, level1Key);

  const newSelectedKey = selectedKey || level3Key;

  // Filter items based on the selected level 3 IDs
  const newItems = flattenedData.filter((fd) =>
    (updatedChangeImpact[newSelectedKey] as string[])?.includes(fd.id)
  );

  const uniquePaths = Array.from(
    new Set(newItems.flatMap((d) => (d.filters ?? []).map((f) => JSON.stringify(f))))
  ).map((f) => JSON.parse(f));

  if (uniquePaths?.length > 0) {
    if (newSelectedKey === level3Key) {
      updatedChangeImpact[level2Key] = [
        ...new Set(
          uniquePaths.filter((path) => path.filterKey === level2Key).map((path) => path.filterValue)
        ),
      ];
    }

    if (newSelectedKey !== level1Key) {
      updatedChangeImpact[level1Key] = [
        ...new Set(
          uniquePaths.filter((path) => path.filterKey === level1Key).map((path) => path.filterValue)
        ),
      ];
    }
  } else if (newItems.length === 0) {
    // This part is to remove the values, by setting the outermost level to an empty array
    // and not provide the inner levels. For more info, see ticket 24882
    updatedChangeImpact[level3Key] = undefined;
    updatedChangeImpact[level2Key] = undefined;
    updatedChangeImpact[level1Key] = [];
  }

  return updatedChangeImpact;
}

function ChangeImpactDetail({ params }: IChangeImpactDetail) {
  const { programId, projectId, impactId } = params;
  const changeImpactRoute = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.changeImpactsAnalysis}`;
  const tableAnchor = '#CITable';

  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();
  const { enterpriseUserAccount, clientInfo } = useAuth();
  const { activeImpactOverview } = useSelector((state: TRootState) => state.changeImpactDetail);
  const { activeChangeImpactDetails } = useSelector(
    (state: TRootState) => state.changeImpactDetail
  );
  const changeImpactDegreeOfSubCategory = useSelector(
    (state: TRootState) => state.changeImpact.ciDetail
  );
  const { isBulkUploadOpen } = useSelector((state: TRootState) => state.common);
  enum subcategoryTitle {
    people = 'People',
    process = 'Process',
    technology = 'Technology',
  }
  enum subcatergory {
    employeeExperience = 'Employee experience',
    leadership = 'Leadership',
    cultureAndBehavior = 'Culture and behavior',
    learningOrSkilling = 'Learning and skilling',
    IDE = 'Inclusion and diversity',
    governance = 'Governance',
    opModel = 'Operating model',
    orgDesign = 'Organizational design',
    processAndProcedures = 'Process and procedures',
    sustainability = 'Sustainability',
    rolesAndResponsibilities = 'Roles and responsibilities',
    waysOfWorking = 'Ways of working',
    dataAndAnalytics = 'Data and analytics',
    insightsAndReporting = 'Insights and reporting',
    security = 'Security',
    systemsAndPlatforms = 'Systems and platforms',
    toolsAndTemplates = 'Tools and templates',
  }
  const subcategories: any[] = [];
  if (changeImpactDegreeOfSubCategory !== null) {
    for (const prop in changeImpactDegreeOfSubCategory) {
      if (prop === 'people' || prop === 'process' || prop === 'technology') {
        const mainStatus =
          prop === 'people'
            ? activeChangeImpactDetails.degreeOfImpactPeople
            : prop === 'process'
              ? activeChangeImpactDetails.degreeOfImpactProcess
              : prop === 'technology'
                ? activeChangeImpactDetails.degreeOfImpactTechnology
                : null;
        const selectionOptions: any[] = [];
        if (changeImpactDegreeOfSubCategory[prop] !== null) {
          const subCategoryData = changeImpactDegreeOfSubCategory[prop];

          for (const ctg in subCategoryData) {
            if (subCategoryData[ctg] != null) {
              // @ts-ignore
              const commentData = {
                title: subcatergory[ctg],
                status: changeImpactDegreeOfSubCategory[prop]?.[ctg] ?? null,
              };
              selectionOptions.push(commentData);
            }
          }
        }
        const subcategoryObj = {
          title: subcategoryTitle[prop],
          mainStatus,
          selectionOptions,
        };
        subcategories.push(subcategoryObj);
      }
    }
  }

  // set initial state based on role
  const userCanEdit = roleProvidesAccess(ProjectEditorAccess);

  /** ADD / EDIT state detection */
  const isAddImpactInit = searchParams?.get(`isAddImpact`)?.toLowerCase() === 'true';

  const [isEditMode, setIsEditMode] = useState<boolean>(userCanEdit && isAddImpactInit);
  // errors
  const [isErrorFree, setIsErrorFree] = useState<boolean>(true);
  const [errors, setErrors] = useState<ErrorsInterface>({});
  // flag if the page state is dirty
  const [isDirty, setIsDirty] = useState(false);
  // is saving
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);

  // changeImpactDetails data coming from redux state and used for displaying the values
  const [changeImpactDetails, setChangeImpactDetails] =
    useState<CIDetail>(impactDetailInitialState);

  // changeImpactTemporary is for the onchange for the textfields
  const [ciTemporary, setCITemporary] = useState<CIDetail>(impactDetailInitialState);

  // form is for the onchange for the textfields
  const [form, setForm] = useState<IChangeImpactTemporary>({
    ...impactDetailInitialState,
  });

  const { isOpenBanner, timeRemaining } = useSelector(
    (state: TRootState) => state.projectNotification
  );

  const { project, isLoadingProject, isValidatingProject } = useProject(programId, projectId);
  const { program, isValidatingProgram, isLoadingProgram } = useProgram(programId);

  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState<boolean>(false);
  const [targetUrl, setTargetUrl] = useState<string>('');

  // this state is used for notification on select of Calculated with AI
  const [calculateWithAIAlert, setCalculatedWithAIAlert] = useState<string>('');
  const [subCategoryScoreApplyValue, setSubCategoryScoreApplyValue] =
    useState<subCategoryScoreApplyValueInterface>({
      isSwitchApplyToAllAISScore: false,
      degreeOfImpactPeople: false,
      degreeOfImpactProcess: false,
      degreeOfImpactTechnology: false,
      peoplePrevStateForSubCategory: null,
      processPrevStateForSubCategory: null,
      technologyPrevStateForSubCategory: null,
      degreeOfImpactPeoplePrevStateCategory: '',
      degreeOfImpactProcessPrevStateCategory: '',
      degreeOfImpactTechnologyPrevStateCategory: '',
    });

  const {
    createChangeImpact,
    updateChangeImpact,
    ciDetail,
    mutateProjectCIStakeholderPerc,
    mutateProjectCIInsights,
    responseCIDetail
  } = useProjectChangeImpacts(projectId, impactId);
  const { mutateProjectCISummary } = useProjectChangeImpactSummary(projectId, impactId);

  const { ciBatchDelete } = useProjectChangeImpactsBatchDelete();

  const { referenceData, getLevel04Locations } = useReferenceData({ projectId });
  const [hasLocationError, setHasLocationError] = useState(false);
  const locationColumnName = getLowestColumnName(
    referenceData?.locations as NestedData[],
    ModalType.LOCATION
  );

  const { projectNotification, mutateProjectNotification } = useProjectNotification();

  const handleGetlevel04Ids = (stackholdersData: any) => {
    const uniqueLevel04Ids = [...new Set(stackholdersData?.level04?.map((item) => item.id))];
    const response = getLevel04Locations(uniqueLevel04Ids);

    return response;
  };

  // If the user has changes in the details and does not save them, and click any link, a discard modal will pop up.
  useLinkClickHandler(isDirty, setTargetUrl);

  useEffect(() => {
    dispatch(setImpactDataDetails(ciDetail));
  }, [ciDetail, dispatch]);

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.ChangeImpacts }));
  }, []);

  useEffect(() => {
    if (!isAddImpactInit) {
      const tempCIDetail = {
        ...activeChangeImpactDetails,
      };
      setCITemporary(tempCIDetail);
      setChangeImpactDetails(tempCIDetail);
    }
  }, [activeChangeImpactDetails]);

  const handleSetChangeImpactTemporary = () => {
    setCITemporary({
      ...changeImpactDetails,
    });
  };

  useEffect(() => {
    handleSetChangeImpactTemporary();
  }, [changeImpactDetails]);

  useEffect(() => {
    setForm(ciTemporary);
  }, [ciTemporary]);

  useEffect(() => {
    if (!ciTemporary.creator) {
      const tempChangeImpact = {
        ...ciTemporary,
        creator:
          activeImpactOverview?.creator ||
          `${enterpriseUserAccount?.firstName} ${enterpriseUserAccount?.lastName}`,
      };
      setCITemporary(tempChangeImpact);
    }
  }, [
    activeImpactOverview,
    enterpriseUserAccount,
    ciTemporary.creator,
    referenceData,
    enterpriseUserAccount,
  ]);

  useEffect(() => {
    // if the user does not have permission edit, never set dirty state
    if (!userCanEdit) return;
    const isEqual = _isEqual({ ...changeImpactDetails, creator: ciTemporary.creator }, ciTemporary);
    setIsDirty(!isEqual);
  }, [changeImpactDetails, ciTemporary]);

  const clearErrorField = (name: string) => {
    if (errors[name]) {
      setErrors((prevErrors) => {
        const { [name]: _removedError, ...rest } = prevErrors;
        return rest;
      });
    }
  };

  useEffect(() => {
    if (errors) {
      setIsErrorFree(false);
    }
    setIsErrorFree(true);
  }, [errors]);

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    if (projectNotification && pathname?.includes(projectId)) {
      const interval = setInterval(() => {
        mutateProjectNotification();
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [projectNotification]);

  const handleCancel = () => {
    if (isEditMode && isDirty) {
      router.back();
    } else {
      router.push(`${changeImpactRoute}${tableAnchor}`);
    }
  };

  const saveForm = async (formData: CIDetail) => {
    // setIsSaving(true);
    const filteredRawChangeImpact = Object.fromEntries(
      Object.entries(formData).filter(([key, value]) => value || key === 'notes')
    );

    // businessProcess
    const businessProcessHierarchies = referenceData?.businessProcessHierarchies ?? [];
    const selectedBPHKey = getBPHColumnName(businessProcessHierarchies);

    // at this point we have only location3ids set. the location1ids and location2ids are not set yet or might not be correct anymore.
    // this is why we have to set all location1ids and location2ids that lead to the selected location3ids.
    let filteredChangeImpact = withDerivedIdsFromDeepestLevel(
      filteredRawChangeImpact as CIDetail,
      referenceData.locations ?? [],
      {
        level1Key: 'location1Ids',
        level2Key: 'location2Ids',
        level3Key: 'location3Ids',
      },
      {
        level2: 'location2Ids',
        level3: 'location3Ids',
      },
      getLowestColumnName(referenceData?.locations as NestedData[], ModalType.LOCATION)
    );
    // same for businessProcessIds
    filteredChangeImpact = withDerivedIdsFromDeepestLevel(
      filteredChangeImpact as CIDetail,
      businessProcessHierarchies ?? [],
      {
        level1Key: 'businessProcessLevel1Ids',
        level2Key: 'businessProcessLevel2Ids',
        level3Key: 'businessProcessLevel3Ids',
      },
      {
        bph2: 'businessProcessLevel2Ids',
        bph3: 'businessProcessLevel3Ids',
      },
      selectedBPHKey
    );

    try {
      setLoading(false);
      let result;
      const timer = 5000;
      // if any category and subcategory has value "Calculate with AI" in that case its make null of those
      const payloadData = updateData(filteredChangeImpact);

      const getSghLocAllKey = (level04Id: string) => {
        const location: string[] = [];
        referenceData?.shgMapping?.forEach((sghItem) => {
          if (sghItem.id === level04Id) {
            sghItem.locations?.forEach((loc) => {
              if (payloadData.location3Ids?.includes(loc.id)) {
                if (referenceData?.locations) {
                  referenceData.locations.forEach((level1) => {
                    level1.level2?.forEach((level2) => {
                      level2.level3?.forEach((level3) => {
                        if (payloadData.location3Ids?.includes(level3.id)) {
                          if (level3.id === loc.id) {
                            location.push(`${level1.id}|${level2.id}|${level3.id}`);
                          }
                        }
                      });
                    });
                  });
                }
              }
            });
          }
        });
        return location;
      };

      payloadData.shgallkeys = payloadData?.level04?.map((level04Item) => ({
        shg: level04Item.id,
        location: getSghLocAllKey(level04Item.id),
      }));
      delete payloadData.location1Ids;
      delete payloadData.location2Ids;
      delete payloadData.location3Ids;

      if (isAddImpactInit) {
        result = await createChangeImpact({ ...payloadData });
        if (result && result.success) {
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: ciTbSuccessMessage.createMessage(),
              state: NotificationAlert.SUCCESS,
              timeout: timer,
            })
          );
        }
      } else {
        // TODO: update modifications once UI is implemented
        const updatedChangeImpact = {
          ...payloadData,
          // flag for the BE to show that the CI was updated (not created)
          modifications: 'Sample Modification',
          notes: { notes: (filteredChangeImpact.notes as INotes)?.notes },
        };
        result = await updateChangeImpact({ ...updatedChangeImpact });
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: ciTblUpdateSuccessMessage([`${updatedChangeImpact.title}`]),
            state: NotificationAlert.SUCCESS,
            timeout: timer,
          })
        );
      }
      // delay the navigation to the table to allow the user to see the success message
      if (result && result.success) {
        setTimeout(() => {
          // route to anchor point of table
          router.push(`${changeImpactRoute}${tableAnchor}`);
        }, timer);
      }
    } catch (e) {
      // TODO: handle the error
      setIsSaving(false);

      if (isAddImpactInit) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title:
              e?.error || e?.error === 'Change Impact already exists'
                ? e.error
                : ciTbErrorMessage.createMessage(
                    e?.error == `Validation failed and unable to generate subcategory scores`
                      ? e.error
                      : `${formData.title}`
                  ),
            state: NotificationAlert.ALERT,
            timeout: 10000,
          })
        );
      } else if (isEditMode) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title:
              e?.error || e?.error === 'Change Impact already exists'
                ? e.error
                : ciTbErrorMessage.updateMessage(
                    e?.error == `Validation failed and unable to generate subcategory scores`
                      ? e.error
                      : `${formData.title}`
                  ),
            state: NotificationAlert.ALERT,
            timeout: 10000,
          })
        );
      } else {
        setIsEditMode(true);
        setLoading(true);
      }
      setTimeout(() => {
        setLoading(true); // Now it's called after the timeout
      }, 10000);
    }
  };

  const scrollToError = (errorFields: ErrorsInterface) => {
    setErrors(errorFields);

    const firstErrorField = Object.keys(errorFields)[0];
    if (firstErrorField) {
      setTimeout(() => {
        const errorElement = document.querySelector('.Mui-error');
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 0);
    }
  };

  const handleSave = async () => {
    const hasLocation = form[locationColumnName] && form[locationColumnName]?.length > 0;
    setHasLocationError(!(form[locationColumnName]?.length > 0));
    try {
      const formData = ChangeImpactDetailValidationSchema.parse(form);

      if (form[locationColumnName].length === 0) {
        throw new ZodError([
          {
            code: 'custom',
            path: [locationColumnName],
            message: communicationlocationErrorText,
          },
        ]);
      }

      setErrors({});
      await saveForm(formData as unknown as CIDetail);
    } catch (e) {
      if (e instanceof ZodError) {
        const fieldErrors: { [key: string]: string } = {};
        e.errors.forEach((error) => {
          fieldErrors[error.path.join('.')] = error.message;
        });
        scrollToError(fieldErrors);
      } else {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: e?.error,
            state: NotificationAlert.ALERT,
            timeout: 10000,
          })
        );
      }
    }
  };

  const handleDividerClick = () => {
    setIsEditMode(!isEditMode);
  };

  // a variable function that allows to update the existing form data based on the previous formdata
  const manipulate = ({ name, func }: { name: string; func: (value: string[]) => string[] }) => {
    setCITemporary((prevForm) => {
      const currentValue = prevForm[name];
      const newValue = func(currentValue);
      if (currentValue == null && !newValue?.length) {
        return prevForm;
      }
      return {
        ...prevForm,
        [name]: newValue,
      };
    });

    // Clear the error for this field
    clearErrorField(name);
    // Check if the field is location-related
    if (name === locationColumnName) {
      setHasLocationError(false);
    }
  };

  const handleForm = ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => {
    const key = keyName as string;
    const subKey = subKeyName as string;
    if (name) {
      if (key === 'notes') {
        setCITemporary({
          ...form,
          notes: {
            ...form.notes,
            [name]: value,
          },
        });
      } else if (rowId) {
        if (subRowId) {
          setCITemporary({
            ...form,
            [key]: form[key].map((item, index) =>
              `${key}-${index}` === rowId
                ? {
                    ...item,
                    [subKey]: item[subKey].map((el, subIndex) =>
                      `${subKey}-${subIndex}` === subRowId
                        ? {
                            ...el,
                            [name]: value,
                          }
                        : el
                    ),
                  }
                : item
            ),
          });
        } else {
          setCITemporary({
            ...form,
            [key]: form[key].map((item, index) =>
              `${key}-${index}` === rowId
                ? {
                    ...item,
                    [name]: value,
                  }
                : item
            ),
          });
        }
      } else {
        setCITemporary({ ...form, [name]: value });
      }
    }

    // Clear the error for this field
    if (key === 'notes') {
      clearErrorField(`${name}.notes`);
    } else if (key === 'level04' && rowId) {
      clearErrorField(`${rowId.split('-')[0]}.${rowId.split('-')[1]}.${name}`);
    }
  };

  const handleSubcategoryScoreValueCheckBox = (name) => {
    const value = !subCategoryScoreApplyValue[name];
    const categoryName = getCategoryNameByKey(name);
    if (value) {
      // Apply Ai calculate to all category and subcategories
      if (CATEGORIES_KEY_LIST.includes(name)) {
        const prevState = {};
        Object.keys(ciTemporary[categoryName]).map((key) => {
          prevState[key] = ciTemporary[categoryName][key];
        });
        applyToAllSubCategories(name, ciTemporary[name]);
        setSubCategoryScoreApplyValue({
          ...subCategoryScoreApplyValue,
          [name]: value,
          [`${categoryName}PrevStateForSubCategory`]: prevState,
          [`${name}PrevStateCategory`]: ciTemporary[name],
        });
      } else if (name === 'isSwitchApplyToAllAISScore') {
        setCalculatedWithAIAlert(ALERT_NOTIFICATION.CALCULATE_WITH_AI);
        const process = {};
        const people = {};
        const technology = {};
        const processPreState = {};
        const peoplePreState = {};
        const technologyPreState = {};

        if (ciTemporary?.people && ciTemporary?.process && ciTemporary?.technology) {
          Object.keys(ciTemporary?.people).map((key) => {
            if (ciTemporary.people) {
              peoplePreState[key] = ciTemporary.people[key];
            }
            people[key] = SubcategoriesEnum.CalculateWithAi;
          });
          Object.keys(ciTemporary?.process).map((key) => {
            if (ciTemporary.process) {
              processPreState[key] = ciTemporary.process[key];
            }
            process[key] = SubcategoriesEnum.CalculateWithAi;
          });
          Object.keys(ciTemporary?.technology).map((key) => {
            if (ciTemporary?.technology) {
              technologyPreState[key] = ciTemporary?.technology[key];
            }
            technology[key] = SubcategoriesEnum.CalculateWithAi;
          });
          setSubCategoryScoreApplyValue({
            ...subCategoryScoreApplyValue,
            isSwitchApplyToAllAISScore: true,
            degreeOfImpactPeople: false,
            degreeOfImpactProcess: false,
            degreeOfImpactTechnology: false,
            peoplePrevStateForSubCategory: peoplePreState,
            processPrevStateForSubCategory: processPreState,
            technologyPrevStateForSubCategory: technologyPreState,
            degreeOfImpactPeoplePrevStateCategory: ciTemporary.degreeOfImpactPeople,
            degreeOfImpactProcessPrevStateCategory: ciTemporary.degreeOfImpactProcess,
            degreeOfImpactTechnologyPrevStateCategory: ciTemporary.degreeOfImpactTechnology,
          });
          setCITemporary({
            ...form,
            degreeOfImpactPeople: SubcategoriesEnum.CalculateWithAi,
            degreeOfImpactProcess: SubcategoriesEnum.CalculateWithAi,
            degreeOfImpactTechnology: SubcategoriesEnum.CalculateWithAi,
            process,
            people,
            technology,
          });
        }
      }
    } else {
      setSubCategoryScoreApplyValue({ ...subCategoryScoreApplyValue, [name]: value });
      // to get prev state when toggleswitch is OFF
      if (name === 'isSwitchApplyToAllAISScore') {
        setCalculatedWithAIAlert('');
        if (isAddImpactInit) {
          setCITemporary({
            ...form,
            degreeOfImpactPeople: null,
            degreeOfImpactProcess: null,
            degreeOfImpactTechnology: null,
            process: categoryDefaultLabels.process,
            people: categoryDefaultLabels.people,
            technology: categoryDefaultLabels.technology,
          });
        } else {
          setCITemporary({
            ...form,
            degreeOfImpactPeople: responseCIDetail.degreeOfImpactPeople,
            degreeOfImpactProcess: responseCIDetail.degreeOfImpactProcess,
            degreeOfImpactTechnology: responseCIDetail.degreeOfImpactTechnology,
            process: responseCIDetail.process,
            people: responseCIDetail.people,
            technology: responseCIDetail.technology,
          });
        }
      }
      if (
        ['degreeOfImpactPeople', 'degreeOfImpactProcess', 'degreeOfImpactTechnology'].includes(name)
      ) {
        setCITemporary({
          ...form,
          [name]: subCategoryScoreApplyValue[`${name}PrevStateCategory`],
          [categoryName]: subCategoryScoreApplyValue[`${categoryName}PrevStateForSubCategory`],
        });
      }
    }
  };
  const applyToAllSubCategories = (name, value) => {
    const subCatType = getCategoryNameByKey(name);
    const subCategories = {};
    Object.keys(ciTemporary[subCatType]).map((key) => (subCategories[key] = value));
    setCITemporary({
      ...form,
      [name]: value,
      [subCatType]: subCategories,
    });
  };
  const onChangeCategories = ({ categoryName, value, name }: IHandleForm) => {
    let updatedForm = { ...form };
    let shouldShowAIAlert = value === 'Calculate with AI';

    if (CATEGORIES_KEY_LIST.includes(name)) {
      if (value === SubcategoriesEnum.NoImpact || subCategoryScoreApplyValue[name]) {
        applyToAllSubCategories(name, value);
        if (value === SubcategoriesEnum.NoImpact) {
          shouldShowAIAlert = true;
          setCalculatedWithAIAlert(ALERT_NOTIFICATION.NOTIFICATION_FOR_NO_IMPACT_CATEGORY);
        }
      } else {
        updatedForm = { ...updatedForm, [name]: value };
        setCITemporary(updatedForm);
      }
    } else if (categoryName) {
      const categoryKey = getCategoriesKeyByName(categoryName);
      updatedForm = {
        ...updatedForm,
        [categoryName]: { ...updatedForm[categoryName], [name]: value },
      };
      setCITemporary(updatedForm);
      setSubCategoryScoreApplyValue({ ...subCategoryScoreApplyValue, [categoryKey]: false });
    }

    const anyFieldHasAI = Object.values(updatedForm).some((category) =>
      category && typeof category === 'object'
        ? Object.values(category).includes('Calculate with AI')
        : category === 'Calculate with AI'
    );

    setCalculatedWithAIAlert(anyFieldHasAI ? ALERT_NOTIFICATION.CALCULATE_WITH_AI : '');
  };

  const handleAdd = (key: string, item: Record<string, unknown>) => {
    setCITemporary({
      ...form,
      [key]: form[key] ? [...form[key], item] : [item],
    });
  };

  const handleDelete = (key: string, index: number) => {
    const list = form[key] ?? [];
    const newList = list.filter((_: unknown, i: number) => i !== index);
    setCITemporary({ ...form, [key]: newList });
  };

  const projectTitle = isLoadingProject || isValidatingProject ? '...' : project.title;
  const programTitle = isLoadingProgram || isValidatingProgram ? '...' : program.title;

  const breadcrumbLinks = [
    {
      name: ciBreadCrumbsTitle.myPrograms,
      href: `${PATH_PAGE.cmpMyPrograms}`,
    },
    {
      name: programTitle,
      href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
    },
    {
      name: `Project: ${projectTitle}`,
      href: `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}`,
    },
    {
      name: ciBreadCrumbsTitle.changeImpacts,
      href: changeImpactRoute,
    },
  ];

  if (!isAddImpactInit) {
    breadcrumbLinks.push({
      name: ciDetail?.title as string,
      href: '',
    });

    if (isEditMode) {
      breadcrumbLinks.push({
        name: ciBreadCrumbsTitle.edit,
        href: '',
      });
    }
  } else {
    breadcrumbLinks.push({
      name: ciBreadCrumbsTitle.add,
      href: '',
    });
  }

  const handleDeleteSelected = () => {
    setIsDeletionModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDeletionModalOpen(false);
  };

  const handleConfirmDeletion = async () => {
    try {
      setIsDeletionModalOpen(false);
      const res = await ciBatchDelete({ changeImpactIds: [ciDetail.id] });
      await mutateProjectCISummary();
      await mutateProjectCIStakeholderPerc();
      await mutateProjectCIInsights();

      if (res) {
        // delay the navigation to the table to allow the user to see the success message
        setTimeout(() => {
          router.push(`${changeImpactRoute}${tableAnchor}`);
        }, 5000);
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: ciTblDeleteSuccessMessage([`${ciDetail.title}`]),
            state: NotificationAlert.SUCCESS,
            timeout: 5000,
          })
        );
      }
    } catch (error) {
      setIsDeletionModalOpen(false);
      dispatch(
        addNotification({
          key: crypto.randomUUID(),
          title: ciTblDeleteErrorMessage([`${ciDetail.title}`]),
          state: NotificationAlert.ALERT,
          timeout: 10000,
        })
      );
    }
  };

  const handleConfirmDiscard = () => {
    if (isDirty) {
      setIsEditMode(false);
      setIsDirty(false);
      if (isBulkUploadOpen) {
        const downloadLink = document.getElementById(
          'bulkuploadV2DownloadLink'
        ) as HTMLAnchorElement;
        if (downloadLink) {
          const tempLink = document.createElement('a');
          tempLink.href = downloadLink?.href;
          tempLink.download = downloadLink?.download;
          tempLink.click();
          tempLink.remove();
          downloadLink.remove();
        }
      } else {
        setCITemporary({ ...impactDetailInitialState });
        setChangeImpactDetails(impactDetailInitialState);
        router.push(`${changeImpactRoute}${tableAnchor}`);
        if (targetUrl) {
          router.push(`${targetUrl}`);
        }
      }
    } else {
      router.push(`${changeImpactRoute}`);
    }
  };
  /**
   * if add mode is enabled, and the component is in read-only mode, display an error.
   * this method is required since add, edit, view are all shared states in this page
   */
  if (isAddImpactInit && !userCanEdit) {
    return (
      <PageLayout title="Change Impact Detail" hideFooter={!!isEditMode}>
        <Box sx={{ mt: isOpenBanner ? '85px' : 0 }}>
          <Breadcrumbs links={breadcrumbLinks} />
        </Box>
        <RoleBasedGuard allowedRoles={ProjectEditorAccess} hideForbiddenNotice={false}>
          {null}
        </RoleBasedGuard>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Change Impact Detail"
      hideFooter={!!isEditMode}
      sx={{
        opacity: projectNotification?.status === STATUS.INPROGRESS ? 0.5 : 1,
        pointerEvents: projectNotification?.status === STATUS.INPROGRESS ? 'none' : 'auto',
      }}
    >
      <PreventUnsavedStateLoss isDirty={userCanEdit && isDirty}>
        {isDirty && isEditMode && (
          <DiscardChangesModal isDirty={isDirty} handleClick={handleConfirmDiscard} />
        )}
        <Box sx={{ mt: isOpenBanner ? '85px' : 0 }}>
          <Breadcrumbs links={breadcrumbLinks} />
        </Box>
        <DeletionModal
          header={deleteChangeImpact.deleteModalHeader([ciDetail.title ?? '']) ?? ''}
          body={`${deleteChangeImpact.deletionConfirmationMessage}`}
          open={isDeletionModalOpen}
          closeModal={handleCloseModal}
          handleClick={handleConfirmDeletion}
        />
        {!isSaving ? (
          <>
            <Stack rowGap={11} sx={{ marginBottom: theme.spacing(36.75), width: '105%' }}>
              <Stack rowGap={17.5}>
                <ImpactOverview
                  subcategories={subcategories}
                  changeImpactDetails={changeImpactDetails}
                  changeImpactTemporary={form as IChangeImpactTemporary}
                  isAddImpact={isAddImpactInit}
                  isEditMode={isEditMode}
                  showEditIcon={userCanEdit}
                  onDividerClick={handleDividerClick}
                  isErrorFree={Object.keys(errors).length === 0}
                  errors={errors}
                  onFormChange={handleForm}
                  organizationOptions={undefined}
                />
                <AttributeTable
                  changeImpactDetails={changeImpactDetails}
                  subcategories={subcategories}
                  changeImpactTemporary={form as IChangeImpactTemporary}
                  isAddImpact={isAddImpactInit}
                  isEditMode={isEditMode}
                  showEditIcon={userCanEdit}
                  onDividerClick={handleDividerClick}
                  isErrorFree={Object.keys(errors).length === 0}
                  errors={errors}
                  onFormChange={handleForm}
                  onChangeCategories={onChangeCategories}
                  subCategoryScoreApplyValue={subCategoryScoreApplyValue}
                  setSubCategoryScoreApplyValue={setSubCategoryScoreApplyValue}
                  handleSubcategoryScoreValueCheckBox={handleSubcategoryScoreValueCheckBox}
                  manipulate={manipulate}
                  onAdd={handleAdd}
                  onDelete={handleDelete}
                  // @ts-ignore
                  handleGetlevel04Ids={handleGetlevel04Ids}
                  organizationOptions={referenceData}
                  calculateWithAIAlert={calculateWithAIAlert}
                  oldCIDetails={responseCIDetail}
                  hasLocationError={hasLocationError}
                />
              </Stack>
            </Stack>
            <RoleBasedGuard allowedRoles={ProjectEditorAccess}>
              {isEditMode ? (
                <StickyBox sx={{ zIndex: 1 }}>
                  <MultiActionButton
                    isAddMode={isAddImpactInit}
                    isEditMode={isEditMode}
                    handleSave={handleSave}
                    handleCancel={handleCancel}
                    buttonTitle={
                      isAddImpactInit ? cIActionButtonTitle.save : cIActionButtonTitle.update
                    }
                    handleDelete={handleDeleteSelected}
                    hideDelete={false}
                    isSubmitEnabled={loading}
                  />
                </StickyBox>
              ) : null}
            </RoleBasedGuard>
          </>
        ) : (
          <Box>Saving ...</Box>
        )}
      </PreventUnsavedStateLoss>
    </PageLayout>
  );
}

// ----------------------------------------------------------------------

ChangeImpactDetail.getLayout = function getLayout(page) {
  return <Layout variant="global">{page}</Layout>;
};

export default withRoleBasedGuard(ChangeImpactDetail, ProjectViewerAccess);
