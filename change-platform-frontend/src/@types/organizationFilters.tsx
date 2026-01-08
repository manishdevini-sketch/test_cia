import { useSelector } from 'react-redux';
import { LevelType } from 'src/@types/global';
import { TRootState } from 'src/redux/rootReducer';
import { setStakeholderGroupAtRisk } from 'src/redux/slices/communication';

export enum GraphName {
  CISummary = 'ci-summary',
  CIPerception = 'ci-perception',
  StakeholderPrioritization = 'stakeholder-prioritization',
  CEPlanned = 'ce-planned',
}

export enum PageType {
  ChangeImpact = 'changeimpact',
  Communications = 'communication',
  Stakeholder = 'stakeholder',
  CommunicationDetails = 'communicationdetails',
}

export type OptionType = 'locations' | 'workstreams' | 'bph';

export type FilterTabType = 'stakeholders' | 'workstreams' | 'location' | 'bph';

export interface DataPayloadProps {
  id: string;
  level: string;
  workstreams: string[];
  stakeholders: string[];
  location1: string[];
  location2: string[];
  location3: string[];
  bph1: string[];
  bph2: string[];
  bph3: string[];
  content?: string;
  channel?: string;
  year?: number;
  quarters?: string;
  level01Ids?: string[];
  level02Ids?: string[];
  level03Ids?: string[];
}

export const setupDataPayload = (id: string, level: LevelType): DataPayloadProps => {
  const selectedStakeholder = useSelector(
    (state: TRootState) => state.communication.stakeholderGroupAtRisk
  );

  const levl3 = level == LevelType.PROGRAM ? selectedStakeholder : [];
  const levl4 = level == LevelType.PROJECT ? selectedStakeholder : [];
  const payload = {
    id,
    level,
    workstreams: [],
    stakeholders: levl4,
    location1: [],
    location2: [],
    location3: [],
    bph1: [],
    bph2: [],
    bph3: [],
    level01Ids: [],
    level02Ids: [],
    level03Ids: levl3,
  };
  setStakeholderGroupAtRisk([]);

  return payload;
};
