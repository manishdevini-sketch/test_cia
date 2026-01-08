import { ciImpactLevel } from 'src/_cmp_static';
import { SuggestedAction } from 'src/_cmp_static/_cmp_change_impacts_suggestion';
import { DegreeImpactPeople } from 'src/constants/changeImpact';

export const sliderData = [
  { value: 1, label: DegreeImpactPeople.VeryLow },
  { value: 2, label: DegreeImpactPeople.Low },
  { value: 3, label: DegreeImpactPeople.Medium },
  { value: 4, label: DegreeImpactPeople.High },
  { value: 5, label: DegreeImpactPeople.VeryHigh },
];

export const impactValue = (value: number) => {
  let averageScore;
  let impactLevel;
  if (value >= 0.01 && value <= 1) {
    averageScore = 1;
    impactLevel = DegreeImpactPeople.VeryLow;
  } else if (value >= 1.01 && value <= 2) {
    averageScore = 2;
    impactLevel = DegreeImpactPeople.Low;
  } else if (value >= 2.01 && value <= 3) {
    averageScore = 3;
    impactLevel = DegreeImpactPeople.Medium;
  } else if (value >= 3.01 && value <= 4) {
    averageScore = 4;
    impactLevel = DegreeImpactPeople.High;
  } else if ((value >= 4.01 && value <= 5) || value > 5) {
    averageScore = 5;
    impactLevel = DegreeImpactPeople.VeryHigh;
  } else {
    averageScore = 0;
    impactLevel = DegreeImpactPeople.NoImpact;
  }
  return { averageScore, impactLevel };
};

export const impactedLabel =
  'People has the highest influence on the project, especially in areas like culture and behavior, employee experience, and leadership. These subcategories are critical, as they significantly affect stakeholders such as HR and leadership teams, who are integral to driving change and ensuring employee engagement during the transformation.';

export const valueLabelFormat = (val: number) => sliderData[val - 1]?.label;

export const impactDescription = (impactLevel: string) =>
  ciImpactLevel?.find((item) => item.impactLevel === impactLevel)?.description;

export const impactMultiDescription = (category: string, impactLevel: string) => {
  const impactLev = impactLevel === 'No Impact' ? 'Very Low' : impactLevel;

  return SuggestedAction[category]?.[impactLev];
};
