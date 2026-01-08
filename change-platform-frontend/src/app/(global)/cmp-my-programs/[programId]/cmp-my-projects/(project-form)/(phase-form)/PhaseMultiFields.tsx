'use client';

// react
import React, { useState, ChangeEvent } from 'react';

// mui
import { Box, Stack, IconButton, useTheme, Typography } from '@mui/material';

// components
import MultiTextFieldLayout from 'src/stories/components/MultiTextFieldLayout/MultiTextFieldLayout';
import CalendarField from '@/[programId]/cmp-my-projects/(project-form)/(phase-form)/CalendarField';
import {
  IHandleForm,
  IHandleNested,
} from '@/[programId]/cmp-my-projects/(project-form)/ProjectForm';
import { NotificationAlert } from '@/stories/components/Notification';

// stories
import InputField from 'src/stories/components/InputField/InputField';
import { OutlinedButton } from 'src/stories/components/Button';
import DeletionModal from 'src/stories/components/DeletionModal/DeletionModal';
import { Iconify } from 'src/stories/components/Iconify';

// static
import { duplicateMilestone, duplicateMilestoneDate, duplicatePhase } from 'src/_cmp_static';

// redux
import { useDispatch } from 'react-redux';
import { addNotification } from 'src/redux/slices/notification';

// utils
import { ErrorsInterface } from 'src/utils/validate';

// layout
import FlexBoxLayout from 'src/layouts/FlexBoxLayout';

// auth
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { EditorAccess } from 'src/auth/role-access-groups';

// static
import { phaseDelete, mileStoneDelete } from 'src/_cmp_static/_validation_modal';

//  --------------------------------------------------------------------

interface ISingleFieldConfig {
  name: string;
  keyName?: string;
  displayName: string;
  placeholder: string;
  maxDateRestriction?: string;
  isRequired: boolean;
  minDateRestriction?: string;
  characterLimit?: number;
  type: string;
}

interface ISingleField {
  id?: string;
  name: string;
  startDate: string;
  endDate: string;
  milestones: {
    id?: string;
    name: string;
    eventDate: string;
    milestoneDate: string;
  }[];
  phases?: IPhaseFields[];
}
export interface IPhaseFields {
  phase: ISingleFieldConfig;
  startDate: ISingleFieldConfig;
  endDate: ISingleFieldConfig;
  milestone: ISingleFieldConfig;
  milestoneDate: ISingleFieldConfig;
}
interface IPhaseMultiFields {
  isEditMode: boolean;
  index: number;
  data: IPhaseFields;
  form: ISingleField;
  keyName: string;
  onChange: (
    e: ChangeEvent<HTMLInputElement>,
    keyName?: string,
    rowId?: string,
    subRowId?: string,
    subKeyName?: string
  ) => void;
  onDelete: (rowId: string, key: string) => void;
  onDuplicate: (rowId: string, key: string) => void;
  onAddMilestone: ({ key, rowId, subKeyName }: IHandleNested) => void;
  onCalendarChange: ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => void;
  rowId: string;
  isDraft?: boolean;
  isErrorFree?: boolean;
  isSinglePhase?: boolean;
  containsDuplicate?: boolean[];
  containsMilestoneDuplicate?: boolean[][];
  errors?: ErrorsInterface;
}

