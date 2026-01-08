// types
import { OrgLevels } from 'src/validator/referenceData';

// utils
import { formatOptions } from 'src/utils/formatOptions';

export const destructureOrgLevelsByLevel = (
  orgLevels: OrgLevels,
  level: number,
  includeAll = false
) => {
  const level1 = orgLevels;
  const level2 = orgLevels?.flatMap((elem) => elem.level2);
  const level3 = level2?.flatMap((elem) => elem?.level3);
  const level4 = level3?.flatMap((elem) => elem?.level4);

  switch (level) {
    case 4:
      return formatOptions(level4, includeAll);

    case 3:
      return formatOptions(level3, includeAll);

    case 2:
      return formatOptions(level2, includeAll);

    case 1:
    default:
      return formatOptions(level1, includeAll);
  }
};
