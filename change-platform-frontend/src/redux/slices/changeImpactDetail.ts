// redux
import { createSlice } from '@reduxjs/toolkit';

// constant
import {
  ChangeImpactStatus,
  DegreeImpactPeople,
  DegreeImpactProcess,
  DegreeImpactTech,
  RiskLikelihood,
} from 'src/constants/changeImpact';
import { RiskLevel } from 'src/constants/projects';

// validator
import { CIDetail } from 'src/validator/change-impacts';

export const impactDetailInitialState: CIDetail = {
  changeimpactId: '',
  id: '',
  startDate: '',
  endDate: null,
  creator: '',
  title: '',
  owner: '',
  level04: null,
  changeImpactState: null,
  // level04: [{ id: '', perceptionOfChange: '', personaIds: null }],
  currentState: '',
  futureState: '',
  degreeOfImpactPeople: DegreeImpactPeople[''],
  degreeOfImpactTechnology: DegreeImpactTech[''],
  riskLevel: RiskLevel[''],
  workstreamIds: null,
  projectDependencyIds: null,
  location1Ids: null,
  location2Ids: null,
  location3Ids: null,
  summary: '',
  degreeOfImpactProcess: DegreeImpactProcess[''],
  riskLikelihood: RiskLikelihood[''],
  businessProcessLevel1Ids: null,
  businessProcessLevel2Ids: null,
  businessProcessLevel3Ids: null,
  assignedInterventions: null,
  notes: {
    notes: '',
  },
  people: {
    employeeExperience: null,
    leadership: null,
    cultureAndBehavior: null,
    learningOrSkilling: null,
    IDE: null,
  },
  process: {
    governance: null,
    opModel: null,
    orgDesign: null,
    processAndProcedures: null,
    sustainability: null,
    rolesAndResponsibilities: null,
    waysOfWorking: null,
  },
  technology: {
    dataAndAnalytics: null,
    insightsAndReporting: null,
    security: null,
    systemsAndPlatforms: null,
    toolsAndTemplates: null,
  },
  changeImpactStatus: ChangeImpactStatus.Draft,
  interventions: [],
  AIGeneratedFields: [],
};

const CLEAN_COLUMN_NAMES_MAPPING = {
  id: 'ID',
  startDate: 'Start date',
  endDate: 'End date',
  title: 'Title',
  owner: 'Owners',
  creator: 'Creator',
  level04: 'Stakeholder groups',
  changeImpactState: 'Change impact state',
  riskScore: 'Risk score',
  numCommsPlanned: 'No. of comms planned',
  currentState: 'Current state',
  futureState: 'Future state',
  degreeOfImpactPeople: 'Degree of Impact - People, Process, Technology: People',
  degreeOfImpactTechnology: 'Degree of Impact - People, Process, Technology: Technology',
  riskLevel: 'Risk level',
  workstreamIds: 'Workstreams',
  projectDependencyIds: 'Project dependencies',
  location3Ids: 'Location',
  summary: 'Summary',
  degreeOfImpactProcess: 'Degree of Impact - People, Process, Technology: Process',
  riskLikelihood: 'Risk likelihood',
  businessProcessLevel1Ids: 'BPH level 1',
  businessProcessLevel2Ids: 'BPH level 2',
  businessProcessLevel3Ids: 'Business process',
  assignedInterventions: 'Assigned Interventions',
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
  notes: 'Notes',
  changeImpactStatus: 'Change impact status',
};

const initialState = {
  activeChangeImpactDetails: impactDetailInitialState,
  activeImpactOverview: impactDetailInitialState,
  allCleanAttributeNamesMapping: {
    ...CLEAN_COLUMN_NAMES_MAPPING,
  },
  stakeholderStatus: 'Default',
  communicationStatus: 'Default',
  selectedProjectId: '',
};

const slice = createSlice({
  name: 'changeImpactDetail',
  initialState,
  reducers: {
    setImpactDetails(state, action) {
      state.activeImpactOverview = action.payload;
    },
    setImpactDataDetails(state, action) {
      state.activeChangeImpactDetails = action.payload;
    },
    // bulkupload reducers
    setStakeholderStatus(state, action) {
      state.stakeholderStatus = action.payload;
    },
    setCommunicationStatus(state, action) {
      state.communicationStatus = action.payload;
    },
    setSelectedProject(state, action) {
      state.selectedProjectId = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setImpactDetails, setImpactDataDetails, setStakeholderStatus, setSelectedProject } =
  slice.actions;
