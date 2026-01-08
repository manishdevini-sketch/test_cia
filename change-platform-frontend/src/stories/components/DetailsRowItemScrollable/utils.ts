// types
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';
import { IRowItemDetail } from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';
import { IStakeholderAndPerception } from 'src/@types/changeImpact';

// static
import {
  getPerceptionOfChangePill,
  getPersonaPill,
  getStakeholderGroupPill,
} from 'src/_cmp_static/_cmp_detail';

export const mapStakeholderGroupDetails = (
  stkWithPersonas: IStakeholderOptionData[],
  showPOC: boolean,
  stkWithPOC?: IStakeholderAndPerception[]
): IRowItemDetail[][] =>
  stkWithPersonas.map((stk) => {
    const specificStkMapped: IRowItemDetail[] = [getStakeholderGroupPill(stk.name)];

    // Check if Personas exists
    if (stk.personas && stk.personas.length > 0) {
      return stk.personas.flatMap((persona) => {
        const stkPersonaPOC: IRowItemDetail[] = [
          specificStkMapped[0],
          getPersonaPill(persona.name),
        ];

        if (showPOC) {
          // Check if POC exists
          const specificStkWithPOC = stkWithPOC?.find((stkGrp) => stkGrp.id === stk.id);
          stkPersonaPOC.push(
            getPerceptionOfChangePill(
              specificStkWithPOC && specificStkWithPOC.perceptionOfChange !== null
                ? specificStkWithPOC.perceptionOfChange
                : null
            )
          );
        }

        return stkPersonaPOC;
      });
    }

    // No Personas
    specificStkMapped.push(getPersonaPill(null));

    if (showPOC) {
      // Check if POC exists
      const specificStkWithPOC = stkWithPOC?.find((stkGrp) => stkGrp.id === stk.id);
      specificStkMapped.push(
        getPerceptionOfChangePill(
          specificStkWithPOC && specificStkWithPOC.perceptionOfChange !== null
            ? specificStkWithPOC.perceptionOfChange
            : null
        )
      );
    }

    return specificStkMapped;
  });

export const convertResponseAsStoryComponentNeeded = (result) =>
  result.map((item) => {
    const personaNames: string[] = item.personas?.map((persona: { name: string }) => persona.name);
    const components = [
      {
        label: 'Stakeholder group',
        pill: {
          label: [item.name],
          pillColor: 'blue',
          textColor: 'pillBlue',
        },
      },
      {
        label: 'Persona',
        pill: {
          label: personaNames,
          pillColor: 'blue',
          textColor: 'pillBlue',
        },
      },
    ];
    // Add 'Perception of change' only if it exists
    if (item.perceptionOfChange) {
      components.push({
        label: 'Perception of change',
        pill: {
          label: [item.perceptionOfChange],
          pillColor: '',
          textColor: '',
        },
      });
    }
    return components;
  });

export const stakeholderAlongWithPerceptionChange = (arr1, arr2) => {
  const perceptionMap = arr2?.reduce((map, obj) => {
    map[obj.id] = obj.perceptionOfChange;
    return map;
  }, {});
  const resultArr = arr1.map((item) => {
    const perceptionOfChange = perceptionMap[item.id];
    const updatedPersonas = item.personas?.map((persona) => ({
      ...persona,
      id: item.id,
    }));

    return {
      ...item,
      personas: updatedPersonas,
      perceptionOfChange,
    };
  });
  return resultArr;
};
