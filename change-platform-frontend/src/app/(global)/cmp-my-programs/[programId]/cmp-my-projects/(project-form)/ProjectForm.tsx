'use client';

// react
import { ChangeEvent, useEffect, useState } from 'react';

// lodash
import isEmpty from 'lodash/isEmpty';
import _isEqual from 'lodash/isEqual';
import _isEqualWith from 'lodash/isEqualWith';

// @mui
import { Stack, Box, styled, useTheme } from '@mui/material';

// next
import { useRouter } from 'next/navigation';

// paths
import { PATH_PAGE } from 'src/routes/paths';

// validator
import { Project } from 'src/validator/project';
import { ProjectValidationSchema, DraftProjectValidationSchema } from 'src/validator/forms/project';

// hooks
import useProject from 'src/hooks/backend/useProject';
import useProjects from 'src/hooks/backend/useProjects';
import useProgramsProjects from 'src/hooks/backend/useProgramsProjects';
import useLinkClickHandler from 'src/hooks/useLinkClickHandler';

// utils
import { ErrorsInterface } from 'src/utils/validate';

// components
import Phase from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/(project-form)/(phase-form)/Phase';
import { IDataFields } from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/(project-form)/(workstream-form)/WorkstreamMultiFields';
import GeneralInputFields, {
  IGeneralInputFields,
} from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/(project-form)/GeneralInputFields';
import { Iconify } from 'src/stories/components/Iconify';
import { MultiActionButton } from 'src/stories/components/Button';
import InputField from 'src/stories/components/InputField/InputField';
import Workstream from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/(project-form)/(workstream-form)/Workstream';
import MultiTextFieldLayout from 'src/stories/components/MultiTextFieldLayout/MultiTextFieldLayout';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';
import { PreventUnsavedStateLoss } from '@/stories/components/PreventUnsavedStateLoss';
import { DiscardChangesModal } from '@/stories/components/DeletionModal/DiscardChangesModal';
import { NotificationAlert } from '@/stories/components/Notification';

// mock
import {
  actionButtonTitle,
  phaseFieldsData,
  projectFormFields,
  projectFormInitial,
  projectLeadField,
  workstreamData,
} from 'src/_cmp_static';
import { projectErrorMessage, projectSuccessMessage } from 'src/_cmp_static/_validation_modal';

// constants
import { Status, Field } from 'src/constants/projects';

// auth
import { EditorAccess } from 'src/auth/role-access-groups';
import useRoles from 'src/hooks/useRoles';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { dispatch } from 'src/redux/store';
import { addNotification } from 'src/redux/slices/notification';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';

// types
import { NavigationCategory } from 'src/@types/navigation';

// zod
import { ZodError } from 'zod';

//  --------------------------------------------------------------------

const PROJECT_LEAD_CHARACTERS = 240;

const StickyBox = styled(Stack)(({ theme }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: theme.palette.common.white,
}));
export interface IHandleNested {
  key: string;
  rowId: string;
  subKeyName: string;
}

export interface IHandleForm {
  value: number | string | Date | undefined;
  name: string;
  keyName?: string;
  rowId?: string;
  subRowId?: string;
  subKeyName?: string;
  id?: string;
}

interface IProjectFormProps {
  activeProgramId: string;
  projectData: Project;
  isEditMode: boolean;
  isCreateNewProject: boolean;
}

