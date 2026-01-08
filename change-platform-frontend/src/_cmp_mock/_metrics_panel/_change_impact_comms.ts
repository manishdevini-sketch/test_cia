import { IChangeImpactCommsResponse } from 'src/@types/metricsPanel/changeImpactComms';

export const mockCommunicationsResponse: IChangeImpactCommsResponse = {
  success: true,
  data: {
    changeImpactsCount: 299,
    changeImpactWCommsCount: 77,
    currentMonthGroupName: { id: '', name: 'Cloud based infrastructure Enterprise Reinvention' },
    nextMonthGroupName: { id: '', name: 'Analytics and Insights' },
    plannedCommunicationsCount: 43,
  },
};
