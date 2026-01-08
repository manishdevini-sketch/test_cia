'use client';

// react
import { ChangeEvent, useEffect, useMemo, useState } from 'react';

// lodash
import isEmpty from 'lodash/isEmpty';
import _isEqual from 'lodash/isEqual';
import _isEqualWith from 'lodash/isEqualWith';

// @mui
import { Box, Stack, styled, useTheme } from '@mui/material';

// next
import { useRouter } from 'next/navigation';

// paths
import { PATH_PAGE } from 'src/routes/paths';

// constants
import { Field, Status } from 'src/constants/projects';

// hooks
import usePrograms from 'src/hooks/backend/usePrograms';
import useProgram from 'src/hooks/backend/useProgram';
import useLinkClickHandler from 'src/hooks/useLinkClickHandler';

// auth
import { EditorAccess } from 'src/auth/role-access-groups';
import useRoles from 'src/hooks/useRoles';

// components
import Phase from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/(project-form)/(phase-form)/Phase';
import GeneralInputFields, {
  IGeneralInputFields,
} from 'src/app/(global)/cmp-my-programs/[programId]/cmp-my-projects/(project-form)/GeneralInputFields';
import { MultiActionButton } from 'src/stories/components/Button';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';
import { Iconify } from 'src/stories/components/Iconify';
import InputField from 'src/stories/components/InputField/InputField';
import MultiTextFieldLayout from 'src/stories/components/MultiTextFieldLayout/MultiTextFieldLayout';
import { SelectComponent } from 'src/stories/components/Select/Select';
import { PreventUnsavedStateLoss } from 'src/stories/components/PreventUnsavedStateLoss';
import { DiscardChangesModal } from '@/stories/components/DeletionModal/DiscardChangesModal';
import { NotificationAlert } from '@/stories/components/Notification';

// static
import {
  actionButtonTitle,
  phaseFieldsData,
  programActionButtonTitle,
  programFormFields,
  programFormInitial,
  programLeadField,
  programType,
  programTypeField,
  sponsorField,
} from 'src/_cmp_static';
import { programErrorMessage, programSuccessMessage } from 'src/_cmp_static/_validation_modal';

// validator
import { ProgramData } from 'src/validator/program';

// redux
import { dispatch } from 'src/redux/store';
import { addNotification } from 'src/redux/slices/notification';
import { updateActiveNavigationCategory } from 'src/redux/slices/calculations';

// types
import { NavigationCategory } from 'src/@types/navigation';

// zod
import { ZodError } from 'zod';
import { ProgramValidationSchema, DraftProgramValidationSchema } from 'src/validator/forms/program';

const StickyBox = styled(Stack)(({ theme }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: theme.palette.common.white,
}));

export interface ErrorsInterface {
  [key: string]: string;
}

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

interface IProgramFormProps {
  activeProgramId: string;
  programData?: ProgramData;
  isEditMode: boolean;
  isCreateNewProgram: boolean;
}

