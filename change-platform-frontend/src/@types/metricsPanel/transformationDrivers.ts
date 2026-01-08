export interface ITransformationDriversResponse {
  success: boolean;
  response: ITransformationDrivers;
}
export interface ITransformationDrivers {
  responseRate: string;
  surveyDate: string;
  onTrack: ITransformationDriversOnTrack;
  driversToFocusOn: Array<string>;
  topScoringDrivers: Array<string>;
}

export interface ITransformationDriversOnTrack {
  yes: string;
  no: string;
}
