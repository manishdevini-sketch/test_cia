export interface IProgressBar {
  value: number;
  benchmark: number;
}

export interface IChangeIndicators {
  readyForChange: IProgressBar;
  adoptedChange: IProgressBar;
  positiveEmployeeSentiment: IProgressBar;
}