const ProgramForm = ({
  activeProgramId,
  programData,
  isEditMode,
  isCreateNewProgram,
}: IProgramFormProps) => {
  const router = useRouter();
  const theme = useTheme();

  const [isErrorFree, setIsErrorFree] = useState<boolean>(true);
  const [formIsDraft, setFormIsDraft] = useState<boolean>(true);
  const [isSubmit, setIsSubmit] = useState(false);

  // get error code for error handling
  const [errorCode, setErrorCode] = useState<number>(0);

  const { createProgram, updateProgram } = useProgram(activeProgramId);
  const { mutatePrograms, isLoadingPrograms, isValidatingPrograms } = usePrograms();

  const [form, setForm] = useState<ProgramData>({ ...programFormInitial });

  const { roleProvidesAccess } = useRoles();

  // errors
  const [errors, setErrors] = useState<ErrorsInterface>({});
  // errors for duplicate phases and milestones
  const [hasDuplicateErrors, setHasDuplicateErrors] = useState<boolean>(false);

  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // is saving
  const [isSaving, setIsSaving] = useState(false);

  // If the user has changes in the details and does not save them, and click any link, a discard modal will pop up.
  useLinkClickHandler(isDirty, setTargetUrl);

  const userCanEdit = roleProvidesAccess(EditorAccess);

  useEffect(() => {
    dispatch(updateActiveNavigationCategory({ value: NavigationCategory.ProgramOverview }));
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
    const milestoneNamesInPhases: { [name: string]: Set<string> } = {};

    if (form.phases !== undefined && form.phases !== null) {
      form.phases.forEach((phase, phaseIndex) => {
        const phaseMilestones: boolean[] = [];
        phase.milestones?.forEach((milestone, milestoneIndex) => {
          const milestoneName = milestone.name;
          const normalizedMilestoneName = milestone.name.trim().toLowerCase();

          if (!milestoneNamesInPhases[milestoneName]) {
            milestoneNamesInPhases[milestoneName] = new Set();
          }

          // Check if the milestone name appears in a different phase
          if (milestoneNamesInPhases[milestoneName].size > 0) {
            phaseMilestones[milestoneIndex] = true;
          }

          // Add the current phase ID to the set of IDs for this milestone name
          milestoneNamesInPhases[milestoneName].add(phase.id);

          // Check for duplicate milestones within the same phase
          const isDuplicate = phase.milestones?.some(
            (m, i) =>
              m.name.trim().toLowerCase() === normalizedMilestoneName &&
              new Date(m.eventDate).toDateString() ===
                new Date(milestone.eventDate).toDateString() &&
              i !== milestoneIndex
          );
          phaseMilestones[milestoneIndex] =
            (milestone?.name?.length ? isDuplicate : false) || false;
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
  const removeEmptyKeysFromPayload = (payload: ProgramData) => {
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

  // from program form
  const saveForm = async (commonValues, isDraft) => {
    setIsSaving(true);
    try {
      setLoading(false);
      let result;
      if (!programData || (!programData && isDraft === false)) {
        const { title, phases, ...filteredForm } = commonValues;
        const cleanedPhases = phases?.map(({ _id, ...rest }) => rest);
        const payload = {
          ...removeEmptyKeysFromPayload(filteredForm),
          phases: cleanedPhases ?? undefined,
          programType:
            form.programType && form.programType?.length > 0 ? form.programType : undefined,
          status: isDraft ? Status.Draft : undefined,
          title,
        };
        result = await createProgram(payload);
        await mutatePrograms();

        if (result && result.success) {
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: programSuccessMessage.createMessage(`${title || ''}`),
              state: NotificationAlert.SUCCESS,
              timeout: 6000,
            })
          );
          setIsSaving(false);
          setIsErrorFree(true);
          setIsSubmit(false);
          setTimeout(async () => {
            await router.push(`${PATH_PAGE.cmpMyPrograms}`);
          }, 5000);
        }
      } else {
        const { phases, ...filteredForm } = form;
        const cleanedPhases = phases?.map((phase) => {
          const { id, ...rest } = phase;
          return id === '' ? rest : phase;
        });
        const { clientId, ...removedClientId } = filteredForm;

        result = await updateProgram({
          ...removedClientId,
          phases: cleanedPhases,
        });

        if (result && result.success) {
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: programSuccessMessage.updateMessage(`${programData?.title}`),
              state: NotificationAlert.SUCCESS,
              timeout: 6000,
            })
          );
          setIsErrorFree(true);
          setIsSaving(false);
          setIsSubmit(false);
          setTimeout(() => {
            router.push(`${PATH_PAGE.cmpMyPrograms}/${activeProgramId}`);
          }, 5000);
          await mutatePrograms();
        }
      }
    } catch (error) {
      setErrorCode(error?.errorCode);
      setIsErrorFree(false);
      setIsSaving(false);
      if (programData) {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: error?.error ?? programErrorMessage.updateMessage(`${form?.title}`),
            state: NotificationAlert.ALERT,
            timeout: 10000,
          })
        );
      } else {
        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: error?.error ?? programErrorMessage.createMessage(`${form?.title || ''}`),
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

    // Check if any duplicates exist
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

      const programLeads = form?.leads as string;
      const modifiedProgramLeads = !programLeads
        ? programLeads
        : programLeads.replace(/\s*,\s*/g, ',');
      const draftTitle = form.title ? form.title : `Program Draft ${Date.now()}`;
      if (isDraft) {
        setForm({ ...form, title: form.title ? form.title : draftTitle });
      }

      const commonValues = {
        ...(form.title ? { title: form.title } : { title: isDraft ? draftTitle : '' }),
        ...(form.description && { description: form.description }),
        ...(form.leads && { leads: modifiedProgramLeads }),
        status: isDraft ? Status.Draft : undefined,
        ...(form.sponsor && { sponsor: form.sponsor }),
        ...(form.programType && { programType: form.programType }),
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
            phase.milestones
              .filter((milestone) => milestone.name || milestone.eventDate)
              .map((milestone) => ({
                ...(milestone.id && { id: milestone.id }),
                ...(milestone.name && { name: milestone.name }),
                ...(milestone.eventDate && { eventDate: milestone.eventDate }),
              })),
        }));

        if (filteredPhases.length > 0) {
          commonValues.phases = filteredPhases;
        }
      }

      const programValues = {
        ...commonValues,
      };

      const formData = !isDraft
        ? ProgramValidationSchema.parse(programValues)
        : DraftProgramValidationSchema.parse(programValues);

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
        if (programData) {
          dispatch(
            addNotification({
              key: crypto.randomUUID(),
              title: error?.error ?? programErrorMessage.updateMessage(`${form?.title}`),
              state: NotificationAlert.ALERT,
            })
          );
        }

        dispatch(
          addNotification({
            key: crypto.randomUUID(),
            title: error?.error ?? programErrorMessage.createMessage(`${form?.title}`),
            state: NotificationAlert.ALERT,
          })
        );
      }
      setErrorCode(error?.errorCode);
    }
  };

  const handleCancel = () => {
    if (isDirty || activeProgramId === undefined) {
      router.back();
    } else {
      router.push(`${PATH_PAGE.cmpMyPrograms}/${activeProgramId}`);
    }
  };

  useEffect(() => {
    if (!userCanEdit) return;
    const updateProgramValue = programData || programFormInitial;
    const isEqual = !formIsDraft
      ? _isEqual(updateProgramValue, form)
      : _isEqualWith(updateProgramValue, form, (objValue, othValue, key) => {
          // Handle special cases for 'phases'
          if (key === 'phases') {
            if (updateProgramValue?.[key] === null && form[key]?.[0].name === '') {
              return true;
            }
            return undefined;
          }

          // Handle special cases for 'description', 'programType', 'leads', 'sponsor' and 'title'
          if (
            (key === 'description' ||
              key === 'title' ||
              key === 'programType' ||
              key === 'leads' ||
              key === 'sponsor') &&
            objValue === null &&
            othValue === ''
          ) {
            return true;
          }

          // Default comparison
          return undefined;
        });

    setIsDirty(!isEqual);
  }, [programData, form, formIsDraft]);

  useEffect(() => {
    if (!isEmpty(programData)) {
      const updatedForm = { ...programFormInitial };
      Object.keys(programData).forEach((key) => {
        if (programData[key] !== null) {
          updatedForm[key] = programData[key];
        }
      });
      setForm(updatedForm);
    }
  }, [programData]);

  const handleDelete = (rowId: string, key: string) => {
    const phases = form.phases ?? [];
    if (key === 'phases') {
      // Delete a phase
      const newPhases = phases.filter((_, index) => `${key}-${index}` !== rowId);
      setForm({ ...form, phases: newPhases });
    } else {
      // Delete a milestone from a specific phase
      const [_phaseKey, phaseIndex, _milestoneKey, milestoneIndex] = rowId.split('-');
      const newPhases = form.phases.map((phase, pIndex) =>
        pIndex === parseInt(phaseIndex)
          ? {
              ...phase,
              [key]: phase[key].filter((_, mIndex) => mIndex !== parseInt(milestoneIndex)),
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

  const handleSelectChange = (value: string[]) => {
    handleForm({ name: programTypeField.name, value: value[0] || '' });
  };

  const options = useMemo(
    () =>
      programType.map((option, index) => ({
        id: index.toString(),
        name: option.value,
        value: option.value,
        label: option.label,
      })),
    [programType]
  );

  const handleConfirmDiscard = () => {
    const targetPage =
      isDirty && programData
        ? `${PATH_PAGE.cmpMyPrograms}/${activeProgramId}`
        : `${PATH_PAGE.cmpMyPrograms}`;

    if (targetUrl) {
      router.push(`${targetUrl}`);
    } else {
      router.push(targetPage);
    }
  };

  return (
    <PreventUnsavedStateLoss isDirty={userCanEdit && isDirty}>
      <DiscardChangesModal isDirty={isDirty} handleClick={handleConfirmDiscard} />
      <Stack spacing={2}>
        {/* General Fields */}
        {programFormFields !== undefined && (
          <GeneralInputFields
            data={programFormFields as IGeneralInputFields}
            isEditMode={isEditMode}
            form={form}
            onChange={handleChange}
            isErrorFree={isErrorFree}
            isDraft={formIsDraft}
            errorCode={errorCode}
            projProgFlag={'program'}
            errors={errors}
          />
        )}
        {/* Platform Implementation Details */}
        <DetailsDetailsSection
          icon={<Iconify icon={'ic:outline-loyalty'} sx={{ width: '24px', height: '24px' }} />}
          title="Program type"
          showEditIcon={false}
          showInfoIcon={false}
          isRequired
          dividerSx={{
            borderColor: theme.palette.cmp.strokeLow,
            width: '100%',
          }}
          stackProps={{
            display: 'flex',
            flexDirection: 'column',
            paddingBottom: '100px',
            flexWrap: 'wrap',
          }}
        >
          <MultiTextFieldLayout>
            <Box>
              <SelectComponent
                searchBoxWidth={'305px'}
                titleText={programTypeField.displayName}
                isRequired
                showSearchBar
                hasError={!!errors?.programType as boolean}
                multiple={false}
                isEditMode={isEditMode}
                options={options}
                width={340}
                height={48}
                value={form[programTypeField.name] ? [form[programTypeField.name]] : []}
                onSelect={handleSelectChange}
                formHelperTextPosition={0}
                enableTooltip
              />
            </Box>
          </MultiTextFieldLayout>
        </DetailsDetailsSection>

        {/* Stakeholder Details */}
        <DetailsDetailsSection
          icon={<Iconify icon={'ic:outline-groups'} sx={{ width: '24px', height: '24px' }} />}
          title="Main points of contact"
          showEditIcon={false}
          showInfoIcon={false}
          isRequired
          dividerSx={{
            borderColor: theme.palette.cmp.strokeLow,
            width: '100%',
          }}
          stackProps={{
            display: 'flex',
            flexDirection: 'column',
            rowGap: theme.spacing(4),
            paddingBottom: '100px',
            flexWrap: 'wrap',
          }}
        >
          <MultiTextFieldLayout>
            <Box>
              <InputField
                key={programLeadField.name}
                name={programLeadField.name}
                label={programLeadField.displayName}
                placeholder={programLeadField.placeholder}
                value={form[programLeadField.name] || ''}
                isRequired={programLeadField.isRequired}
                isEditMode={isEditMode}
                characterLimit={programLeadField.characterLimit}
                onChange={handleChange}
                type={programLeadField.type as Field}
                hasError={!!errors[programLeadField.name]}
                helperText={
                  errors?.[programLeadField.name] ? errors?.[programLeadField.name] : undefined
                }
                errorIconSx={{
                  top: '12px',
                }}
                inputProps={{
                  onInput: handleChange,
                  maxLength: 240,
                }}
              />
            </Box>
            <Box>
              <InputField
                key={sponsorField.name}
                name={sponsorField.name}
                label={sponsorField.displayName}
                placeholder={sponsorField.placeholder}
                value={form[sponsorField.name] || ''}
                isRequired={sponsorField.isRequired}
                isEditMode={isEditMode}
                characterLimit={sponsorField.characterLimit}
                onChange={handleChange}
                type={sponsorField.type as Field}
                hasError={!!errors?.sponsor}
                helperText={errors?.sponsor ?? undefined}
                errorIconSx={{
                  top: '12px',
                }}
                inputProps={{
                  onInput: handleChange,
                }}
              />
            </Box>
          </MultiTextFieldLayout>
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
          dividerSx={{
            borderColor: theme.palette.cmp.strokeLow,
            width: '100%',
          }}
          stackProps={{
            display: 'flex',
            flexDirection: 'column',
            paddingBottom: '100px',
            flexWrap: 'wrap',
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
            isCreateMode={isCreateNewProgram}
            handleSave={handleSave}
            handleCancel={handleCancel}
            buttonTitle={
              isEditMode
                ? isCreateNewProgram
                  ? programActionButtonTitle.create
                  : actionButtonTitle.save
                : actionButtonTitle.edit
            }
            showSaveForLater
            sx={{ textTransform: 'none' }}
            isSubmitEnabled={!isLoadingPrograms && !isValidatingPrograms && loading}
            isShowSaveForLaterEnabled={hasRequiredKeysForDraft}
          />
        </StickyBox>
      </Stack>
    </PreventUnsavedStateLoss>
  );
};

export default ProgramForm;
