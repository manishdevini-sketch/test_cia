export interface CommunicatedGroup {
  stakeholdername: string;
  stakeholderChannel: {
    cleanedChannelName: string;
    commsCount: number;
  };
}

export interface MaxPlannedComms {
  projName: string;
  projChannels: {
    channelName: string;
    commsCount: number;
  };
}

export interface CommunicationsComparison {
  name: string;
  totalCI: number;
  unmitigatedCI: number;
  totalPercentOfCIWithoutComms: number;
  totalNumOfCIWithoutComms: number;
  thisMonthComms: {
    plannedComms: number;
    completedComms: number;
    delayedComms: number;
    mostCommunicatedGroup: CommunicatedGroup;
    projWithMaxPlannedComms: MaxPlannedComms;
  };
  nextMonthComms: {
    mostCommunicatedGroup: CommunicatedGroup;
    projWithMaxPlannedComms: MaxPlannedComms;
  };
  enterpriseCommsByProgram: {
    programName: string;
    plannedCommsThisMonth: number;
    unmitigatedCIThismonth: number;
    groupWithMostCommsThisMonth: string;
    numOfCommsThisMonthGroup: number;
    PlannedCommsNextMonth: number;
    unmitigatedCINextMonth: number;
    GroupwithMostCommsNextMonth: string;
    numOfCommsNextMonthGroup: number;
  };
}

export interface ComparisonProgramProject {
  name: string;
  totalNumberCI: string;
  unmitigatedCI: string;
  thisMonthTop3Comms: {
    entityName: string;
    plannedComms: string;
    completedComms: string;
    delayedComms: string;
  }[];
  nextMonthTop3Comms: {
    entityName: string;
    plannedComms: string;
  }[];
  thisMonthTopComms: {
    entityName: string;
    plannedComms: string;
    actualComms: string;
    unmitigatedComms: string;
    mostUsedChannel: string;
    numberofCommsChannel: string;
  }[];
}

export interface ComparisonCommsProgramProject {
  entityName: string;
  plannedComms: string;
  actualComms: string;
  unmitigatedComms: string;
  mostUsedChannel: string;
  numberofCommsChannel: string;
}