const PhaseMultiFields = ({
  isEditMode,
  index,
  data,
  form,
  onChange,
  keyName,
  onDelete,
  onDuplicate,
  onAddMilestone,
  onCalendarChange,
  rowId,
  isDraft,
  isErrorFree,
  isSinglePhase,
  containsDuplicate,
  errors,
  containsMilestoneDuplicate,
}: IPhaseMultiFields) => {
  const { phase, startDate, endDate, milestone, milestoneDate } = data;

  const [isOpen, setIsOpen] = useState(false);
  const [deletionTargetIndex, setDeletionTargetIndex] = useState<number | null>(null);
  const dispatch = useDispatch();

  const theme = useTheme();

  // Handle add milestone logic
  const handleAddMilestone = () => {
    onAddMilestone({
      key: keyName,
      rowId,
      subKeyName: data.milestone.keyName ?? '',
    });
  };

  const handleDeletePhaseModal = (_rowId: string, _keyName: string) => {
    onDelete(_rowId, _keyName);
    setIsOpen(false);
    dispatch(
      addNotification({
        key: crypto.randomUUID(),
        title: phaseDelete.notificationSuccess(
          form.name ? form.name : `${phase.displayName} ${index + 1}`
        ),
        state: NotificationAlert.SUCCESS,
        timeout: 5000,
      })
    );
  };

  const handleDeleteMileStoneModal = (
    _keyName: string,
    _dataKeyName: string | undefined,
    _index: number,
    idx: number,
    milestoneName: string | undefined,
    milestoneDisplayName: string | undefined
  ) => {
    onDelete(`${keyName}-${index}-${_dataKeyName}-${idx}`, _dataKeyName as string);
    setDeletionTargetIndex(null);
    dispatch(
      addNotification({
        key: crypto.randomUUID(),
        title: mileStoneDelete.notificationSuccess(
          milestoneName || `${milestoneDisplayName} ${idx + 1}`
        ),
        state: NotificationAlert.SUCCESS,
      })
    );
  };

  /* TODO: implement further date resitriction base on certain conditions for:
   Phases (unique ranges for each phase)
   Milestones(within the phase date)

  const sortDateASC = (dates) => dates?.sort((a, b) => a.localeCompare(b));
  const sortDateDESC = (dates) => dates?.sort((a, b) => -a.localeCompare(b));
  const removeEmptyString = (dates) => dates?.filter((date) => date !== '');

  const milestoneDates = form.milestones.map((el) => el.eventDate);

   const getStartMaxDate = () => {
     const dates = [...milestoneDates, form.endDate];
     return sortDateASC(removeEmptyString(dates))[0];
   };

   const getEndMinDate = () => {
     const dates = [...milestoneDates, form.startDate];
     return sortDateDESC(removeEmptyString(dates))[0];
   };
  */

  const rowIdPath = rowId.replace('-', '.');
  const errorPhaseName = `${rowIdPath}.${phase.name}`;

  // genrating unique id for key
  let idCounter = 0;

  function generateUniqueId() {
    // eslint-disable-next-line no-plusplus
    return `id-${idCounter++}`;
  }

  return (
    <Box>
      <Stack sx={{ mt: 2, alignItems: 'flex-start' }}>
        <FlexBoxLayout sx={{ width: '100%' }}>
          <MultiTextFieldLayout>
            <InputField
              isEditMode={isEditMode}
              keyName={keyName}
              rowId={rowId}
              name={phase.name}
              label={`${phase.displayName} ${index + 1} name`}
              placeholder={phase.placeholder}
              isRequired={phase.isRequired}
              value={form.name}
              characterLimit={phase.characterLimit}
              onChange={onChange}
              hasError={!!errors?.[errorPhaseName] || (containsDuplicate ?? [])[index]}
              helperText={
                errors?.[errorPhaseName]
                  ? errors[errorPhaseName]
                  : (containsDuplicate ?? [])[index]
                    ? duplicatePhase
                    : ''
              }
              errorIconSx={{
                top: theme.spacing(1.5),
              }}
            />
            <Stack direction={{ md: 'column', lg: 'row' }}>
              <Box>
                {/* Calendar Field for Phase start date */}
                <CalendarField
                  keyName={keyName}
                  name={startDate.name}
                  rowId={rowId}
                  label={startDate.displayName}
                  isRequired={startDate.isRequired}
                  selectedDate={form.startDate}
                  onChange={onCalendarChange}
                  isEmpty
                  placeholder={startDate.placeholder}
                  maxDate={new Date(form.endDate)}
                  isErrorFree={!!errors?.[`${rowIdPath}.${startDate.name}`]}
                />
                <Box sx={{ marginTop: '5px' }}>
                  <Typography
                    sx={{
                      margin: 0,
                      lineHeight: '120%',
                      fontSize: '10px',
                      fontWeight: 400,
                      color: theme.newPalette.texts[35],
                      textAlign: 'right',
                      marginRight: '10px',
                      paddingBottom: '1px',
                    }}
                  >
                    Use correct date format
                  </Typography>
                  {/* Error message text */}
                  {errors?.[`${rowIdPath}.${startDate.name}`] && (
                    <Typography
                      sx={{
                        margin: 0,
                        lineHeight: '120%',
                        fontSize: '10px',
                        fontWeight: 400,
                        color: theme.newPalette.error[40],
                        textAlign: 'right',
                        marginRight: '10px',
                      }}
                    >
                      {errors[`${rowIdPath}.${startDate.name}`]}
                    </Typography>
                  )}
                </Box>
              </Box>
              <Box sx={{ ml: { sm: 0, lg: 12 }, mt: { xs: 1, sm: 4, lg: 0 } }}>
                {/* Calendar Field for Phase end date */}
                <CalendarField
                  keyName={keyName}
                  name={endDate.name}
                  rowId={rowId}
                  label={endDate.displayName}
                  isRequired={endDate.isRequired}
                  selectedDate={form.endDate}
                  onChange={onCalendarChange}
                  isEmpty
                  placeholder={endDate.placeholder}
                  minDate={new Date(form.startDate)}
                  isErrorFree={!!errors?.[`${rowIdPath}.${endDate.name}`]}
                />
                <Box sx={{ marginTop: '5px' }}>
                  <Typography
                    sx={{
                      margin: 0,
                      lineHeight: '120%',
                      fontSize: '10px',
                      fontWeight: 400,
                      color: theme.newPalette.texts[35],
                      textAlign: 'right',
                      marginRight: '10px',
                      marginBottom: '1px',
                    }}
                  >
                    Use correct date format
                  </Typography>

                  {/* Error message text */}
                  {errors?.[`${rowIdPath}.${endDate.name}`] && (
                    <Typography
                      sx={{
                        margin: 0,
                        lineHeight: '120%',
                        fontSize: '10px',
                        color: theme.newPalette.error[40],
                        textAlign: 'right',
                        marginRight: '10px',
                      }}
                    >
                      {errors[`${rowIdPath}.${endDate.name}`]}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Stack>
          </MultiTextFieldLayout>
          <Box sx={{ cursor: 'pointer', ml: { sm: 0, lg: 8 } }}>
            <RoleBasedGuard allowedRoles={EditorAccess}>
              <IconButton
                disabled={isSinglePhase} // Disable the IconButton if there is only one phase
                sx={{
                  color: theme.palette.grey[1700],
                }}
                onClick={() => {
                  setIsOpen(!isOpen);
                }}
              >
                <Iconify icon="mdi:trash-outline" />
              </IconButton>
            </RoleBasedGuard>

            {/* Deletion Modal for Phases */}
            <DeletionModal
              header={phaseDelete.modalHeader(
                form.name ? form.name : `${phase.displayName} ${index + 1}`
              )}
              body={phaseDelete.modalBody}
              open={isOpen}
              closeModal={() => {
                setIsOpen(false);
              }}
              handleClick={() => handleDeletePhaseModal(rowId, keyName)}
            />
          </Box>
        </FlexBoxLayout>
      </Stack>

      {/* Conditionally render the milestone section if there are milestones or if the "Add milestone" button has been clicked */}
      {form.milestones?.length > 0 && (
        <Stack sx={{ mt: 2, alignItems: 'flex-start' }}>
          {form.milestones.map((el, idx) => {
            const subRowId = `${data.milestone.keyName}-${idx}`;
            const subRowIdPath = subRowId.replace('-', '.');
            const errorMilestoneName = `${rowIdPath}.${subRowIdPath}.${milestone.name}`;
            const errorMilestoneEventDate = `${rowIdPath}.${subRowIdPath}.${milestoneDate.name}`;

            return (
              <FlexBoxLayout key={generateUniqueId()}>
                <MultiTextFieldLayout
                  key={generateUniqueId()}
                  sx={{
                    mt: 2,
                    alignItems: 'flex-start',
                    position: 'relative',
                    flexWrap: 'wrap',
                    '& .MuiBox-root': {
                      '@media screen and (max-width: 1439px)': {
                        marginLeft: '0px',
                      },
                    },
                  }}
                >
                  <InputField
                    isEditMode={isEditMode}
                    keyName={keyName}
                    rowId={rowId}
                    subRowId={subRowId}
                    subKeyName={data.milestone.keyName}
                    name={milestone.name}
                    label={`${milestone.displayName} ${idx + 1}`}
                    placeholder={milestone.placeholder}
                    isRequired={milestone.isRequired}
                    value={el.name}
                    characterLimit={milestone.characterLimit}
                    onChange={onChange}
                    hasError={
                      !!errors?.[errorMilestoneName] || containsMilestoneDuplicate?.[index]?.[idx]
                    }
                    helperText={
                      errors?.[errorMilestoneName]
                        ? errors[errorMilestoneName]
                        : containsMilestoneDuplicate?.[index]?.[idx]
                          ? duplicateMilestone
                          : ''
                    }
                    errorIconSx={{
                      top: theme.spacing(1.5),
                    }}
                  />
                  {/* Calendar Field for Milestone date */}
                  <CalendarField
                    keyName={keyName}
                    name={milestoneDate.name}
                    rowId={rowId}
                    subRowId={`${data.milestoneDate.keyName}-${idx}`}
                    subKeyName={data.milestoneDate.keyName}
                    label={milestoneDate.displayName}
                    isRequired={milestoneDate.isRequired}
                    selectedDate={el.eventDate || el.milestoneDate}
                    onChange={onCalendarChange}
                    isEmpty
                    placeholder={milestoneDate.placeholder}
                    minDate={new Date(form.startDate)}
                    maxDate={new Date(form.endDate)}
                    isErrorFree={
                      !!errors?.[errorMilestoneEventDate] ||
                      containsMilestoneDuplicate?.[index]?.[idx]
                    }
                    errorMessage={
                      errors?.[errorMilestoneEventDate]
                        ? 'This field is required'
                        : containsMilestoneDuplicate?.[index]?.[idx]
                          ? duplicateMilestoneDate
                          : ''
                    }
                  />
                  <Box sx={{ pt: 6 }}>
                    <RoleBasedGuard allowedRoles={EditorAccess}>
                      <OutlinedButton
                        size="small"
                        icon={'mdi:trash-outline'}
                        sx={{
                          bottom: 25,
                          textTransform: 'unset',
                        }}
                        onClick={() => {
                          setDeletionTargetIndex(idx); // Set the target index for deletion
                        }}
                      >
                        Remove milestone {`${idx + 1}`}
                      </OutlinedButton>
                    </RoleBasedGuard>

                    {/* Deletion Modal for Milestones */}
                    <DeletionModal
                      header={mileStoneDelete.modalHeader(
                        el.name ? el.name : `${milestone.displayName} ${idx + 1}`
                      )}
                      body={mileStoneDelete.modalBody}
                      open={deletionTargetIndex === idx}
                      closeModal={() => {
                        setDeletionTargetIndex(null);
                      }}
                      handleClick={() =>
                        handleDeleteMileStoneModal(
                          keyName,
                          data.milestone.keyName,
                          index,
                          idx,
                          el.name,
                          milestone.displayName
                        )
                      }
                    />
                  </Box>
                </MultiTextFieldLayout>
              </FlexBoxLayout>
            );
          })}
        </Stack>
      )}
      <Stack sx={{ mt: 2, alignItems: 'flex-start' }}>
        <Box sx={{ pt: 2 }}>
          <OutlinedButton
            size="small"
            icon={'ep:plus'}
            onClick={handleAddMilestone}
            sx={{
              textTransform: 'unset',
            }}
          >
            Add milestone
          </OutlinedButton>
        </Box>
      </Stack>
    </Box>
  );
};

export default PhaseMultiFields;
