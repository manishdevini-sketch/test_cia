import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

export const compareValues = (valueA, valueB, sortOrder) => {
  if (valueA === null) return 1;
  if (valueB === null) return -1;
  if (valueA > valueB) {
    return sortOrder === 'asc' ? 1 : -1;
  }
  if (valueA < valueB) {
    return sortOrder === 'asc' ? -1 : 1;
  }
  return 0;
};

export const isTrueSet = (value) => /^true$/i.test(value);

export const delimeter = '|';

// function if any of category and subcaegory has "Calculate with AI"
export const updateData = (data) => {
  // Helper function to check and update object properties
  function updateImpactProperties(obj) {
    Object.keys(obj).forEach((key) => {
      if (obj[key] === 'Calculate with AI') {
        obj[key] = null;
      }
    });
  }

  // Check and update the degreeOfImpact properties
  if (data.degreeOfImpactPeople === 'Calculate with AI') {
    data.degreeOfImpactPeople = null;
  }
  if (data.degreeOfImpactProcess === 'Calculate with AI') {
    data.degreeOfImpactProcess = null;
  }
  if (data.degreeOfImpactTechnology === 'Calculate with AI') {
    data.degreeOfImpactTechnology = null;
  }

  // Update people, process, and technology objects
  updateImpactProperties(data.people);
  updateImpactProperties(data.process);
  updateImpactProperties(data.technology);

  return data;
};

// function to get discoverability
export const getDiscoverabilityType = (cardCategory: DiscoverabilityCategory) =>
  cardCategory === DiscoverabilityCategory.TOP_FOCUS
    ? 'summary'
    : cardCategory === DiscoverabilityCategory.CHANGE_INTENSITY
      ? 'changeIntensity'
      : cardCategory === DiscoverabilityCategory.COMMUNICATION
        ? 'communication'
        : cardCategory === DiscoverabilityCategory.COMPARISON
          ? 'comparison'
          : cardCategory === DiscoverabilityCategory.KEY_THEMES
            ? 'keyThemes'
            : cardCategory === DiscoverabilityCategory.KNOW_FEEL_DO
              ? 'knowFeelDo'
              : null;
// fucntion to get accessDimension

export function getAccessDimensionType(
  isProgram: boolean,
  isProject: boolean,
  isStakeholder: boolean
): string {
  const categories: string[] = [];

  if (isProgram) return 'PROGRAM';
  if (isProject) return 'PROJECT';
  if (isStakeholder) return 'STAKEHOLDER';
  return 'ENTERPRISE';

  return categories.join(' ');
}

// Function to get the zero decimal place values for perception graph and CI summary graph
export function roundToZeroDecimal(value: any) {
  return Math.round(value);
}

// Function to get the one decimal place values for insight cards
export function roundToOneDecimal(value: any) {
  if (value > 0 && value < 0.1) return '0.1';
  if (value?.toString().includes('.0')) {
    return (Math.ceil(value * 10) / 10).toFixed(1);
  }
  const rounded = Math.round(value * 10) / 10;
  return rounded.toFixed(1);
}
export const getUniqueItems = (elements: { id: string; name: string; level: number }[]) => {
  const uniqueItems: { id: string; name: string; level: number }[] = [];
  const seenIds = new Set<string | number>();

  if (!elements) return [];
  uniqueItems.push(
    ...elements.filter((item: { id: string; name: string; level: number }) => {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        return true;
      }
      return false;
    })
  );

  return uniqueItems;
};
