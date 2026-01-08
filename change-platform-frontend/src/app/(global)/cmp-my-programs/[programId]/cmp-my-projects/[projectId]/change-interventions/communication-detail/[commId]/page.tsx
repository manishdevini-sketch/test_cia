/* eslint-disable lines-around-directive */
/* eslint-disable object-shorthand */
'use client';

// react
import { ChangeEvent, useEffect, useState } from 'react';

// next
import { useRouter, useSearchParams } from 'next/navigation';

// lodash
import _isEqual from 'lodash/isEqual';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';
import { TRootState } from 'src/redux/rootReducer';
import { ceDetailInitialState, setCommsDataDetails } from 'src/redux/slices/communicationDetail';
import { addNotification } from 'src/redux/slices/notification';

// @mui
import { Stack, Box, styled } from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import { MultiActionButton } from 'src/stories/components/Button';
import { PreventUnsavedStateLoss } from 'src/stories/components/PreventUnsavedStateLoss';
import { DetailsTitleSection } from 'src/stories/components/DetailsTitleSection';
import CDGeneralOverview from '@/change-interventions/communication-detail/CDGeneralOverview';
import DetailsSection from '@/change-interventions/communication-detail/DetailsSection';
import DeletionModal from 'src/stories/components/DeletionModal/DeletionModal';
import { DiscardChangesModal } from '@/stories/components/DeletionModal/DiscardChangesModal';
import { NotificationAlert } from '@/stories/components/Notification';

// layouts
import PageLayout from 'src/layouts/PageLayout';
import Layout from 'src/layouts';

// types
import { NavigationCategory } from 'src/@types/navigation';
import { PageType } from 'src/@types/organizationFilters';

// validator
import { CommunicationDetails } from 'src/validator/communications/communications';
import {
  keyMapping,
  replaceKeys,
  CommunicationDetailValidationSchema,
} from 'src/validator/forms/communications';

// static
import {
  communicationsActionButtonTitle,
  communicationDetailOverview,
  communicationDetailTitleConfig,
  commsBreadCrumbsTitle,
  MAX_CHAR_TITLE_COUNT,
  MAX_CHAR_SUBTITLE_COUNT,
  communicationlocationErrorText,
} from 'src/_cmp_static';
import {
  communicationsDelete,
  communicationSuccessMessage,
  communicationErrorMessage,
} from 'src/_cmp_static/_validation_modal';

// utils
import { ErrorsInterface } from 'src/utils/validate';
import { ReferenceData } from 'src/validator/referenceData';

// zod
import { ZodError } from 'zod';

// hooks
import useProjectCommunications from 'src/hooks/backend/useProjectCommunications';
import useProject from 'src/hooks/backend/useProject';
import useProgram from 'src/hooks/backend/useProgram';
import useRoles from 'src/hooks/useRoles';
import useLinkClickHandler from 'src/hooks/useLinkClickHandler';
import useAuth from 'src/hooks/useAuth';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';

// auth
import RoleBasedGuard, { withRoleBasedGuard } from 'src/guards/RoleBasedGuard';
import { ProjectEditorAccess, ProjectViewerAccess } from 'src/auth/role-access-groups';
import { OrganizationOptions } from 'src/validator/organization-filters';
import useReferenceData from 'src/hooks/backend/useReferenceData';
import {
  flattenNestedData,
  getLowestColumnName,
  NestedData,
} from '@/stories/components/AddCategoryListModal/utils';
import { ModalType } from 'src/@types/formPageConfiguration';

// @types
import { STATUS } from 'src/layouts/global';
import { usePathname } from 'next/navigation';

// ----------------------------------------------------------------------
const StickyBox = styled(Box)(({ theme }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: theme.palette.common.white,
  zIndex: 2,
}));

export interface GenericChildProps {
  communicationDetails?: CommunicationDetails;
  communicationTemporary: CommunicationDetails;
  setCommunicationTemporary: (communication: CommunicationDetails) => void;
  isAddCommunication: boolean;
  isEditMode: boolean;
  showEditIcon: boolean;
  onDividerClick: () => void;
  isErrorFree: boolean;
  projectId?: string;
  errors?: ErrorsInterface;
  handleForm?: (name: unknown, value: unknown) => void;
  manipulate?: ({ name, func }: { name: string; func: (value: string[]) => string[] }) => void;
  handleGetlevel04Ids?: ([]) => [];
  organizationOptions: ReferenceData;
  hasLocationError?: boolean;
}
interface IParams {
  params: { programId: string; projectId: string; commId: string };
}

