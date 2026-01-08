import { ReactNode } from 'react';

// types
import { IOption } from 'src/@types/option';
import { Locations, ReferenceData } from 'src/validator/referenceData';
import { DisplayModeEnum, EditModeEnum, ModalType } from 'src/@types/formPageConfiguration';

// utils
import dateFormats from 'src/theme/dates';
import { destructureLocationsByLevel } from 'src/utils/destructureLocations';
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';
import {
  getLowestColumnName,
  getLowestLevel,
  NestedData,
} from 'src/stories/components/AddCategoryListModal/utils';
import applySort from 'src/utils/applySort';

// static data
import {
  frequencySelectOptions,
  internalExternalSelectOptions,
  legalPOCSelectOptions,
  placeholders,
  prioritySelectOptions,
  LevelKey,
} from 'src/_cmp_static/_cmp_communications_detail';

// Get the Location selections by lowest level
const getLocationsSelections = (location: Locations) => {
  if (!location) return [];

  const lowestLevel = getLowestLevel(location, ModalType.LOCATION);

  let level = 3;
  if (lowestLevel === LevelKey.LEVEL_1_KEY) {
    level = 1;
  } else if (lowestLevel === LevelKey.LEVEL_2_KEY) {
    level = 2;
  }
  return destructureLocationsByLevel(location, level);
};

export type AttributesConfigurationProps = {
  icon?: ReactNode;
  iconDisabled?: ReactNode;
  title?: string;
  column: string;
  displayMode: DisplayModeEnum;
  editMode: EditModeEnum;
  selectOptions?: string[];
  selectableOptions?: IOption[];
  isRequired?: boolean;
  isEditable?: boolean;
  isAlwaysEditable?: boolean;
  isDisabled?: boolean;
  isDeselectable?: boolean;
  minDateRestriction?: string;
  maxDateRestriction?: string;
  suffix?: string;
  placeholder?: string;
  characterLimit?: number;
  modalData?: NestedData[];
  modalType?: ModalType;
  personas?: IOption[];
};

function getChangeImpacts(
  changeImpacts: { status: string; id: string; name: string }[] | null | undefined
): IOption[] {
  const cis = (
    changeImpacts
      ? applySort(
          changeImpacts?.map((elem, index) => ({
            id: `${index + 1}`,
            name: elem?.status === 'Descoped' ? `(Descoped)${elem?.name ?? ''}` : elem?.name ?? '',
            value: elem?.id,
            status: elem?.status,
          })),
          'name',
          'asc'
        )
      : []
  ) as IOption[];

  return cis;
}

export const attributesConfiguration = (
  referenceData: ReferenceData | undefined
): AttributesConfigurationProps[] => [
  {
    column: 'owner',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isDisabled: false,
    isRequired: false,
    isEditable: true,
    placeholder: placeholders.owner.text,
    characterLimit: 4800,
  },
  {
    column: 'date',
    displayMode: DisplayModeEnum.DATE,
    editMode: EditModeEnum.DATE,
    maxDateRestriction: 'endDate',
    isDeselectable: false,
    isAlwaysEditable: true,
    isDisabled: false,
    isRequired: true,
    placeholder: dateFormats.default.toUpperCase(),
  },
  {
    column: 'endDate',
    displayMode: DisplayModeEnum.DATE,
    editMode: EditModeEnum.DATE,
    isRequired: false,
    minDateRestriction: 'date',
    isDeselectable: false,
    isAlwaysEditable: true,
    isDisabled: false,
    placeholder: dateFormats.default.toUpperCase(),
  },
  {
    column: 'stakeholderGroups',
    title: 'Stakeholder groups',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.MODAL,
    modalType: ModalType.STAKEHOLDER_GROUP,
    modalData: referenceData?.orgLevels ?? [],
    personas:
      referenceData?.personas
        ?.map((persona) => ({
          ...persona,
          value: persona.name,
        }))
        .filter(
          (persona, index, self) => index === self.findIndex((p) => p.name === persona.name)
        ) ?? [],
    isDisabled: false,
    isRequired: true,
    isEditable: true,
  },
  {
    column: 'changeImpacts',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.MULTISELECT,
    selectableOptions: getChangeImpacts(referenceData?.changeImpacts),
    isDisabled: false,
    isRequired: false,
    isEditable: true,
  },
  {
    column: 'priority',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    selectOptions: prioritySelectOptions,
    isDisabled: false,
    isRequired: true,
    isEditable: true,
  },
  {
    column: 'approver',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isDisabled: false,
    isRequired: false,
    isEditable: true,
    characterLimit: 4800,
  },
  {
    column: 'senderOrganizer',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isDisabled: false,
    isRequired: true,
    isEditable: true,
    characterLimit: 240,
  },
  {
    column: getLowestColumnName(referenceData?.locations as NestedData[], ModalType.LOCATION),
    title: 'Location',
    displayMode: DisplayModeEnum.ID_PILL,
    editMode: EditModeEnum.MODAL,
    modalData: referenceData?.locations ?? [],
    modalType: ModalType.LOCATION,
    selectableOptions: getLocationsSelections(referenceData?.locations ?? []),
    isDisabled: false,
    isRequired: true,
    isEditable: true,
  },
  {
    column: 'workstreams',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.MULTISELECT,
    selectableOptions: (referenceData?.workstreams
      ? applySort(
          referenceData?.workstreams?.map((elem, index) => ({
            id: `${index + 1}`,
            name: elem?.name ?? '',
            value: elem?.id,
          })),
          'name',
          'asc'
        )
      : []) as IOption[],
    isDisabled: false,
    isRequired: false,
    isEditable: true,
  },
  {
    column: 'internalExternal',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    selectableOptions: (referenceData?.changeImpacts
      ? internalExternalSelectOptions.map((elem, index) => ({
          id: `${index + 1}`,
          name: elem?.name ?? '',
          value: elem?.value,
        }))
      : []) as IOption[],
    isDisabled: false,
    isRequired: false,
    isEditable: true,
  },
  {
    column: 'legalPOC',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    selectOptions: legalPOCSelectOptions,
    isDisabled: false,
    isRequired: false,
    isEditable: true,
  },
  {
    column: 'languages',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.MULTISELECT,
    selectableOptions: (referenceData?.languages
      ? applySort(
          referenceData?.languages.map((elem, index) => ({
            id: `${index + 1}`,
            name: elem?.name ?? '',
            value: elem?.id,
          })),
          'name',
          'asc'
        )
      : []) as IOption[],
    isDisabled: false,
    isRequired: false,
    isEditable: true,
  },
  {
    column: 'contentSources',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isDisabled: false,
    isRequired: false,
    isEditable: true,
    placeholder: placeholders.contentSources.text,
    characterLimit: 2000,
  },
  {
    column: 'engagement',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isDisabled: false,
    isRequired: false,
    isEditable: true,
    suffix: placeholders.engagement.suffix,
    placeholder: placeholders.engagement.text,
    characterLimit: 3,
  },
];
