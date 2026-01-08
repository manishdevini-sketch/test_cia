import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

const useGetLevelLocationInfo = () => {
  // Use useSelector to access the global state
  const masterData = useSelector((state: TRootState) => state.referenceData.referenceData);

  // Return the master data
  return masterData;
};

export default useGetLevelLocationInfo;