function withDerivedIdsFromDeepestLevel(
  comms: CommunicationDetails,
  nestedData: NestedData[],
  mapping: { level1Key: string; level2Key: string; level3Key: string },
  mappingRule: { [key: string]: string },
  levelSelected: string
): CommunicationDetails {
  const updatedComms = { ...comms };

  const { level1Key, level2Key, level3Key } = mapping;

  const flattenedData = flattenNestedData(nestedData, mappingRule, level1Key);

  // Filter items based on the selected level IDs
  const newItems = flattenedData.filter((fd) =>
    (updatedComms[levelSelected] as string[])?.includes(fd.id)
  );

  const uniquePaths = Array.from(
    new Set(newItems.flatMap((d) => (d.filters ?? []).map((f) => JSON.stringify(f))))
  ).map((f) => JSON.parse(f));

  if (uniquePaths?.length > 0 && levelSelected === level3Key) {
    updatedComms[level2Key] = [
      ...new Set(
        uniquePaths.filter((path) => path.filterKey === level2Key).map((path) => path.filterValue)
      ),
    ];
    updatedComms[level1Key] = [
      ...new Set(
        uniquePaths.filter((path) => path.filterKey === level1Key).map((path) => path.filterValue)
      ),
    ];
  } else if (uniquePaths?.length > 0 && levelSelected === level2Key) {
    updatedComms[level1Key] = [
      ...new Set(
        uniquePaths.filter((path) => path.filterKey === level1Key).map((path) => path.filterValue)
      ),
    ];
  } else if (newItems.length === 0) {
    // This part is to remove the values, by setting the outermost level to an empty array
    // and not provide the inner levels. For more info, see ticket 24882
    updatedComms[level3Key] = undefined;
    updatedComms[level2Key] = undefined;
    // updatedComms[level1Key] = [];
  }

  return { ...updatedComms };
}

