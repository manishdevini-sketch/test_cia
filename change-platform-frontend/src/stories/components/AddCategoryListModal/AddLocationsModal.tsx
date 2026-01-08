'use client';

// react
import React, { useEffect, useMemo, useState } from 'react';

// mui
import { Modal, Stack } from '@mui/material';

// zod
import { z, ZodError } from 'zod';

// types
import { FormError, ModalForm } from '@/stories/components/AddCategoryListModal/types';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// components
import AddCategoryListModalTitle, {
  ITooltip,
} from 'src/stories/components/AddCategoryListModal/AddCategoryListModalTitle';
import AddCategoryListModalFilters, {
  Filter,
  FilterOption,
  FilterOptionTypes,
} from 'src/stories/components/AddCategoryListModal/AddCategoryListModalFilters';
import AddCategoryListModalSelection from 'src/stories/components/AddCategoryListModal/AddCategoryListModalSelection';
import { FilledButton, OutlinedButton } from '@/stories/components/Button';
import {
  AddCategoryListModalProps,
  ModalInner,
} from '@/stories/components/AddCategoryListModal/shared';

// utils
import {
  applyFilters,
  deduplicateFlattenedData,
  flattenNestedData,
  getLeafNodes,
  getLowestLevel,
  getOptionsFromNestedLevel,
  removeConflictingFilters,
} from 'src/stories/components/AddCategoryListModal/utils';

// static
import {
  locationFilterTitle,
  locationModalTitle,
  locationNotificationAlertMessage,
  locationSelectionTitle,
  locationTooltipText,
  locationTooltipTitle,
  modalButtonTitles,
  allLocationsAdded,
} from 'src/_cmp_static';
import { ModalType } from 'src/@types/formPageConfiguration';

