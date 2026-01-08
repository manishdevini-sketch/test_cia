// react
import { ReactNode } from 'react';

// @types
import { IOption } from 'src/@types/option';
import { DisplayModeEnum, EditModeEnum, ModalType } from 'src/@types/formPageConfiguration';
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';

// icons
import {
  CalendarCheckedIcon,
  CalendarIconDetail,
  CheckboxChecked,
  CheckboxDisabled,
  PeopleIcon,
  PersonIcon,
} from 'src/icons/detailIcons';

// validator
import { BusinessProcessHierarchies, ReferenceData, Locations } from 'src/validator/referenceData';

// utils
import applySort from 'src/utils/applySort';
import { destructureLocationsByLevel } from 'src/utils/destructureLocations';
import { destructureBusinessProcessByLevel } from 'src/utils/destructureBusinessProcess';
import {
  getLowestLevel,
  NestedData,
  getLowestColumnName,
} from '@/stories/components/AddCategoryListModal/utils';

// constants
import {
  RiskLevel,
  RiskLikelihood,
  DegreeImpactPeople,
  DegreeImpactProcess,
  DegreeImpactTech,
  LevelKey,
  ChangeImpactStatus,
  ChangeImpactState,
  AssignedIntervention,
} from 'src/constants/changeImpact';

export interface SelectOptionInterface {
  id: string;
  title?: string;
  column: string;
  isRequired: boolean;
  selectOptions?: IOption[];
  statusSelect?: boolean;
}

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

// Get the BPH selections by lowest level
const getBPHSelections = (businessProcess: BusinessProcessHierarchies) => {
  if (!businessProcess) return [];

  const lowestLevel = getLowestLevel(businessProcess);

  let level = 3;
  if (lowestLevel === LevelKey.LEVEL_1_KEY) {
    level = 1;
  } else if (lowestLevel === LevelKey.LEVEL_2_KEY) {
    level = 2;
  }
  return destructureBusinessProcessByLevel(businessProcess, level);
};

// Get the BPH column name by lowest level
export const getBPHColumnName = (nestedData: NestedData[]) => {
  let columnName = 'businessProcessLevel3Ids';
  if (!nestedData) return columnName;

  const lowestLevel = getLowestLevel(nestedData);
  if (lowestLevel === LevelKey.LEVEL_1_KEY) {
    columnName = 'businessProcessLevel1Ids';
  } else if (lowestLevel === LevelKey.LEVEL_2_KEY) {
    columnName = 'businessProcessLevel2Ids';
  }
  return columnName;
};

export const CATEGORIES = {
  people: {
    employeeExperience: 'Employee experience',
    leadership: 'Leadership',
    cultureAndBehavior: 'Culture and behavior',
    learningOrSkilling: 'Learning and skilling',
    IDE: 'Inclusion and diversity',
  },
  process: {
    governance: 'Governance',
    opModel: 'Operating model',
    orgDesign: 'Organizational design',
    processAndProcedures: 'Process and procedures',
    sustainability: 'Sustainability',
    rolesAndResponsibilities: 'Roles and responsibilities',
    waysOfWorking: 'Ways of working',
  },
  technology: {
    dataAndAnalytics: 'Data and analytics',
    insightsAndReporting: 'Insights and reporting',
    security: 'Security',
    systemsAndPlatforms: 'Systems and platforms',
    toolsAndTemplates: 'Tools and templates',
  },
};

export const categoriesOptions = [
  DegreeImpactPeople.Select,
  DegreeImpactPeople.NoImpact,
  DegreeImpactPeople.VeryLow,
  DegreeImpactPeople.Low,
  DegreeImpactPeople.Medium,
  DegreeImpactPeople.High,
  DegreeImpactPeople.VeryHigh,
  DegreeImpactProcess.CalculateWithAi,
];

export const CATEGORIES_KEY_LIST = [
  'degreeOfImpactPeople',
  'degreeOfImpactProcess',
  'degreeOfImpactTechnology',
];

export const getCategoryNameByKey = (name) => {
  let category = '';
  switch (name) {
    case 'degreeOfImpactPeople':
      category = 'people';
      break;
    case 'degreeOfImpactProcess':
      category = 'process';
      break;
    case 'degreeOfImpactTechnology':
      category = 'technology';
      break;
  }
  return category;
};
const getSubCategories = (categoryType: string): AttributesConfigurationProps[] =>
  Object.keys(CATEGORIES[categoryType]).map((key) => ({
    categoryName: categoryType,
    column: key,
    title: CATEGORIES[categoryType][key],
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    isRequired: true,
    selectOptions: categoriesOptions,
  }));
export const getCategoriesKeyByName = (category: string) => {
  let categoryName = '';
  switch (category) {
    case 'people':
      categoryName = 'degreeOfImpactPeople';
      break;
    case 'process':
      categoryName = 'degreeOfImpactProcess';
      break;
    case 'technology':
      categoryName = 'degreeOfImpactTechnology';
      break;
  }
  return categoryName;
};

export type AttributesConfigurationProps = {
  icon?: ReactNode;
  iconDisabled?: ReactNode;
  title?: string;
  column: string;
  displayMode: DisplayModeEnum;
  editMode: EditModeEnum;
  selectOptions?: string[] | SelectOptionInterface[];
  selectableOptions?: IOption[];
  isRequired?: boolean;
  isEditable?: boolean;
  isAlwaysEditable?: boolean;
  isDisabled?: boolean;
  isDeselectable?: boolean;
  minDateRestriction?: string;
  maxDateRestriction?: string;
  backgroundColors?: string[];
  placeholder?: string;
  modalData?: NestedData[];
  modalType?: ModalType;
  personas?: IOption[];
  checkboxes?: IOption[];
  categoryName?: string;
  subCategories?: AttributesConfigurationProps[];
};

