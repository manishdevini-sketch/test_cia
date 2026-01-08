/* eslint-disable no-console */
export const exportData = (data, filenamePrefix) => {
  const currentDate = new Date().toISOString().split('T')[0];

  if (!Array.isArray(data) || data.length === 0) {
    console.error('Invalid or empty data for export.');
    return;
  }

  const dataToExport = data.map((item) => {
    const sanitizedItem = Object.fromEntries(
      Object.entries(item).map(([key, value]) => [key, value === null || value === '' ? '' : value])
    );

    return sanitizedItem;
  });

  try {
    const headers = Object.keys(dataToExport[0]);
    const csvContent = `${headers.join(',')}\n${dataToExport
      .map((row) => headers.map((header) => `"${row[header]}"`).join(','))
      .join('\n')}`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${filenamePrefix}-${currentDate}.csv`;
    link.click();
  } catch (error) {
    console.error('Error during export:', error);
  }
};
