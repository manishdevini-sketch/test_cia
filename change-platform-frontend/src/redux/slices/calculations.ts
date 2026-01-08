import { createSlice } from '@reduxjs/toolkit';
import { NavigationCategory } from 'src/@types/navigation';

export const initialState = {
  // 4 Sliders on /gallup-strategy
  scopeSlider: 10,
  originSlider: 10,
  rolloutSlider: 10,
  supportSlider: 10,
  // 4 Progress bars on /gallup
  skillsAiProgressBar: 70,
  insightScanProgressBar: 60,
  tgps: 20,
  leadershipReadiness: 33,
  // 4 Summary paragraphs on /gallup
  skillsAiSummaryParagraph: 'You have covered 70% of your skill gap to ensure a successful change.',
  insightScanSummaryParagraph: 'Normal on Psychological Safety Average on Motivational Drivers.',
  tgpsSummaryParagraph: 'High on Fear & Frustration. Average on Team Leadership & Accountability.',
  leadershipReadinessSummaryParagraph: 'Low Effectiveness. Additional training needed.',
  activeStrengths: [
    'Includer',
    'Deliberative',
    'Activator',
    'Developer',
    'Input',
    'Individualization',
    'Positivity',
  ],
  // team development effectiveness profile /gallup-development
  accountability: 20,
  accountabilityParagraph:
    "A low range on the accountability dimension indicates that team members don't feel responsible for producing high-quality work and do not think the team will be impacted if they perform poorly. Teams with this score may experience:",
  accountabilityList: [
    'Stress or tension between team members.',
    'Strain or burnout.',
    'Missing of deadlines or submitting poor quality work.',
  ],
  autonomy: 35,
  autonomyParagraph:
    'A medium score on the autonomy dimension indicates that team members believe that they have some freedom to choose their own methods for completing their work. Teams with this score may have:',
  autonomyList: [
    'Team members who feel that they would like more freedom than they have.',
    'Team members with only a moderate sense of ownership over their work.',
  ],
  activeNavigationCategory: NavigationCategory.Overview,
  activeProgram: undefined,
  programs: [],
  activeProject: undefined,
  projects: [],
  capabilityViewValues: {
    fearAndFrustration: 75,
    visionAndDirection: 66,
    businessLeadership: 47,
    teamLeadership: 40,
    passionAndDrive: 30,
    teamwork: 23,
    skillsAndStaffing: 12,
    systemsAndProcesses: 4,
    communication: 0,
    accountability: 0,
  },
  navigationCategory: {
    category: '',
    period: '',
  },
};

export const optimizedState = {
  // 4 Sliders on /gallup-strategy
  scopeSlider: 80,
  originSlider: 81,
  rolloutSlider: 66,
  supportSlider: 78,
  // 4 Progress bars on /gallup
  skillsAiProgressBar: 80,
  insightScanProgressBar: 81,
  tgps: 80,
  leadershipReadiness: 90,
  // 4 Summary paragraphs on /gallup
  skillsAiSummaryParagraph: 'You have covered 80% of your skill gap to ensure a successful change.',
  insightScanSummaryParagraph: 'Good on Psychological Safety Average on Motivational Drivers.',
  tgpsSummaryParagraph: 'Low on Fear & Frustration. Average on Team Leadership & Accountability.',
  leadershipReadinessSummaryParagraph: 'High Effectiveness. Additional training needed.',
  activeStrengths: ['Maximizer', 'Woo', 'Relator', 'Includer', 'Ideation', 'Achiever', 'Focus'],
  // team development effectiveness profile /gallup-development
  accountability: 76,
  accountabilityParagraph:
    'A high range on the accountability dimension indicates that team members are happy and identify with the work product. They feel responsible for producing high-quality work and know they can rely on the team. Teams with this score may experience:',
  accountabilityList: [
    'High level of trust between team members.',
    'Relaxed and productive team members.',
    'Rapid delivery of high quality work.',
  ],
  autonomy: 90,
  autonomyParagraph:
    'A high score on the autonomy dimension indicates that team members believe that they have a lot of freedom to choose their own methods for completing their work. Teams with this score may have:',
  autonomyList: [
    'Team members who feel that they have enough freedom.',
    'Team members with a high sense of ownership over their work.',
  ],
  activeProgram: undefined,
  programs: [],
};

const cmpSlice = createSlice({
  name: 'calculations',
  initialState,
  reducers: {
    storeCalculationValue(state, action) {
      state[action.payload.variableName] = action.payload.value;
    },
    getOptimizedState(state) {
      const stateKeys = Object.keys(optimizedState);
      stateKeys.forEach((key) => {
        state[key] = optimizedState[key];
      });
    },
    updateCapabilityValues(state, action) {
      state.capabilityViewValues[action.payload.sliderName] = action.payload.newValue;
    },

    updateActiveNavigationCategory(state, action) {
      state.activeNavigationCategory = action.payload.value;
    },
    updateInsightsCards(state, action) {
      state.navigationCategory = { ...action.payload };
    },
  },
});

export const {
  getOptimizedState,
  storeCalculationValue,
  updateCapabilityValues,
  updateActiveNavigationCategory,
  updateInsightsCards,
} = cmpSlice.actions;

export default cmpSlice.reducer;
