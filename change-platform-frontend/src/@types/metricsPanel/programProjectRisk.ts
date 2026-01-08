import { IEntityRisk } from 'src/@types/metricsPanel/entityRisk';

export interface ProjectProgramRisk {
  riskProfiles: IEntityRisk[] | undefined;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  riskError?: any;
  riskIsProgram?: boolean;
  isLoading?: boolean;
  isValidating?: boolean;
}
