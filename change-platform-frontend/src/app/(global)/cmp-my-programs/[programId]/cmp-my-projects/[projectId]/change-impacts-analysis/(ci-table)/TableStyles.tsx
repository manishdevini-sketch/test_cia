// @mui
import { Typography } from '@mui/material';

// components
import { CellStyleProps, shortenToDisplayLen } from 'src/stories/components/CustomTable';

// utils
import { formatToStaticDate } from 'src/utils/formatTime';

// @types
import { TDateISO } from 'src/@types/ISOstring';

// validator
import {
  ChangeImpactTableData,
  ChangeImpactTableLevelDetailStyle,
} from 'src/validator/change-impacts';

// constants
import { SubcategoriesEnum } from 'src/constants/changeImpact';

// utils
import { getSortedAssignedInterventions } from 'src/utils/customTableUtils';

const cellOneStyle = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};
const cellTwoStyle = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const cellNumCommsPlanned = (value: number | null) => {
  if (value === 0) {
    return {
      backgroundColor: 'transparent',
    };
  }
  return {};
};

export const cellStylesChangeImpact = (): CellStyleProps<ChangeImpactTableData> => ({
  id: {
    cellStyle: cellOneStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'id'),
  },
  title: {
    cellStyle: cellTwoStyle,
    cellText: {
      maxWidth: '467px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      display: 'inline-block',
      whiteSpace: 'nowrap',
    },
    format: (text: string | undefined) => shortenToDisplayLen(text, 'title'),
  },
  owner: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => {
      const shortenedText = shortenToDisplayLen(text, 'owner');
      return typeof shortenedText === 'string'
        ? shortenedText.replace(/[|;]/g, ', ')
        : shortenedText;
    },
  },
  degreeOfImpactPeople: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'degreeOfImpactPeople'),
  },
  degreeOfImpactProcess: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'degreeOfImpactProcess'),
  },
  riskLevel: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'riskLevel'),
  },
  riskLikelihood: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'riskLikelihood'),
  },
  degreeOfImpactTechnology: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'degreeOfImpactTechnology'),
  },
  startDate: {
    cellStyle: cellTwoStyle,
    format: (text: TDateISO | string | undefined) =>
      text !== undefined ? formatToStaticDate(text || '') : '',
  },
  endDate: {
    cellStyle: cellTwoStyle,
    format: (text: TDateISO | string | null) =>
      text !== undefined ? formatToStaticDate(text || '') : '',
  },
  workstreams: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'workstreams'),
  },
  stakeholderGroups: {
    cellStyle: cellTwoStyle,
    format: (array: (string | null)[]) =>
      shortenToDisplayLen(
        (array.filter((item) => item !== null) as string[]).join('| '),
        'stakeholderGroups'
      ),
  },
  projectDependencies: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'projectDependencies'),
  },
  location1: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) => shortenToDisplayLen((array ?? []).join('| '), 'location1'),
  },
  location2: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) => shortenToDisplayLen((array ?? []).join('| '), 'location2'),
  },
  location3: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) => shortenToDisplayLen((array ?? []).join('| '), 'location3'),
  },
  numCommsPlanned: {
    cellStyle: { textAlign: 'center', ...cellOneStyle },
    format: (value: number | null) => (
      <Typography
        variant="body1"
        style={{
          ...cellNumCommsPlanned(value),
        }}
      >
        {value}
      </Typography>
    ),
  },
  businessProcessLevel1: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'businessProcessLevel1'),
  },
  businessProcessLevel2: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'businessProcessLevel2'),
  },
  businessProcessLevel3: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null) =>
      shortenToDisplayLen((array ?? []).join('| '), 'businessProcessLevel3'),
  },
  level01: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | ChangeImpactTableLevelDetailStyle[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'level01');
    },
  },
  level02: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | ChangeImpactTableLevelDetailStyle[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'level02');
    },
  },
  level03: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | ChangeImpactTableLevelDetailStyle[] | null) => {
      const arrayList = array?.map((item) => item.name);
      return shortenToDisplayLen((arrayList ?? []).join('| '), 'level03');
    },
  },
  assignedInterventions: {
    cellStyle: cellTwoStyle,
    format: (array: string[] | null | undefined) =>
      shortenToDisplayLen((array ?? []).join('| '), 'assignedInterventions'),
  },
  CultureBehavior: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'CultureBehavior'),
  },
  EmployeeExperience: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'EmployeeExperience'),
  },
  InclusioAndDiversity: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'InclusioAndDiversity'),
  },
  Leadership: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'Leadership'),
  },
  LearningSkilling: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'LearningSkilling'),
  },
  Governance: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'Governance'),
  },
  OperationalModel: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'OperationalModel'),
  },
  OrgDesign: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'OrgDesign'),
  },
  ProcessProcedures: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'ProcessProcedures'),
  },
  RolesResponsibilities: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'RolesResponsibilities'),
  },
  Sustainability: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'Sustainability'),
  },
  WaysOfWorking: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'WaysOfWorking'),
  },
  DataAnalytics: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'DataAnalytics'),
  },
  InsightsReporting: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'InsightsReporting'),
  },
  Security: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'Security'),
  },
  SystemPlatform: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'SystemPlatform'),
  },
  ToolsTemplate: {
    cellStyle: cellTwoStyle,
    format: (text: SubcategoriesEnum | null) => shortenToDisplayLen(text, 'ToolsTemplate'),
  },
});

export const initialCIColMinWidth = {
  // large
  businessProcessLevel1: 450,
  businessProcessLevel2: 450,
  businessProcessLevel3: 450,
  level01: 450,
  level02: 450,
  level03: 450,
  projectName: 220,
  owner: 220,
  location1: 450,
  location2: 450,
  location3: 450,

  // small
  numStakeholders: 150,
  riskLevel: 150,
  riskLikelihood: 150,
  startDate: 150,
  endDate: 150,
  changeimpactId: 150,

  // medium
  stakeholderGroups: 450,
  degreeOfImpactProcess: 190,
  title: 190,
  creator: 190,
  riskScore: 190,
  currentState: 190,
  futureState: 190,
  degreeOfImpactPeople: 190,
  degreeOfImpactTechnology: 190,
  workstreams: 190,
  projectDependencies: 190,
  summary: 190,
  notes: 190,
  PersonaName: 190,
  numCommsPlanned: 190,

  // xLarge
  CultureBehavior: 300,
  InclusioAndDiversity: 300,
  LearningSkilling: 300,
  DataAnalytics: 300,
  Security: 300,
  ToolsTemplate: 300,
  Governance: 300,
  OrgDesign: 300,
  RolesResponsibilities: 300,
  WaysOfWorking: 300,
  InsightsReporting: 300,
  SystemPlatform: 300,
  OperationalModel: 300,
  ProcessProcedures: 300,
  Sustainability: 300,
  Leadership: 300,
  EmployeeExperience: 300,
};
