'use client';

// react
import { useEffect, useMemo, useState } from 'react';

// mui
import { Modal, Stack } from '@mui/material';

// zod
import { z, ZodError } from 'zod';

// types
import { FormError, ModalForm } from '@/stories/components/AddCategoryListModal/types';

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
  getOptionsFromNestedLevel,
  removeConflictingFilters,
} from 'src/stories/components/AddCategoryListModal/utils';

// static
import {
  modalButtonTitles,
  subBusinessAreaNotificationAlertMessage,
  subBusinessAreaModalTitle,
  tooltipTitle,
  subBusinessAreaTooltipText,
  subBusinessAreaFilterTitle,
  subBusinessAreaSelectionTitle,
} from 'src/_cmp_static';

export default function AddSubBusinessAreaModal({
  isOpen,
  data,
  closeModal,
  handleConfirm,
  omitIds = [],
  sx,
}: AddCategoryListModalProps) {
  // filter state variables
  const [filters, setFilters] = useState<Filter[] | null>(null);

  // form and error state variables
  const formInitial = {
    selected: [],
    selectedClassification: null,
  };
  const [form, setForm] = useState<ModalForm>({
    ...formInitial,
  });
  const [errors, setErrors] = useState<FormError>({});

  // define schema
  const schema = z.object({
    selected: z
      .array(z.string())
      .nullish()
      .refine((value) => value !== null && value !== undefined && value.length > 0, {
        message: subBusinessAreaNotificationAlertMessage,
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
  const LEVEL_1_KEY = 'organization';
  const LEVEL_2_KEY = 'business_area';
  const LEVEL_3_KEY = 'sub_business_area';
  // define the mapping logic and flatten the data array
  const mappingRule = {
    lvl2: LEVEL_2_KEY,
    lvl3: LEVEL_3_KEY,
    // no need to map out lvl4 for this variation
    // lvl4: 'stakeholder_group',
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

  // apply filters to the select options (ie. result set)
  const filteredOptions = applyFilters(filters, selectOptions);

  // cascade filter on dropdown options
  // all levels below need to be filtered, all levels above should be reset on conflict
  // if a level_1 filter is set -> filter level_2 and below
  const levelTwoOptions = getOptionsFromNestedLevel(
    applyFilters(filters?.filter((f) => f.filterOption === LEVEL_1_KEY) ?? [], flattenedDataArray),
    1
  );

  // filter category configurations
  const filterOptions: FilterOption[] = [
    {
      options: getOptionsFromNestedLevel(flattenedDataArray, 0),
      type: FilterOptionTypes.SINGLE_SELECT,
      title: 'Organization',
      label: LEVEL_1_KEY,
    },
    {
      options: levelTwoOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: 'Business area',
      label: LEVEL_2_KEY,
    },
  ];

  useEffect(() => {
    removeConflictingFilters({ filters, setFilters, filterOptions });
  }, [filters, setFilters]);

  const titleProps = {
    title: subBusinessAreaModalTitle,
    tooltip: {
      tooltipTitle,
      tooltipText: subBusinessAreaTooltipText,
    } as ITooltip,
  };
  const filtersProps = {
    title: subBusinessAreaFilterTitle,
    filters,
    setFilters,
    filterOptions,
  };
  const selectionProps = {
    title: subBusinessAreaSelectionTitle,
    options: filteredOptions,
    selected: form.selected,
    keyName: 'selected',
    errors,
    setForm,
    setErrors,
  };

  return (
    <Modal
      open={isOpen}
      onClose={closeModal}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <ModalInner sx={sx}>
        <AddCategoryListModalTitle {...titleProps} closeModal={closeModal} />

        <AddCategoryListModalFilters {...filtersProps} />

        <AddCategoryListModalSelection {...selectionProps} />

        <Stack direction="row" spacing={2} justifyContent={'end'}>
          <OutlinedButton size="small" onClick={closeModal}>
            {modalButtonTitles.cancel}
          </OutlinedButton>
          <FilledButton size="small" onClick={handleSave}>
            {`${modalButtonTitles.confirm} ${form.selected.length}`}
          </FilledButton>
        </Stack>
      </ModalInner>
    </Modal>
  );
}
