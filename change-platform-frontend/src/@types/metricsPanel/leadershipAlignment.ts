export interface ILeadershipAlignmentData {
  insightScanZone?: IZoneInfo;
  motivationalDriversScore?: number;
  psychologicalSafetyScore?: number;
  responseRate?: number;
  teamsNeedAttention?: Array<ITeamInfo>;
}

export interface IZoneInfo {
  flow: number;
  comfort: number;
  fear: number;
  apathy: number;
}

export interface ITeamInfo {
  team: string;
  zone: string;
  prioritizationScore: number;
}
