// type
import { IRowItemDetail } from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

// CI and Comms Details, Stakeholder groups
export const getStakeholderGroupPill = (label: string): IRowItemDetail => ({
  label: 'Stakeholder group',
  pill: {
    label,
    pillColor: 'blue',
    textColor: 'pillBlue',
  },
});

export const getPersonaPill = (label: string | null): IRowItemDetail => ({
  label: 'Persona',
  pill: label
    ? {
        label,
        pillColor: 'blue',
        textColor: 'pillBlue',
      }
    : null,
});

export const getPerceptionOfChangePill = (label: string | null): IRowItemDetail => ({
  label: 'Perception of change',
  pill: label ? { label } : null,
});
