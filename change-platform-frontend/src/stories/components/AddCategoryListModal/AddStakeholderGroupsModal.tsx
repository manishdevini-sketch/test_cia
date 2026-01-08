'use client';

// react
import { useEffect, useMemo, useState } from 'react';

// mui
import { Grid, Modal, Stack } from '@mui/material';

// zod
import { z, ZodError } from 'zod';

// types
import { IOption } from 'src/@types/option';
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
import AddCategoryListModalClassifySelection from 'src/stories/components/AddCategoryListModal/AddCategoryListModalClassifySelection';
import { FilledButton, OutlinedButton } from '@/stories/components/Button';
import {
  AddCategoryListModalProps,
  ModalInner,
} from '@/stories/components/AddCategoryListModal/shared';

// utils
import {
  applyFilters,
  cleanData,
  deduplicateFlattenedData,
  FlattenedData,
  flattenNestedData,
  getLeafNodes,
  getOptionsFromNestedLevel,
  NestedData,
  removeConflictingFilters,
} from 'src/stories/components/AddCategoryListModal/utils';

// static
import {
  CategoryListFilterType,
  stakeholderClassifySelectionAlertMessage,
  filterCategories,
  modalButtonTitles,
  stakeholderNotificationAlertMessage,
  stakeholderModalTitle,
  stakeholderTooltipText,
  stakeholderFilterTitle,
  stakeholderSelectionTitle,
  stakeholderClassifySelectionTitle,
  stakeholderClassifySelectionDescription,
  stakeholderTooltipTitle,
  allStakeholderAdded,
} from 'src/_cmp_static';

export const classificationOptions: IOption[] = [
  {
    id: '1',
    name: 'Positive',
    value: 'positive',
    icon: 'material-symbols:sentiment-satisfied-outline',
  },
  {
    id: '2',
    name: 'Neutral',
    value: 'neutral',
    icon: 'material-symbols:sentiment-neutral-outline',
  },
  {
    id: '3',
    name: 'Negative',
    value: 'negative',
    icon: 'material-symbols:mood-bad-outline',
  },
  {
    id: '4',
    name: 'TBD',
    value: 'tbd',
  },
];

interface AddStakeholderGroupsModalProps extends AddCategoryListModalProps {
  personaOptions: IOption[];
  showClassifySelection?: boolean;
}

