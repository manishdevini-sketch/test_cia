export const generateMonthDates = (year: number) => {
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const monthDates = months.reduce(
    (acc, month) => {
      const startDate = new Date(year, parseInt(month) - 1, 2);
      const endDate = new Date(year, parseInt(month), 1); // Last day of the month
      acc[month] = {
        startDate: `${startDate.toISOString().split('T')[0]}T00:00:00.000Z`, // Format as YYYY-MM-DD
        endDate: `${endDate.toISOString().split('T')[0]}T00:00:00.000Z`, // Format as YYYY-MM-DD
      };
      return acc;
    },
    {} as Record<number, { startDate: string; endDate: string }>
  );

  return monthDates;
};

export const monthNames: string[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// Get the current month and the next four months
export const currentMonthsAndNextFourMonthNames = (): string[] => {
  const currentMonth = new Date().getMonth();
  // How many total months we want including current month, we can change length number here
  return Array.from({ length: 5 }, (_, i) => monthNames[(currentMonth + i) % 12]);
};

// Convert month names to numbers
export const currentMonthsAndNextFourMonthNumbers = currentMonthsAndNextFourMonthNames().map(
  (month) => (monthNames.indexOf(month) + 1).toString()
);
