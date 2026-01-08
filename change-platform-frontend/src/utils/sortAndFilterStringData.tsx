/* eslint-disable @typescript-eslint/no-explicit-any */
type Document = Record<string, any>;

/**
 * Represent a sortAndFilterStringData
 * @param {any} data - The data here is the data that will filter and sort - accepts string and object or array of strings.
 * @param {string} key - The key is used as params to filtered out the data.
 * @param {string} text - is string that you want to filtered out.
 */
export const sortAndFilterStringData = (data: Document, key?: string, text?: string) => {
  // This means that the data will sort alphabetically.
  const sortedData = Object.values(data).sort((a, b) =>
    (a.title as string).localeCompare(b.title as string)
  );

  // This means that it can filter the data with respect to key and text
  const filteredData = sortedData?.filter((item) => item[key ?? ''] !== text);

  // This means that if there is key and text, it will return the filteredData and if not, it will return sortedData
  return key && text ? filteredData : sortedData;
};