const ProjectForm = ({
  activeProgramId,
  projectData,
  isEditMode,
  isCreateNewProject,
}: IProjectFormProps) => {
  const router = useRouter();
  const theme = useTheme();

  const [isErrorFree, setIsErrorFree] = useState<boolean>(true);
  const [formIsDraft, setFormIsDraft] = useState<boolean>(true);

  // get error code for error handling
  const [errorCode, setErrorCode] = useState<number>(0);

  const { createProject, updateProject } = useProject(activeProgramId, projectData?.projectId);
  const { mutateProjects } = useProjects(activeProgramId);
  const { mutateProgramsProjects } = useProgramsProjects();

  const [form, setForm] = useState<Project>({ ...projectFormInitial });

  const { roleProvidesAccess } = useRoles();

  // errors
  const [errors, setErrors] = useState<ErrorsInterface>({});

  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [targetUrl, setTargetUrl] = useState<string>('');

  // errors for duplicate phases and milestones
  const [hasDuplicateErrors, setHasDuplicateErrors] = useState<boolean>(false);

  // is saving
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmit, setIsSubmit] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);

  useLinkClickHandler(isDirty, setTargetUrl);

  const userCanEdit = roleProvidesAccess(EditorAccess);

  const { project } = useSelector((state: TRootState) => state.project);

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.ProjectOverview }));
  }, []);

  const scrollToError = () => {
    const errorElement = document.querySelectorAll('.Mui-error');
    if (errorElement && errorElement.length > 0) {
      errorElement[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // this will scroll to the first error when the form is submitted
  useEffect(() => {
    if (isSubmit) {
      if (Object.keys(errors).length > 0 || (errorCode && errorCode > 0) || hasDuplicateErrors) {
        scrollToError();
        setIsSubmit(false);
      }
    }
  }, [isSubmit, isErrorFree, errors, errorCode]);

  function checkIfAnyFieldFilled(value) {
    if (Array.isArray(value)) {
      return value.some(checkIfAnyFieldFilled);
    }
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).some(checkIfAnyFieldFilled);
    }
    return typeof value === 'string' && value.trim().length > 0;
  }

  const hasRequiredKeysForDraft = checkIfAnyFieldFilled(form);

  const clearErrorField = (name: string, rowId?: string, subRowId?: string) => {
    const rowKey = rowId ? rowId.replace('-', '.') : undefined;
    const subRowKey = subRowId ? subRowId.replace('-', '.') : undefined;
    const errorPath = rowKey
      ? subRowKey
        ? `${rowKey}.${subRowKey}.${name}`
        : `${rowKey}.${name}`
      : name;
    setErrors((prevErrors) => {
      const { [errorPath]: _removedError, ...rest } = prevErrors;
      return rest;
    });
  };

  const handleForm = ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => {
    const key = keyName as string;
    const subKey = subKeyName as string;

    if (rowId) {
      if (subRowId) {
        setForm({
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
        setForm({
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
      setForm({ ...form, [name]: value });
    }

    // Clear the error for this field
    setErrorCode(0);
    clearErrorField(name, rowId, subRowId);
  };

  const findDuplicatePhases = () => {
    const phaseNames = new Set<string>();
    const duplicatePhases = new Array<boolean>(form.phases?.length || 0).fill(false);

    form.phases?.forEach((phase, index) => {
      const phaseName = phase.name?.toLowerCase();
      if (phaseName && phaseNames.has(phaseName)) {
        duplicatePhases[index] = true;
      } else if (phaseName) phaseNames.add(phaseName);
    });

    return duplicatePhases;
  };

  const findDuplicateMilestones = () => {
    const duplicatedMilestones: boolean[][] = [];
    if (form.phases !== undefined && form.phases !== null) {
      form.phases.forEach((phase, phaseIndex) => {
        const phaseMilestones: boolean[] = [];
        phase.milestones?.forEach((milestone, milestoneIndex) => {
          const normalizedMilestoneName = milestone.name.trim().toLowerCase();
          const normalizedMilestoneDate = milestone.eventDate;
          if (!normalizedMilestoneName || !normalizedMilestoneDate) {
            phaseMilestones[milestoneIndex] = false;
            return;
          }
          const isDuplicate = phase.milestones?.some((m, i) => {
            if (i === milestoneIndex) return false;
            return (
              m.name.trim().toLowerCase() === normalizedMilestoneName &&
              new Date(m.eventDate).toDateString() ===
                new Date(normalizedMilestoneDate).toDateString() &&
              i !== milestoneIndex
            );
          });
          phaseMilestones[milestoneIndex] = isDuplicate || false;
        });
        duplicatedMilestones[phaseIndex] = phaseMilestones;
      });
    }
    return duplicatedMilestones;
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement>,
    keyName?: string,
    rowId?: string,
    subRowId?: string,
    subKeyName?: string
  ) => {
    const { name, value } = e.target;
    handleForm({
      keyName,
      value,
      name,
      rowId,
      subRowId,
      subKeyName,
    });
  };

  // Remove empty key values from payload for draft programs
  const removeEmptyKeysFromPayload = (payload: Project) => {
    // Remove empty keys from the payload
    const cleanedPayload = { ...payload };
    Object.keys(cleanedPayload).forEach((key) => {
      if (
        cleanedPayload[key] === undefined ||
        cleanedPayload[key] === null ||
        cleanedPayload[key] === ''
      ) {
        delete cleanedPayload[key];
      }
    });
    return cleanedPayload;
  };

  const saveForm = async (newValues, isDraft) => {
    setIsSaving(true);
    let result;
    try {
      setLoading(false);
      if (!projectData || (!projectData && isDraft === false)) {
        const payload = {
          ...removeEmptyKeysFromPayload(newValues),
          status: isDraft ? Status.Draft : undefined,
        };
        result = await createProject({ ...payload, programId: activeProgramId });

        if (result && result.success) {
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: projectSuccessMessage.createMessage(`${newValues?.title}`),
              state: NotificationAlert.SUCCESS,
              timeout: 5000,
            })
          );
          setIsSaving(false);
          setIsErrorFree(true);
          setIsSubmit(false);
          await mutateProjects();
          await mutateProgramsProjects();
          setTimeout(() => {
            router.push(`${PATH_PAGE.cmpMyPrograms}/${activeProgramId}`);
          }, 5000);
        }
      } else {
        result = await updateProject({ ...newValues });

        if (result && result.success) {
          setIsSaving(false);
          setIsErrorFree(true);
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: projectSuccessMessage.updateMessage(`${projectData?.title}`),
              state: NotificationAlert.SUCCESS,
              timeout: 5000,
            })
          );
          await mutateProjects();
          setTimeout(() => {
            router.push(
              `${PATH_PAGE.cmpMyPrograms}/${activeProgramId}${PATH_PAGE.cmpMyProjects}/${projectData?.projectId}`
            );
          }, 5000);
        }
      }
    } catch (error) {
      setErrorCode(error?.errorCode);
      setIsErrorFree(false);
      setIsSaving(false);
      if (projectData) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: error?.error ?? projectErrorMessage.updateMessage(`${projectData?.title}`),
            state: NotificationAlert.ALERT,
            timeout: 10000,
          })
        );
      } else {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: error?.error ?? projectErrorMessage.createMessage(`${newValues?.title}`),
            state: NotificationAlert.ALERT,
            timeout: 10000,
          })
        );
      }
      setLoading(true);
    }
  };

  const handleSave = async (e, isDraft = false) => {
    // To Prevent double click's Unexpected behavior
    if (e.detail > 1) {
      return;
    }

    const duplicatePhases = findDuplicatePhases();
    const duplicateMilestones = findDuplicateMilestones();

    const hasDuplicatePhases = duplicatePhases.some((isDuplicate) => isDuplicate);
    const hasDuplicateMilestones = duplicateMilestones.some((phaseMilestones) =>
      phaseMilestones.some((isDuplicate) => isDuplicate)
    );

    setIsSubmit(true);
    setFormIsDraft(isDraft);
    try {
      if (hasDuplicatePhases || hasDuplicateMilestones) {
        setHasDuplicateErrors(true);
      }
      const projectLeads = form?.leads as string;
      const modifiedProjectLeads = !projectLeads
        ? projectLeads
        : projectLeads.replace(/\s*,\s*/g, ',');

      const draftTitle = form.title ? form.title : `Project Draft ${Date.now()}`;
      if (isDraft) {
        setForm({ ...form, title: form.title ? form.title : draftTitle });
      }

      const newValues = {
        ...(form.title ? { title: form.title } : { title: isDraft ? draftTitle : '' }),
        ...(form.description && { description: form.description }),
        ...(modifiedProjectLeads && { leads: modifiedProjectLeads }),
        status: isDraft ? Status.Draft.toString() : null,
        workstreams: form.workstreams && form.workstreams,
        phases: form.phases?.map((phase) => ({
          ...(phase.id && { id: phase.id }),
          ...(phase.name && { name: phase.name }),
          ...(phase.startDate && { startDate: phase.startDate }),
          ...(phase.endDate && { endDate: phase.endDate }),
          milestones:
            phase.milestones &&
            phase.milestones.map((milestone) => ({
              ...(milestone.id && { id: milestone.id }),
              ...(milestone.name && { name: milestone.name }),
              ...(milestone.eventDate && { eventDate: milestone.eventDate }),
            })),
        })),
      };

      if (form.phases && form.phases.length > 0) {
        const filteredPhases = form.phases.map((phase) => ({
          ...(phase.id && { id: phase.id }),
          ...(phase.name && { name: phase.name }),
          ...(phase.startDate && { startDate: phase.startDate }),
          ...(phase.endDate && { endDate: phase.endDate }),
          milestones:
            phase.milestones &&
            phase.milestones.map((milestone) => ({
              ...(milestone.id && { id: milestone.id }),
              ...(milestone.name && { name: milestone.name }),
              ...(milestone.eventDate && { eventDate: milestone.eventDate }),
            })),
        }));

        if (filteredPhases.length > 0) {
          newValues.phases = filteredPhases;
        }
      }

      if (form.workstreams) {
        const workstreams = form.workstreams;
        if (workstreams.length > 0) {
          newValues.workstreams = workstreams;
        }
      }

      const formData = !isDraft
        ? ProjectValidationSchema.parse(newValues)
        : DraftProjectValidationSchema.parse(newValues);

      if (formData && !hasDuplicatePhases && !hasDuplicateMilestones) {
        await saveForm(formData, isDraft);
        setErrors({});
        setHasDuplicateErrors(false);
      }
    } catch (error) {
      setIsErrorFree(false);
      if (error instanceof ZodError) {
        // Handle validation errors
        const fieldErrors: { [key: string]: string } = {};
        error.errors.forEach((err) => {
          fieldErrors[err.path.join('.')] = err.message;
        });
        setErrors(fieldErrors);
      } else {
        if (projectData) {
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: error?.error ?? projectErrorMessage.updateMessage(`${form?.title}`),
              state: NotificationAlert.ALERT,
            })
          );
        }
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: error?.error ?? projectErrorMessage.createMessage(`${form?.title}`),
            state: NotificationAlert.ALERT,
          })
        );
      }
      setErrorCode(error?.errorCode);
    }
  };

  const handleCancel = () => {
    if (isDirty || projectData === undefined) {
      router.back();
    } else {
      router.push(
        `${PATH_PAGE.cmpMyPrograms}/${activeProgramId}${PATH_PAGE.cmpMyProjects}/${projectData?.projectId}`
      );
    }
  };

  const isFormEmpty = (form) => {
    let isEmpty = true; // Assume form is empty initially

    // Loop through each key in the form object
    for (const key in form) {
      if (form.hasOwnProperty(key)) {
        const value = form[key];

        // Check for empty string, null, or undefined
        if (value === '' || value === null || value === undefined) {
          continue;
        }

        // Check for empty array or array with empty objects
        if (Array.isArray(value)) {
          let allItemsEmpty = true;

          // Check if every item in the array is an empty object or array
          for (const item of value) {
            if (typeof item === 'object' && item !== null) {
              // Check if the object has non-empty properties
              const hasNonEmptyProperties = Object.values(item).some(
                (val) => val !== '' && val !== null && (Array.isArray(val) ? val.length > 0 : true)
              );
              if (hasNonEmptyProperties) {
                allItemsEmpty = false;
                break;
              }
            } else if (item !== null && item !== '') {
              // If the item is not an empty value, mark as not empty
              allItemsEmpty = false;
              break;
            }
          }

          if (allItemsEmpty) {
            continue;
          }
        }
        // Check for empty object (no keys)
        if (typeof value === 'object' && value !== null && Object.keys(value).length === 0) {
          continue;
        }
        // If any non-empty value is found, mark the form as not empty
        isEmpty = false;
        break; // No need to check further once we find a non-empty field
      }
    }

    return isEmpty; // If all fields are empty, return true; otherwise false
  };

  useEffect(() => {
    if (!isEmpty(projectData) && !isFormEmpty(projectData) && isFormEmpty(form)) {
      const updatedForm = { ...projectFormInitial };
      Object.keys(projectData).forEach((key) => {
        if (projectData[key] !== null) {
          updatedForm[key] = projectData[key];
        }
      });
      setForm(updatedForm);
    }
  }, [projectData]);

  const handleDelete = (rowId: string, key: string) => {
    const phases = form.phases ?? []; // Ensure we have a valid array
    const workstreams = form.workstreams ?? []; // Ensure we have a valid array

    if (key === 'phases') {
      // Delete a phase
      const newPhases = phases.filter((_, index) => `${key}-${index}` !== rowId);
      setForm({ ...form, phases: newPhases });
    }
    if (key === 'workstreams') {
      // Delete a workstream
      const [_ignored, workstreamIndex] = rowId.split('-');
      const newWorkstreams = workstreams.filter(
        (_workstream, index) => index !== parseInt(workstreamIndex)
      );
      setForm({ ...form, workstreams: newWorkstreams });
    }
    if (key === 'milestones') {
      // Delete a milestone

      const [_, phaseIndex, , milestoneIndex] = rowId.split('-');
      const newPhases = phases.map((phase, pIndex) =>
        pIndex === parseInt(phaseIndex)
          ? {
              ...phase,

              [key]: phase[key]?.filter((__, mIndex) => mIndex !== parseInt(milestoneIndex)),
            }
          : phase
      );
      setForm({ ...form, phases: newPhases });
    }
  };

  const duplicateWithoutId = (data) => {
    const { _id, ...rest } = data;
    if (data.milestones) {
      const duplicatedMilestone = data.milestones.map((item) => duplicateWithoutId(item));
      return { ...rest, milestones: duplicatedMilestone };
    }
    return { ...rest };
  };

  const handleDuplicate = (rowId: string, key: string) => {
    const data = form[key].find((item, index) => `${key}-${index}` === rowId);

    if (data) {
      const newData = duplicateWithoutId(data);
      setForm({
        ...form,
        [key]: [...form[key], { ...newData }],
      });
    }
  };

  const handleAdd = (key, item) => {
    setForm({
      ...form,
      [key]: form[key] ? [...form[key], item] : [item],
    });
  };

  const handleNested = ({ key, rowId, subKeyName }: IHandleNested) => {
    setForm({
      ...form,
      [key]: form[key].map((item, index) =>
        `${key}-${index}` === rowId
          ? {
              ...item,
              [subKeyName]: [...(item[subKeyName] || []), { name: '', eventDate: '' }],
            }
          : item
      ),
    });
  };

  useEffect(() => {
    if (!userCanEdit) return;
    const updateProjectValue = projectData || projectFormInitial;
    const isEqual = !formIsDraft
      ? _isEqual(updateProjectValue, form)
      : _isEqualWith(updateProjectValue, form, (objValue, othValue, key) => {
          // Handle special cases for 'workstreams' and 'phases'
          if (key === 'workstreams' || key === 'phases') {
            if (updateProjectValue[key] === null && form[key]?.[0]?.name === '') {
              return true;
            }
            return undefined;
          }

          // Handle special cases for 'description', 'leads', and 'title'
          if (
            (key === 'description' || key === 'leads' || key === 'title') &&
            objValue === null &&
            othValue === ''
          ) {
            return true;
          }

          // Default comparison
          return undefined;
        });

    setIsDirty(!isEqual);
  }, [project, form, formIsDraft, projectData]);

  const handleConfirmDiscard = () => {
    const targetPage =
      isDirty && projectData
        ? `${PATH_PAGE.cmpMyPrograms}/${activeProgramId}${PATH_PAGE.cmpMyProjects}/${projectData?.projectId}`
        : `${PATH_PAGE.cmpMyPrograms}/${activeProgramId}`;

    if (targetUrl) {
      router.push(`${targetUrl}`);
    } else {
      router.push(targetPage);
    }
  };
  function getButtonTitle(isEditMode, isCreateNewProject, actionButtonTitle) {
    if (isEditMode) {
      return isCreateNewProject ? actionButtonTitle.create : actionButtonTitle.save;
    }
    return actionButtonTitle.edit;
  }

  return (
    <PreventUnsavedStateLoss isDirty={userCanEdit && isDirty}>
      <DiscardChangesModal isDirty={isDirty} handleClick={handleConfirmDiscard} />
      <Stack spacing={2}>
        {/* General Fields */}
        <GeneralInputFields
          data={projectFormFields as IGeneralInputFields}
          isEditMode={isEditMode}
          form={form}
          onChange={handleChange}
          isErrorFree={isErrorFree}
          isDraft={formIsDraft}
          errorCode={errorCode}
          projProgFlag={'project'}
          errors={errors}
        />

        {/* Stakeholder Details */}
        <DetailsDetailsSection
          icon={<Iconify icon={'ic:outline-groups'} sx={{ width: '24px', height: '24px' }} />}
          title="Main points of contact"
          showEditIcon={false}
          showInfoIcon={false}
          isRequired
          dividerSx={{
            borderColor: theme.palette.cmp.strokeLow,
          }}
          stackProps={{
            display: 'flex',
            flexDirection: 'column',
            rowGap: theme.spacing(4),
            paddingBottom: '100px',
          }}
        >
          <MultiTextFieldLayout>
            <Box>
              <InputField
                key={projectLeadField.name}
                name={projectLeadField.name}
                label={projectLeadField.displayName}
                placeholder={projectLeadField.placeholder}
                value={form[projectLeadField.name] || ''}
                isRequired={projectLeadField.isRequired}
                isEditMode={isEditMode}
                characterLimit={PROJECT_LEAD_CHARACTERS}
                onChange={handleChange}
                type={projectLeadField.type as Field}
                hasError={!!errors?.[projectLeadField.name]}
                helperText={
                  errors?.[projectLeadField.name] ||
                  (!isErrorFree && !form[projectLeadField.name]
                    ? errors?.[projectLeadField.name]
                    : undefined)
                }
                errorIconSx={{
                  top: theme.spacing(1.5),
                }}
                inputProps={{
                  onInput: handleChange,
                  maxLength: 240,
                }}
              />
            </Box>
          </MultiTextFieldLayout>
        </DetailsDetailsSection>

        {/* Workstream */}
        <DetailsDetailsSection
          icon={
            <Iconify icon="material-symbols:network-cell" sx={{ width: '24px', height: '24px' }} />
          }
          title="Workstreams"
          showEditIcon={false}
          showInfoIcon={false}
          isRequired={false}
          dividerSx={{
            borderColor: theme.palette.cmp.strokeLow,
          }}
          stackProps={{
            display: 'flex',
            flexDirection: 'column',
            rowGap: theme.spacing(4),
            paddingBottom: '100px',
          }}
        >
          <Workstream
            isEditMode={isEditMode}
            form={form}
            data={workstreamData as IDataFields}
            onChange={handleChange}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            onAdd={handleAdd}
            errors={errors}
          />
        </DetailsDetailsSection>

        {/* Phase fields */}
        <DetailsDetailsSection
          icon={
            <Iconify
              icon={'mdi:flip-to-front'}
              sx={{
                width: '24px',
                height: '24px',
              }}
            />
          }
          title="Phase"
          showEditIcon={false}
          showInfoIcon={false}
          isRequired
          requiredInfo={phaseFieldsData.phase.requiredInfo}
          dividerSx={{
            borderColor: theme.palette.cmp.strokeLow,
          }}
          stackProps={{
            display: 'flex',
            flexDirection: 'column',
            rowGap: theme.spacing(4),
            paddingBottom: '100px',
          }}
        >
          <Phase
            isEditMode={isEditMode}
            form={form}
            data={phaseFieldsData}
            onChange={handleChange}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            onAdd={handleAdd}
            onAddMilestone={handleNested}
            onCalendarChange={handleForm}
            isDraft={formIsDraft}
            isErrorFree={isErrorFree}
            containsDuplicate={findDuplicatePhases()}
            containsMilestoneDuplicate={findDuplicateMilestones()}
            isSinglePhase={form.phases?.length === 1}
            dividerSx={{
              py: 2,
            }}
            errors={errors}
          />
        </DetailsDetailsSection>

        <StickyBox sx={{ zIndex: 1 }}>
          <MultiActionButton
            isAddMode={false}
            isEditMode
            isCreateMode={isCreateNewProject}
            handleSave={handleSave}
            handleCancel={handleCancel}
            buttonTitle={getButtonTitle(isEditMode, isCreateNewProject, actionButtonTitle)}
            showSaveForLater
            isShowSaveForLaterEnabled={hasRequiredKeysForDraft}
            isSubmitEnabled={loading}
          />
        </StickyBox>
      </Stack>
    </PreventUnsavedStateLoss>
  );
};

export default ProjectForm;