export const attributesConfiguration = (
  referenceData: ReferenceData | undefined,
  stakeholders: IStakeholderOptionData[] | undefined
): AttributesConfigurationProps[] => [
  {
    icon: <PeopleIcon />,
    column: 'creator',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isEditable: false,
    isDeselectable: false,
  },
  {
    icon: <PersonIcon />,
    column: 'owner',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isDeselectable: false,
    placeholder: 'Enter Owner Name',
    isRequired: true,
  },
  {
    icon: <CalendarCheckedIcon />,
    iconDisabled: <CalendarCheckedIcon />,
    column: 'startDate',
    displayMode: DisplayModeEnum.DATE,
    editMode: EditModeEnum.DATE,
    maxDateRestriction: 'endDate',
    isDeselectable: false,
    isAlwaysEditable: true,
  },
  {
    icon: <CalendarCheckedIcon />,
    iconDisabled: <CalendarIconDetail />,
    column: 'endDate',
    displayMode: DisplayModeEnum.DATE,
    editMode: EditModeEnum.DATE,
    isRequired: false,
    minDateRestriction: 'startDate',
    isDeselectable: false,
    isAlwaysEditable: true,
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'changeImpactStatus',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.SELECT,
    isRequired: true,
    selectOptions: [
      ChangeImpactStatus.Draft,
      ChangeImpactStatus.ReadyForReview,
      ChangeImpactStatus.PendingApproval,
      ChangeImpactStatus.Approved,
      ChangeImpactStatus.Descoped,
    ],
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    title: 'Change impact state',
    column: 'changeImpactState',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.SELECT,
    isRequired: false,
    placeholder: 'Select One',
    selectOptions: [ChangeImpactState.EndState, ChangeImpactState.InterimState],
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    title: 'Stakeholder groups and their perception of change',
    column: 'level04',
    displayMode: DisplayModeEnum.ROWPILL,
    editMode: EditModeEnum.MODAL,
    isRequired: true,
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
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'degreeOfImpactPeople',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    isRequired: true,
    subCategories: getSubCategories('people'),
    selectOptions: categoriesOptions,
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'degreeOfImpactProcess',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    isRequired: true,
    subCategories: getSubCategories('process'),
    selectOptions: categoriesOptions,
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'degreeOfImpactTechnology',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    isRequired: true,
    subCategories: getSubCategories('technology'),
    selectOptions: categoriesOptions,
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'riskLevel',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    selectOptions: [RiskLevel.TBD, RiskLevel.Low, RiskLevel.Medium, RiskLevel.High],
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'riskLikelihood',
    displayMode: DisplayModeEnum.PILL,
    editMode: EditModeEnum.SELECT,
    selectOptions: [
      RiskLikelihood.TBD,
      RiskLikelihood.Low,
      RiskLikelihood.Medium,
      RiskLikelihood.High,
    ],
  },
  {
    column: 'interventions',
    title: 'Assigned interventions',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.CHECKBOX,
    selectOptions: [
      AssignedIntervention.ADOPTION_MEASUREMENT,
      AssignedIntervention.CHANGE_NETWORK_ACTIVITIES,
      AssignedIntervention.COMMUNICATIONS_AND_ENGAGEMENT,
      AssignedIntervention.CULTURE_AND_BEHAVIOR,
      AssignedIntervention.EXTERNAL_STAKEHOLDERS,
      AssignedIntervention.INTERNAL_ALIGNMENT,
      AssignedIntervention.LABOR_RELATIONS,
      AssignedIntervention.LEARNING,
      AssignedIntervention.OPERATING_MODEL,
      AssignedIntervention.PROCESS,
      AssignedIntervention.TALENT_AND_SKILLING,
      AssignedIntervention.OTHER,
      AssignedIntervention.NONE,
    ],
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    // TODO this will only take into account the lowest level, but we might have earlier leaf nodes or fewer levels
    column: getLowestColumnName(referenceData?.locations as NestedData[], ModalType.LOCATION),
    title: 'Location',
    displayMode: DisplayModeEnum.ID_PILL,
    editMode: EditModeEnum.MODAL,
    isRequired: true,
    selectableOptions: getLocationsSelections(referenceData?.locations ?? []),
    modalData: referenceData?.locations ?? [],
    modalType: ModalType.LOCATION,
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'workstreamIds',
    displayMode: DisplayModeEnum.ID_PILL,
    editMode: EditModeEnum.MULTISELECT,
    isRequired: false,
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
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    title: 'Business Process',
    column: getBPHColumnName(referenceData?.businessProcessHierarchies ?? []),
    displayMode: DisplayModeEnum.ID_PILL,
    editMode: EditModeEnum.MODAL,
    isRequired: false,
    selectableOptions: getBPHSelections(referenceData?.businessProcessHierarchies ?? []),
    modalData: referenceData?.businessProcessHierarchies ?? [],
    modalType: ModalType.BUSINESS_PROCESS,
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    column: 'projectDependencyIds',
    displayMode: DisplayModeEnum.ID_PILL,
    editMode: EditModeEnum.MULTISELECT,
    isRequired: false,
    selectableOptions: (referenceData?.projectDependencies
      ? applySort(
          referenceData?.projectDependencies.map((elem, index) => ({
            id: `${index + 1}`,
            name: elem?.name ?? '',
            value: elem?.id,
          })),
          'name',
          'asc'
        )
      : []) as IOption[],
  },
  {
    icon: <CheckboxChecked />,
    iconDisabled: <CheckboxDisabled />,
    title: 'Notes',
    column: 'notes',
    displayMode: DisplayModeEnum.TEXT,
    editMode: EditModeEnum.TEXT,
    isDeselectable: false,
    isRequired: false,
  },
];
