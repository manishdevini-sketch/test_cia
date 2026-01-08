import { IEntityRisk, EntityRisk } from 'src/@types/metricsPanel/entityRisk';

export type ProgramRisk = EntityRisk;
export type IProgramRisk = IEntityRisk;
export interface IProgramResponse {
  data: {
    success: boolean;
    programs?: Array<IEntityRisk>;
    projects?: Array<IEntityRisk>;
  };
}
