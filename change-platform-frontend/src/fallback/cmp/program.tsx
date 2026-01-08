// validator
import {
  ProgramDetailData,
  ProgramInsight,
  ProgramOverviewArray,
  MegaMenuProgramArray,
} from 'src/validator/program';

export const fallbackProgramInsights: ProgramInsight = {
  mostImpactedShgData: {
    id: '',
    name: '',
  },
  highestCICurrMonth: {
    id: '',
    name: '',
  },
  level03NeedsAttention: {
    id: '',
    name: '',
  },
};

export const fallbackProgram: ProgramDetailData = {
  title: '',
  description: '',
  sponsor: '',
  leads: '',
  programType: '',
  clientId: '',
  phases: [
    {
      id: '',
      name: '',
      startDate: '',
      endDate: '',
      milestones: [{ id: '', name: '', eventDate: '' }],
    },
  ],
} as ProgramDetailData;

export const fallbackPrograms: ProgramOverviewArray = [];

export const fallbackProgramsProjects: MegaMenuProgramArray = [];