function CommunicationDetail({ params }: IParams) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const { roleProvidesAccess } = useRoles();

  const { programId, projectId, commId } = params;
  const communicationRoute = `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}${PATH_PAGE.cmpCommunications}`;

  const [form, setForm] = useState({
    ...ceDetailInitialState,
  });
  const [errors, setErrors] = useState<ErrorsInterface>({});

  const { activeCommunicationDetail } = useSelector(
    (state: TRootState) => state.communicationDetail
  );
  const { isLoadingProgram, isValidatingProgram, program } = useProgram(programId);
  const { isLoadingProject, isValidatingProject, project } = useProject(programId, projectId);

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.Communications }));
  }, []);

  const { isOpenBanner, timeRemaining } = useSelector(
    (state: TRootState) => state.projectNotification
  );

  // flag if the page state is dirty
  const [isDirty, setIsDirty] = useState(false);

  // communicationDetails data coming from redux state and used for displaying the values

  const [communicationDetails, setCommunicationDetails] =
    useState<CommunicationDetails>(ceDetailInitialState);
  // communicationTemporary is for the onchange for the textfields
  const [communicationTemporary, setCommunicationTemporary] =
    useState<CommunicationDetails>(ceDetailInitialState);
  const [loading, setLoading] = useState<boolean>(true);

  // update communications
  const { updateCommunication, deleteProjectCommunication, createCommunication, ceDetails } =
    useProjectCommunications(projectId, {
      communicationId: commId,
    });

  const { projectNotification, mutateProjectNotification } = useProjectNotification();

  const isAddCommunicationInit = searchParams?.get(`isAddCommunication`)?.toLowerCase() === 'true';
  const [isAddCommunication, setIsAddCommunication] = useState<boolean>(isAddCommunicationInit);

  const { referenceData, getLevel04Locations } = useReferenceData({ projectId });

  // can the user enable edit mode?
  const userCanEdit = roleProvidesAccess(ProjectEditorAccess);
  // default editmode to false if role does not support editing
  const [isEditMode, setIsEditMode] = useState<boolean>(userCanEdit && isAddCommunicationInit);

  const [isErrorFree, setIsErrorFree] = useState<boolean>(true);
  const [maxCharTitleError, setMaxCharTitleError] = useState(false);
  const [maxCharSubtitleError, setMaxCharSubtitleError] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [hasLocationError, setHasLocationError] = useState(false);
  const locationColumnName = getLowestColumnName(
    referenceData?.locations as NestedData[],
    ModalType.LOCATION
  );

  const { title: configTitle, subtitle: configSubtitle } = communicationDetailTitleConfig;
  const titleLabel = configTitle.name ?? 'title';
  const subtitleLabel = configSubtitle.name ?? 'subtitle';

  const { clientInfo } = useAuth();

  const handleGetlevel04Ids = (stackholdersData: { stakeholderGroups }) => {
    const uniqueLevel04Ids = [...new Set(stackholdersData?.stakeholderGroups?.map((item) => item))];
    return getLevel04Locations(uniqueLevel04Ids);
  };

  useLinkClickHandler(isDirty, setTargetUrl);

  useEffect(() => {
    dispatch(setCommsDataDetails(ceDetails));
  }, [ceDetails, dispatch]);

  useEffect(() => {
    if (!isAddCommunication) {
      const tempCommunicationDetail = {
        ...activeCommunicationDetail,
      };
      setCommunicationTemporary(tempCommunicationDetail);
      setCommunicationDetails(tempCommunicationDetail);
    }
  }, [activeCommunicationDetail]);

  const handleSetCommunicationTemporary = () => {
    setCommunicationTemporary({
      ...communicationDetails,
    });
  };

  useEffect(() => {
    handleSetCommunicationTemporary();
  }, [communicationDetails]);

  useEffect(() => {
    setForm(communicationTemporary);
  }, [communicationTemporary]);

  useEffect(() => {
    // do not update dirty state if read-only
    if (!userCanEdit) return;

    // Runtime fix to remove an invalid 'undefined' key from object if it exists
    if (Object.keys(communicationTemporary).includes('undefined')) {
      delete (communicationTemporary as any).undefined;
    }
    const isEqual = _isEqual({ ...communicationDetails }, communicationTemporary);
    setIsDirty(!isEqual);
  }, [communicationDetails, communicationTemporary]);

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
      // browser navigation is triggered to initiate discard modal
      router.back();
    } else {
      router.push(`${communicationRoute}`);
    }
  };

  const delay = (ms: number) =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  const getDeepestLevel = (locations: any) => {
    let maxLevel = 1;

    locations.forEach((level1) => {
      if (Array.isArray(level1.level2) && level1.level2.length > 0) {
        let hasLevel3 = false;

        for (const level2 of level1.level2) {
          if (Array.isArray(level2.level3) && level2.level3.length > 0) {
            hasLevel3 = true;
            break;
          }
        }

        maxLevel = Math.max(maxLevel, hasLevel3 ? 3 : 2);
      }
    });

    return maxLevel;
  };

  const saveForm = async (
    formData: any & { shgallkeys?: { shg: string; location: string[] }[] }
  ) => {
    try {
      setLoading(false);
      const getSghLocAllKey = (level04Id: string) => {
        const deepestLevel = getDeepestLevel(referenceData?.locations);
        const location: string[] = [];
        if (deepestLevel === 3) {
          referenceData?.shgMapping?.forEach((sghItem) => {
            if (sghItem.id === level04Id) {
              sghItem.locations?.forEach((loc) => {
                if (form?.location3Ids?.includes(loc.id)) {
                  if (referenceData?.locations) {
                    referenceData.locations.forEach((level1) => {
                      level1.level2?.forEach((level2) => {
                        level2.level3?.forEach((level3) => {
                          if (level3.id === loc.id) {
                            location.push(`${level1.id}|${level2.id}|${level3.id}`);
                          }
                        });
                      });
                    });
                  }
                }
              });
            }
          });
        }
        if (deepestLevel === 2) {
          referenceData?.shgMapping?.forEach((sghItem) => {
            if (sghItem.id === level04Id) {
              sghItem.locations?.forEach((loc) => {
                if (form?.location3Ids?.includes(loc.id)) {
                  if (referenceData?.locations) {
                    referenceData.locations.forEach((level1) => {
                      level1.level2?.forEach((level2) => {
                        if (level2.id === loc.id) {
                          location.push(`${level1.id}|${level2.id}`);
                        }
                      });
                    });
                  }
                }
              });
            }
          });
        }
        if (deepestLevel === 1) {
          referenceData?.shgMapping?.forEach((sghItem) => {
            if (sghItem.id === level04Id) {
              sghItem.locations?.forEach((loc) => {
                if (form?.location3Ids?.includes(loc.id)) {
                  if (referenceData?.locations) {
                    referenceData.locations.forEach((level1) => {
                      if (level1.id === loc.id) {
                        location.push(`${level1.id}`);
                      }
                    });
                  }
                }
              });
            }
          });
        }

        return location;
      };
      formData.shgallkeys = formData?.stakeholderGroups?.map((level04Item) => ({
        shg: level04Item,
        location: getSghLocAllKey(level04Item),
      }));

      // For add communication
      if (isAddCommunication) {
        await createCommunication(replaceKeys(formData, keyMapping));
        setIsAddCommunication(false);
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: communicationSuccessMessage.createMessage(`${communicationTemporary.title}`),
            state: NotificationAlert.SUCCESS,
            timeout: 5000,
          })
        );

        await delay(5000);
      }
      // For update communication
      else {
        await updateCommunication(replaceKeys(formData, keyMapping));
        setIsAddCommunication(false);
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: communicationSuccessMessage.updateMessage(`${formData?.title}`),
            state: NotificationAlert.SUCCESS,
            timeout: 5000,
          })
        );
        await delay(5000);
      }

      // Only navigate after successful creation/update
      router.push(`${communicationRoute}`);
    } catch (e) {
      const errorMessage = isAddCommunication
        ? communicationErrorMessage.createMessage(`${communicationTemporary.title}`)
        : communicationErrorMessage.updateMessage(`${communicationDetails?.title}`);
      dispatch(
        addNotification({
          key: crypto.randomUUID(),
          title: e?.error ?? errorMessage,
          state: NotificationAlert.ALERT,
          timeout: 10000,
        })
      );
      setLoading(true);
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
    setHasLocationError(!(form[locationColumnName].length > 0));
    try {
      const { ...formDataWithoutl3Id } = form;
      const updatedFormData = {
        ...formDataWithoutl3Id,
        owner: formDataWithoutl3Id.owner ? formDataWithoutl3Id.owner : null,
        approver: formDataWithoutl3Id.approver ? formDataWithoutl3Id.approver : null,
        internalExternal: formDataWithoutl3Id.internalExternal
          ? formDataWithoutl3Id.internalExternal
          : null,
        legalContact: formDataWithoutl3Id.legalPOC ? formDataWithoutl3Id.legalPOC : null,
        contentSources: formDataWithoutl3Id.contentSources
          ? formDataWithoutl3Id.contentSources
          : null,
        engagementLevel: formDataWithoutl3Id.engagement ? formDataWithoutl3Id.engagement : null,
        engagement: formDataWithoutl3Id.engagement ? formDataWithoutl3Id.engagement : null,
        endDate: formDataWithoutl3Id.endDate ? formDataWithoutl3Id.endDate : null,
      };

      const formData = CommunicationDetailValidationSchema.parse(updatedFormData);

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
      await saveForm(formData as unknown as CommunicationDetails);
    } catch (e) {
      if (e instanceof ZodError) {
        // Handle validation errors
        const fieldErrors: { [key: string]: string } = {};
        e.errors.forEach((error) => {
          fieldErrors[error.path.join('.')] = error.message;
        });
        scrollToError(fieldErrors);
      }
    }
  };

  const handleShowDeleteModal = () => {
    if (!isAddCommunication && communicationDetails?.id) {
      setShowDeleteModal(true);
    }
  };

  const handleDeleteCommunicationModal = async () => {
    try {
      setShowDeleteModal(false);
      const res = await deleteProjectCommunication();

      if (res) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: communicationsDelete.notificationSuccess(communicationDetails?.title),
            state: NotificationAlert.SUCCESS,
          })
        );
        await delay(10000);
        router.push(`${communicationRoute}`);
      }
    } catch (error) {
      dispatch(
        addNotification({
          key: crypto.randomUUID(),
          title: communicationsDelete.notificationError,
          state: NotificationAlert.ALERT,
        })
      );
    }
  };

  const handleConfirmDiscard = () => {
    if (isDirty) {
      setIsEditMode(false);
      handleSetCommunicationTemporary();
      router.push(`${communicationRoute}`);
      if (targetUrl) {
        router.push(`${targetUrl}`);
      }
    } else {
      router.push(`${communicationRoute}`);
    }
  };

  const handleDividerClick = () => {
    setIsEditMode(!isEditMode);
  };

  const handleForm = (name, value) => {
    setCommunicationTemporary({ ...communicationTemporary, [name]: value });

    // Clear the error for this field
    if (!isEditMode) {
      clearErrorField(name);
    }
  };

  const handleSelect = ({ value, name }) => {
    handleForm(name, value);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const characterCount = value.length;

    if (name === titleLabel) {
      setMaxCharTitleError(characterCount === MAX_CHAR_TITLE_COUNT);
    } else if (name === subtitleLabel) {
      setMaxCharSubtitleError(characterCount === MAX_CHAR_SUBTITLE_COUNT);
    }

    handleForm(name, value);
  };

  const breadcrumbLinks = [
    {
      name: commsBreadCrumbsTitle.myPrograms,
      href: `${PATH_PAGE.cmpMyPrograms}`,
    },
    {
      name: isLoadingProgram || isValidatingProgram ? '...' : program?.title,
      href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
    },
    {
      name: isLoadingProject || isValidatingProject ? '...' : `Project: ${project?.title}`,
      href: `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}`,
    },
    {
      name: commsBreadCrumbsTitle.comms,
      href: communicationRoute,
    },
  ];

  if (!isAddCommunication) {
    breadcrumbLinks.push({
      name: communicationDetails?.title,
      href: '',
    });

    if (isEditMode) {
      breadcrumbLinks.push({
        name: commsBreadCrumbsTitle.editComms,
        href: '',
      });
    }
  } else {
    breadcrumbLinks.push({
      name: commsBreadCrumbsTitle.addComms,
      href: '',
    });
  }

  /**
   * if add mode is enabled, and the component is in read-only mode, display an error.
   * this method is required since add, edit, view are all shared states in this page
   */
  if (isAddCommunicationInit && !userCanEdit) {
    return (
      <PageLayout title="Communication Detail" sx={{ paddingBottom: 9.75 }}>
        <Box sx={{ mt: isOpenBanner ? '85px' : 0 }}>
          <Breadcrumbs links={breadcrumbLinks} />
        </Box>
        <RoleBasedGuard allowedRoles={ProjectEditorAccess} hideForbiddenNotice={false}>
          <div />
        </RoleBasedGuard>
      </PageLayout>
    );
  }

  const enableEditMode = () => {
    setIsEditMode(true);
  };

  const manipulate = ({ name, func }: { name: string; func: (value: string[]) => string[] }) => {
    setCommunicationTemporary((prevForm) => ({ ...prevForm, [name]: func(prevForm[name]) }));

    // Clear the error for this field
    clearErrorField(name);
    // Check if the field is location-related
    if (name === locationColumnName) {
      setHasLocationError(false);
    }
  };

  return (
    <PageLayout
      title="Communication Detail"
      sx={{
        paddingBottom: 9.75,
        opacity: projectNotification?.status === STATUS.INPROGRESS ? 0.5 : 1,
        pointerEvents: projectNotification?.status === STATUS.INPROGRESS ? 'none' : 'auto',
      }}
    >
      <PreventUnsavedStateLoss isDirty={userCanEdit && isEditMode && isDirty}>
        <DiscardChangesModal
          isDirty={isDirty}
          handleClick={handleConfirmDiscard}
          closeModal={enableEditMode}
        />
        <Box sx={{ mt: isOpenBanner ? '85px' : 0 }}>
          <Breadcrumbs links={breadcrumbLinks} />
        </Box>
        <Stack spacing={17.5}>
          {/* Page header */}
          <DetailsTitleSection
            isEditMode={isEditMode}
            isAddMode={isAddCommunication}
            onIconClick={handleDividerClick}
            onChange={handleChange}
            placeholderTitle={configTitle}
            placeholderSubTitle={configSubtitle}
            title={
              isEditMode
                ? communicationTemporary[communicationDetailTitleConfig.title.name]
                : communicationDetails[communicationDetailTitleConfig.title.name]
            }
            subtitle={
              isEditMode
                ? communicationTemporary[communicationDetailTitleConfig.subtitle.name]
                : communicationDetails[communicationDetailTitleConfig.subtitle.name]
            }
            errorText={'This field is required'}
            hasError={!isErrorFree}
            showEditIcon={userCanEdit && !isAddCommunication}
            showTitleErrorMessage={maxCharTitleError}
            showSubtitleErrorMessage={maxCharSubtitleError}
            maxCharTitleLimit={MAX_CHAR_TITLE_COUNT}
            maxCharSubtitleLimit={MAX_CHAR_SUBTITLE_COUNT}
            titleErrorText={
              maxCharTitleError ? `Limit of ${MAX_CHAR_TITLE_COUNT} characters reached` : ''
            }
            subtitleErrorText={
              maxCharSubtitleError ? `Limit of ${MAX_CHAR_SUBTITLE_COUNT} characters reached` : ''
            }
            maxRows={2}
            errors={errors}
          />
          {/* Communication General Overview */}
          <CDGeneralOverview
            overviewConfig={communicationDetailOverview}
            communicationTemporary={communicationTemporary}
            setCommunicationTemporary={setCommunicationTemporary}
            isAddCommunication={isAddCommunication}
            isEditMode={isEditMode}
            showEditIcon={userCanEdit && !isAddCommunication}
            onDividerClick={handleDividerClick}
            isErrorFree={isErrorFree}
            onSelect={handleSelect}
            errors={errors}
            organizationOptions={referenceData}
          />

          {/* Details */}
          <DetailsSection
            communicationDetails={communicationDetails}
            communicationTemporary={communicationTemporary}
            setCommunicationTemporary={setCommunicationTemporary}
            isAddCommunication={isAddCommunication}
            isEditMode={isEditMode}
            showEditIcon={userCanEdit && !isAddCommunication}
            onDividerClick={handleDividerClick}
            isErrorFree={isErrorFree}
            errors={errors}
            handleForm={handleForm}
            manipulate={manipulate}
            // @ts-ignore
            handleGetlevel04Ids={handleGetlevel04Ids}
            organizationOptions={referenceData}
            hasLocationError={hasLocationError}
          />
        </Stack>

        {/* Cancel/Save Changes Footer */}
        <RoleBasedGuard allowedRoles={ProjectEditorAccess}>
          {isEditMode ? (
            <StickyBox sx={{ zIndex: 1 }}>
              <MultiActionButton
                isAddMode={isAddCommunication}
                hideDelete={false}
                isEditMode={isEditMode}
                handleSave={handleSave}
                handleCancel={handleCancel}
                handleDelete={handleShowDeleteModal}
                buttonTitle={
                  isAddCommunication
                    ? communicationsActionButtonTitle.save
                    : communicationsActionButtonTitle.update
                }
                isSubmitEnabled={loading}
                // handleDelete={handleDelete}
              />
            </StickyBox>
          ) : null}
        </RoleBasedGuard>
        <DeletionModal
          header={communicationsDelete.modalHeader(communicationDetails.title)}
          body={communicationsDelete.modalBody}
          open={showDeleteModal}
          closeModal={() => {
            setShowDeleteModal(false);
          }}
          handleClick={() => handleDeleteCommunicationModal()}
        />
      </PreventUnsavedStateLoss>
    </PageLayout>
  );
}

CommunicationDetail.getLayout = function getLayout(page) {
  return <Layout variant="global">{page}</Layout>;
};

export default withRoleBasedGuard(CommunicationDetail, ProjectViewerAccess);
