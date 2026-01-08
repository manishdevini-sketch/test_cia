// Info about change impact communications
export interface IChangeImpactCommsResponse {
  success: boolean; // false if no communication data available
  data: IChangeImpactComms | null;
}

export interface IChangeImpactComms {
  changeImpactsCount: number;
  changeImpactWCommsCount: number;
  // groups receiving the most communications
  currentMonthGroupName: { id: string; name: string } | null;
  nextMonthGroupName: { id: string; name: string } | null;
  plannedCommunicationsCount: number;
}

export interface IReleaseInfoDetails {
  success: string;
  data: IReleaseInfoData;
}

export interface IReleaseInfoData {
  releaseDate: string;
  version: string;
}