export default function AddCategoryListModal({
  isOpen,
  data,
  closeModal,
  handleConfirm,
  omitIds = [],
  sx,
}: AddCategoryListModalProps) {
  // filter state variables

  const [filters, setFilters] = useState<Filter[] | null>(null);
  const [messageDisplayed, setMessageDisplayed] = useState(false);

  // form and error state variables
  const formInitial = {
    selected: [],
    selectedClassification: null,
  };
  const [form, setForm] = useState<ModalForm>({
    ...formInitial,
  });
  const [errors, setErrors] = useState<FormError>({});

  const clientLabel = useSelector((state: TRootState) => state.clientLabel.clientLabel);

  const lowestLevel = useMemo(() => getLowestLevel(data, ModalType.LOCATION), [data]);

  // define schema
  const schema = z.object({
    selected: z
      .array(z.string())
      .nullish()
      .refine((value) => value !== null && value !== undefined && value.length > 0, {
        message: locationNotificationAlertMessage,
      }),
  });

  const handleSave = () => {
    try {
      schema.parse(form);
      // Proceed with form submission or other actions
      setErrors({}); // Clear all errors
      handleConfirm?.(form);
    } catch (e) {
      if (e instanceof ZodError) {
        // Handle validation errors
        const fieldErrors: { [key: string]: string } = {};
        e.errors.forEach((error) => {
          if (error.path && error.path.length > 0) {
            fieldErrors[error.path[0]] = error.message;
          }
        });
        setErrors(fieldErrors);
      }
    }
  };

  // define the level ids
  const LEVEL_1_KEY = 'level_1';
  const LEVEL_2_KEY = 'level_2';
  const LEVEL_3_KEY = 'level_3';

  // define the mapping logic and flatten the data array
  const mappingRule = {
    level2: LEVEL_2_KEY,
    level3: LEVEL_3_KEY,
  };
  // these are the items visible in the result set
  const selectOptions = useMemo(
    () =>
      deduplicateFlattenedData(getLeafNodes(data, mappingRule, LEVEL_1_KEY)).filter(
        (opt) => !omitIds.includes(opt.id)
      ),
    [data, omitIds]
  );

  // these are the items from the dropdowns
  const flattenedDataArray = useMemo(
    () => deduplicateFlattenedData(flattenNestedData(data, mappingRule, LEVEL_1_KEY)),
    [data]
  );

  // apply filters to the options
  const filteredOptions = applyFilters(filters, selectOptions);

  // cascade filter on dropdown options
  // all levels below need to be filtered, all levels above should be reset on conflict
  // if a level_1 filter is set -> filter level_2 and below

  // cascade filter on dropdown options
  // all levels below need to be filtered, all levels above should be reset on conflict
  // if a level_1 filter is set -> filter level_2 and below

  const levelTwoOptions = getOptionsFromNestedLevel(
    applyFilters(filters?.filter((f) => f.filterOption === LEVEL_1_KEY) ?? [], flattenedDataArray),
    1
  );

  let filterOptions: FilterOption[] = [];
  // apply filters to the select options (ie. result set)
  if (lowestLevel === LEVEL_3_KEY) {
    filterOptions = [
      {
        options: getOptionsFromNestedLevel(flattenedDataArray, 0),
        type: FilterOptionTypes.SINGLE_SELECT,
        title: clientLabel.location1,
        label: LEVEL_1_KEY,
      },
      {
        options: levelTwoOptions,
        type: FilterOptionTypes.SINGLE_SELECT,
        title: clientLabel.location2,
        label: LEVEL_2_KEY,
      },
    ];
  } else if (lowestLevel === LEVEL_2_KEY) {
    filterOptions = [
      {
        options: getOptionsFromNestedLevel(flattenedDataArray, 0),
        type: FilterOptionTypes.SINGLE_SELECT,
        title: clientLabel.location1,
        label: LEVEL_1_KEY,
      },
    ];
  }

  const combinedOptions = filterOptions.flatMap((opt) => opt?.options);
  const newFilteredSelections = filteredOptions.filter(
    (opt) => !combinedOptions.map((co) => co.id).includes(opt.id)
  );

  useEffect(() => {
    removeConflictingFilters({ filters, setFilters, filterOptions });
  }, [filters, setFilters]);

  const titleProps = {
    title: locationModalTitle,
    tooltip: {
      tooltipTitle: locationTooltipTitle,
      tooltipText: locationTooltipText,
    } as ITooltip,
    sx: { ...sx, width: '869px' },
  };

  // // resetForm function
  const resetForm = () => {
    setFilters(null); // Reset filters to null or initial state
    setForm({ ...formInitial }); // Reset form to initial state
    setErrors({}); // Clear any errors
  };

  const filtersProps = {
    title: locationFilterTitle,
    filters,
    setFilters,
    filterOptions,
    resetForm,
    sx: { ...sx, width: '869px' },
  };

  let selectionTitle = clientLabel.location3;
  if (lowestLevel === LEVEL_2_KEY) {
    selectionTitle = clientLabel.location2;
  } else if (lowestLevel === LEVEL_1_KEY) {
    selectionTitle = clientLabel.location1;
  }

  const selectionProps = {
    title: locationSelectionTitle(selectionTitle),
    options: newFilteredSelections,
    selected: form.selected,
    keyName: 'selected',
    errors,
    setForm,
    filters,
    setErrors,
    resetForm,
    sx: { ...sx, width: '869px' },
    matchMessage: allLocationsAdded,
  };

  return (
    <Modal
      open={isOpen}
      onClose={(e, reason) => {
        // @ts-ignore
        if (reason && reason === 'backdropClick') {
          return;
        }
        if (closeModal) {
          closeModal();
        }
      }}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <ModalInner sx={{ ...sx, width: '949px' }}>
        <AddCategoryListModalTitle {...titleProps} closeModal={closeModal} />

        {lowestLevel !== LEVEL_1_KEY && (
          <AddCategoryListModalFilters {...filtersProps} level3item={selectOptions} />
        )}
        <AddCategoryListModalSelection {...selectionProps} />

        <Stack direction="row" spacing={2} justifyContent={'end'} width={'869px'}>
          {messageDisplayed && <p>{'Select one or multiple locations. '}</p>}
          <OutlinedButton size="small" onClick={closeModal}>
            {modalButtonTitles.cancel}
          </OutlinedButton>
          <FilledButton
            size="small"
            onClick={
              form.selected.length > 0
                ? handleSave
                : () => {
                    setMessageDisplayed(true);
                    setTimeout(() => setMessageDisplayed(false), 2000);
                  }
            }
          >
            {`${modalButtonTitles.confirm} ${form.selected.length}`}
          </FilledButton>
        </Stack>
      </ModalInner>
    </Modal>
  );
}
