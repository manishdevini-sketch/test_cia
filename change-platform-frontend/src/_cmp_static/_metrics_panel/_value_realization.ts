import { ValueRealizationRisk } from 'src/@types/metricsPanel/valueRealization';

export const valueRealization = {
  // This value is hardcoded to be in USD, I believe there should still be internationalization for the currency
  value: 23_200_000,
  risk: ValueRealizationRisk.AT_RISK,
  goalValue: 40_000_000,
  goalDate: '2025-06-01',
};
