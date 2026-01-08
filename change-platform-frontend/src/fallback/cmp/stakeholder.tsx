// validators
import {
  Stakeholders,
  ProjectStakeholderPrioritization,
  ProgramStakeholderPrioritization,
  StakeholderDetails,
  StakeholderDeleteValidation,
  StakeholderDeleteReassign,
  Recommendations,
} from 'src/validator/stakeholder';

// constants
import { EstNoOfEmployees, InfluenceImpactLevel, Category } from 'src/constants/stakeholder';

export const fallbackStakeholderTable: Stakeholders = [
  {
    id: '',
    stakeholder: '',
    noOfEmployees: EstNoOfEmployees.TBD,
    influence: InfluenceImpactLevel.TBD,
    impact: InfluenceImpactLevel.TBD,
    ciPeople: Category.NoImpact,
    ciProcess: Category.NoImpact,
    ciTechnology: Category.NoImpact,
    orgLevel1: [],
    orgLevel2: [],
    orgLevel3: [],
    personas: [],
    description: '',
    motValueDrivers: '',
    barriers: '',
    location1: [],
    location2: [],
    location3: [],
    link: null,
    zoneMap: null,
    noOfLinkedCI: 0,
    noOfLinkedComms: 0,
    workstreams: [],
    teamPerformance: '',
    projectName: null,
    projectId: null,
  },
];

export const fallbackProjectStakeholderPrioritization: ProjectStakeholderPrioritization = {
  dataByLevel04: [],
  dataByPersona: [],
  dataByLevel01: null,
  dataByLevel02: null,
  dataByLevel03: null,
};

export const fallbackProgramStakeholderPrioritization: ProgramStakeholderPrioritization = {
  dataByLevel04: null,
  dataByPersona: null,
  dataByLevel01: [],
  dataByLevel02: [],
  dataByLevel03: [],
};

export const fallbackStakeholderDetails: StakeholderDetails = {
  level04: {
    name: '',
    id: '',
  },
  noOfEmployees: EstNoOfEmployees.TBD,
  influence: InfluenceImpactLevel.TBD,
  involvement: InfluenceImpactLevel.TBD,
  ciPeople: null,
  ciProcess: null,
  ciTechnology: null,
  description: '',
  motValueDrivers: '',
  barriers: '',
  level01: [],
  level02: [],
  level03: [],
  personas: [],
  location1: [],
  location2: [],
  location3: [],
  link: null,
  issLink: null,
  zoneMap: null,
  noOfLinkedCI: null,
  noOfLinkedComms: null,
  teamPerformance: '',
  workstreams: [],
};

export const fallbackRecommendations: Recommendations = {
  dataByLevel01: [],
  dataByLevel02: [],
  dataByLevel03: [],
  dataByLevel04: [],
};

export const fallbackStakeholderDeleteValidation: StakeholderDeleteValidation = {
  hasUniqueAssociation: null,
  impactedChangeImpacts: [],
  impactedCommunications: [],
};

export const fallbackStakeholderDeleteReassign: StakeholderDeleteReassign = {
  id: null,
  name: null,
};
