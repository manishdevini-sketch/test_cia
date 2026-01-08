// Define color filter ranges and the corresponding colors

// Define color variables based on theme

const getThemeColors = (theme) => {
  const veryHighColor = theme.newPalette.grape[20];
  const highColor = theme.newPalette.grape[60];
  const mediumColor = theme.newPalette.grape[80];
  const lowColor = theme.newPalette.grape[90];
  const veryLowColor = theme.newPalette.grape[95];

  return { veryHighColor, highColor, mediumColor, lowColor, veryLowColor };
};
export const getColorFilterValues = (theme) => {
  const { veryHighColor, highColor, mediumColor, lowColor, veryLowColor } = getThemeColors(theme);

  return [
    {
      label: 'Very High',
      id: 'veryHigh',
      tooltip: '4.01 - 5.00',
      code: veryHighColor,
      value: [4.01, 5],
    },
    { label: 'High', id: 'high', tooltip: '3.01 - 4.00', code: highColor, value: [3.01, 4] },
    {
      label: 'Medium',
      id: 'medium',
      tooltip: '2.01 - 3.00',
      code: mediumColor,
      value: [2.01, 3],
    },
    { label: 'Low', id: 'low', tooltip: '1.01 - 2.00', code: lowColor, value: [1.01, 2] },
    {
      label: 'Very Low',
      id: 'veryLow',
      tooltip: '0.01 - 1.00',
      code: veryLowColor,
      value: [0, 1],
    },
  ];
};

export const getImpactvalue = (value) => {
  if (value === 0) {
    return 'No Impact';
  }
  if (value > 0 && value <= 1) {
    return 'Very Low';
  }
  if (value > 1 && value <= 2) {
    return 'Low';
  }
  if (value > 2 && value <= 3) {
    return 'Medium';
  }
  if (value > 3 && value <= 4) {
    return 'High';
  }
  if (value > 4 && value <= 5) {
    return 'Very High';
  }
  if (value > 5) {
    return 'Very High';
  }
  return 'No Impact';
};
// Function to get the color based on the value
export const getCellColor = (value, theme) => {
  const noColor = '#CBCACE';
  if (value === 0 || value === null || value === undefined) {
    return noColor;
  }
  if (value > 5) {
    return theme.newPalette.grape[20];
  }
  const colorFilterValues = getColorFilterValues(theme);
  const color = colorFilterValues.find(
    (range) => value >= range.value[0] && value <= range.value[1]
  );
  return color ? color.code : getThemeColors(theme).veryLowColor; // Default to veryLowColor if no match
};

// Create a function for sorting data rows based on column and order
export const sortedRows = (rows, order, orderBy) => {
  const sortedData = [...rows];
  if (orderBy) {
    sortedData.sort((a, b) => {
      const aValue = a[orderBy];
      const bValue = b[orderBy];

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return order === 'asc' ? aValue - bValue : bValue - aValue;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return order === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }

      return 0; // Default to no change if mixed data types
    });
  }
  return sortedData;
};
export const headers = ['Total', 'People', 'Process', 'Technology'];
export const subHeaders = {
  Total: ['totalavg'],
  People: [
    'Culture and behavior',
    'Employee experience',
    'Inclusion and diversity',
    'Leadership',
    'Learning and skilling',
    'peopleavg',
  ],
  Process: [
    'Governance',
    'Operating model',
    'Organizational design',
    'Process and procedures',
    'Roles and responsibilities',
    'Sustainability',
    'Ways of working',
    'processavg',
  ],
  Technology: [
    'Data and analytics',
    'Insights and reporting',
    'Security',
    'Systems and platforms',
    'Tools and templates',
    'technologyavg',
  ],
};
