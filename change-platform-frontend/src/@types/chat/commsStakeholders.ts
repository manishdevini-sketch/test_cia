export interface MaxCommunicatedChannel {
  channelName: string;
  commsCount: number;
}
export interface MaxCommProj {
  projectName: string;
  noofcommication: number;
}

export interface CommsStakeholder {
  stakeholderGroupName: string;
  projectName: string;
  plannedMonth: {
    month: string;
    noOfCommunication: number;
  }[];
}