export default function AddStakeholderGroupsModal({
  isOpen,
  data,
  personaOptions,
  showClassifySelection,
  closeModal,
  handleConfirm,
  omitIds = [],
  sx,
}: AddStakeholderGroupsModalProps) {
  // filter state variables
  const [filters, setFilters] = useState<Filter[] | null>(null);
  const defaultFilterCategory = CategoryListFilterType.ORGANIZATION;
  const [filterCategory, setFilterCategory] = useState<string | null>(defaultFilterCategory);

  const [messageDisplayed, setMessageDisplayed] = useState(false);

  const clientLabel = useSelector((state: TRootState) => state.clientLabel.clientLabel);

  // Clean the data by removing empty levels
  const cleanedData = cleanData(data);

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
        message: stakeholderNotificationAlertMessage,
      }),
    selectedClassification: z
      .string()
      .nullish()
      .refine((value) => !showClassifySelection || value !== null, {
        message: stakeholderClassifySelectionAlertMessage,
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
  const LEVEL_4_KEY = 'stakeholder_group';
  const PERSONA_KEY = 'persona';

  const PERSONA_BE_KEY = 'personas'; // this is the field name coming from the BE

  // define the mapping logic and flatten the data array
  const mappingRule = {
    level2: LEVEL_2_KEY,
    level3: LEVEL_3_KEY,
    level4: LEVEL_4_KEY,
    // personas: 'persona', // this should not be added since it would interfere with the logic below
  };
  // these are the items visible in the result set
  let selectOptions = useMemo(
    () =>
      deduplicateFlattenedData(
        getLeafNodes(cleanedData as NestedData[], mappingRule, LEVEL_1_KEY)
      ).filter((opt) => !omitIds.includes(opt.id)),
    [cleanedData, omitIds]
  );
  // these are the items from the dropdowns
  const flattenedDataArray = useMemo(
    () =>
      deduplicateFlattenedData(
        flattenNestedData(cleanedData as NestedData[], mappingRule, LEVEL_1_KEY)
      ),
    [cleanedData]
  );

  // cascade filter on dropdown options
  // all levels below need to be filtered, all levels above should be reset on conflict
  // if a level_1 filter is set -> filter level_2 and below
  const levelTwoOptions = getOptionsFromNestedLevel(
    applyFilters(filters?.filter((f) => f.filterOption === LEVEL_1_KEY) ?? [], flattenedDataArray),
    1
  );
  const levelThreeOptions = getOptionsFromNestedLevel(
    applyFilters(
      filters?.filter((f) => f.filterOption === LEVEL_1_KEY || f.filterOption === LEVEL_2_KEY) ??
        [],
      flattenedDataArray
    ),
    2
  );

  // weird workaround with persona due to data structure given by BE
  // this basically checks that all items in the optional personas field are appended as filters as well
  selectOptions = selectOptions.map((option: FlattenedData) => {
    if (
      option &&
      PERSONA_BE_KEY in option &&
      option[PERSONA_BE_KEY] !== undefined &&
      option[PERSONA_BE_KEY] !== null
    ) {
      return {
        ...option,
        filters: [
          ...(option.filters ?? []),
          ...option[PERSONA_BE_KEY].filter((persona) => persona.name !== undefined).map(
            (persona) => ({
              filterKey: PERSONA_KEY, // this is the field name we use for filtering
              filterValue: persona.name as string,
            })
          ),
        ],
      };
    }
    return option;
  });

  // apply filters to the select options (ie. result set)
  const filteredOptions = applyFilters(filters, selectOptions);

  // reset filters when filter category is changed
  useEffect(() => {
    setFilters(null);
  }, [filterCategory]);

  // filter category configurations
  const organizationFilterOptions: FilterOption[] = [
    {
      options: getOptionsFromNestedLevel(flattenedDataArray, 0),
      type: FilterOptionTypes.SINGLE_SELECT,
      title: clientLabel?.level01 ?? 'Organization',
      label: LEVEL_1_KEY,
    },
    {
      options: levelTwoOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: clientLabel?.level02 ?? 'Business Area',
      label: LEVEL_2_KEY,
    },
    {
      options: levelThreeOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: clientLabel?.level03 ?? 'Sub Business Area',
      label: LEVEL_3_KEY,
    },
  ];
  const personaFilterOptions: FilterOption[] = [
    {
      options: personaOptions,
      type: FilterOptionTypes.SINGLE_SELECT,
      title: 'Persona',
      label: PERSONA_KEY,
    },
  ];

  // // resetForm function
  const resetForm = () => {
    setFilters(null);
    setForm({ ...formInitial });
    setErrors({});
    setFilterCategory(defaultFilterCategory);
  };

  useEffect(() => {
    const filterOptions =
      filterCategory === CategoryListFilterType.ORGANIZATION
        ? organizationFilterOptions
        : personaFilterOptions;
    removeConflictingFilters({ filters, setFilters, filterOptions });
  }, [filters, setFilters]);

  const titleProps = {
    title: stakeholderModalTitle,
    tooltip: {
      tooltipTitle: stakeholderTooltipTitle,
      tooltipText: stakeholderTooltipText,
    } as ITooltip,
  };
  const filtersProps = {
    title: stakeholderFilterTitle,
    filters,
    setFilters,
    filterOptions:
      filterCategory === CategoryListFilterType.ORGANIZATION
        ? organizationFilterOptions
        : personaFilterOptions,
    filterCategory,
    setFilterCategory,
    filterCategories,
    resetForm,
  };
  const selectionProps = {
    title: stakeholderSelectionTitle(clientLabel?.level04),
    options: filteredOptions.filter((option) => {
      if (option.level4 === null || option.level2 === null || option.level3 === null) {
        return false;
      }
      if (!('level4' in option)) {
        return true;
      }
      return true;
    }),
    selected: form.selected,
    keyName: 'selected',
    errors,
    setForm,
    setErrors,
    filters,
    matchMessage: allStakeholderAdded,
  };
  const classifySelectionProps = {
    title: stakeholderClassifySelectionTitle(clientLabel?.level04),
    options: classificationOptions,
    selected: form.selectedClassification,
    keyName: 'selectedClassification',
    description: stakeholderClassifySelectionDescription(clientLabel?.level04),
    errors,
    setForm,
    setErrors,
  };

  return (
    <Modal
      open={isOpen}
      onClose={(e, reason) => {
        if (reason && reason === 'backdropClick') {
          return;
        }
        if (closeModal) {
          closeModal();
        }
      }}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
      sx={{ maxHeight: '90vh', top: '5%' }}
    >
      <ModalInner sx={sx}>
        <AddCategoryListModalTitle {...titleProps} closeModal={closeModal} />

        <AddCategoryListModalFilters {...filtersProps} />

        <Grid container spacing={1.25} sx={{ alignItems: 'stretch' }}>
          <Grid item xs={showClassifySelection ? 9 : 12} sx={{ display: 'flex' }}>
            <AddCategoryListModalSelection {...selectionProps} />
          </Grid>

          <Grid item xs={3} sx={{ display: 'flex' }}>
            {showClassifySelection ? (
              <AddCategoryListModalClassifySelection {...classifySelectionProps} />
            ) : null}
          </Grid>
        </Grid>

        <Stack direction="row" spacing={2} justifyContent={'end'}>
          {messageDisplayed && <p>{'Select one or multiple stakeholder groups. '}</p>}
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
