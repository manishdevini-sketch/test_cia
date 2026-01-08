import { ZodError } from 'zod';

// remove the items that throw the zod error, but still return the rest of the data that is valid
const filterInvalidData = (data, schema, issues) => {
  if (Array.isArray(data?.changeImpactData)) {
    const filteredData = {
      ...data,
      changeImpactData: data?.changeImpactData?.filter((_, index) => {
        const itemIssues = issues.filter((issue) => issue.path[1] === index);
        return itemIssues.length === 0;
      }),
    };
    return schema.parse(filteredData);
  }

  return data !== null && schema.parse(data);
};

/**
 * @param response - The response object from the API that you want to process (e.g. projects, programs, etc.)
 * @param setData - The setter from useState() that you want to update with the processed data
 * @param schema - The schema that you want to use to process and validate the data with
 * @param handleError - error handler function
 */
const handleSuccessfulApiResponse = (response, setData, schema, handleError, dispatch) => {
  try {
    const processedData = schema.parse(response);
    dispatch(setData(processedData));
  } catch (error) {
    if (error instanceof ZodError) {
      // eslint-disable-next-line no-console
      console.warn('Zod validation warning:', error.issues);
      const filteredData = filterInvalidData(response, schema, error.issues);
      dispatch(setData(filteredData));
    } else {
      // eslint-disable-next-line no-console
      console.error('Error:', error);
      handleError(error);
    }
  }
};

export default handleSuccessfulApiResponse;
