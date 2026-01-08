'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setPersonaPopupData } from 'src/redux/slices/changeImpact';

// config
import config from '@/config';
import fetcher from 'src/utils/fetcher';
import { CIPersonaResponse } from 'src/validator/change-impacts';

const useChangeImpactsPersona = (projectId, programId, shgId, shgLevel) => {
  const dispatch = useDispatch();
  const levelId = projectId || programId;
  const level = projectId ? 'PROJECT' : 'PROGRAM';

  const { personaPopupData } = useSelector((state: TRootState) => state.changeImpact);

  const ciSummaryAPI = `${config.apiBaseUrl}/changeimpact/v1/org-shg-details?id=${levelId}&level=${level}&shgId=${shgId}&shgLevel=${shgLevel}`;
  const { mutate: _mutateCISummary, isLoading: isLoadingpersonaPopupData } = useSWR(
    ciSummaryAPI,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: { success: boolean; data: CIPersonaResponse[] }) => {
        dispatch(setPersonaPopupData(res?.data));
      },
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      onError: (res: { success: boolean; error: string }) => {
        dispatch(setPersonaPopupData(null));
      },
    }
  );

  return {
    isLoadingpersonaPopupData,
    personaPopupData,
  };
};

export default useChangeImpactsPersona;
