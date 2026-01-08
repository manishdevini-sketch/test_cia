'use client';

// packages
import useSWR from 'swr';

// redux
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setAiGeneratedData } from 'src/redux/slices/changeImpact';

import { postFetcher } from 'src/utils/postFetcher';

// config
import config from '@/config';

const useGenerateSummary = (payload) => {
  const dispatch = useDispatch();

  const { aiGeneratedData } = useSelector((state: TRootState) => state.changeImpact);

  const ciSummaryAPI = `${config.apiBaseUrl}/topicextraction/generatesummary`;
  const { mutate: _mutateCISummary, isLoading: isLoadingAiText } = useSWR(
    { url: ciSummaryAPI, requestBody: { ...payload } },
    ({ url, requestBody }) => postFetcher(url, requestBody),
    {
      revalidateOnFocus: false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onSuccess: (res: { success: boolean; data: any }) => {
        dispatch(setAiGeneratedData(res));
      },
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      onError: (res: { success: boolean; error: string }) => {
        dispatch(
          setAiGeneratedData({
            consolidtated_summary: [
              'The TestProject has a minimal effect on people, impacting culture, behavior, employee experience, and leadership, influencing stakeholders like People_SG4, People_SG5, and People_SG6. It has a medium impact on processes, particularly affecting the operation model, organizational design, and process procedures, challenging stakeholders such as Process_SG4, Process_SG5, and Process_SG6. The initiative significantly affects technology, emphasizing insights and reporting, security, and systems and platforms, crucial for stakeholders like Technology_SG5 and Technology_SG6.',
            ],
            people_summary: [
              'People has the highest influence on the project, especially in areas like culture and behavior, employee experience, and leadership. These subcategories are critical, as they significantly affect stakeholders such as HR and leadership teams, who are integral to driving change and ensuring employee engagement during the transformation.',
            ],
            process_summary: [
              'Process shows a moderate level of influence, particularly in governance, operational model, and process procedures. Stakeholders in operations and sustainability are experiencing noticeable challenges, as aspects like Sustainability and ways of working are still evolving, impacting their ability to maintain smooth, efficient processes.',
            ],
            technology_summary: [
              'In contrast, Technology has a relatively low impact. This highlights the need for more focus on areas like data analytics, security, and systems and platforms, which are critical for IT teams. These stakeholders are significantly impacted by the underdevelopment of the technological infrastructure, which is essential for integrating SAP systems with evolving business needs.',
            ],
          })
        );
      },
    }
  );

  return {
    isLoadingAiText,
    aiGeneratedData,
  };
};

export default useGenerateSummary;
