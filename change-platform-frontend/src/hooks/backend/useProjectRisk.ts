'use client';

// react
import { useState, useEffect } from 'react';

// packages
import useSWR from 'swr';

// utils
import fetcher from 'src/utils/fetcher';

// redux
import { useSelector } from 'src/redux/store';
import { TRootState } from 'src/redux/rootReducer';

import { IProgramResponse, IProgramRisk } from 'src/@types/metricsPanel/programRisk';

// hooks
import useAuth from 'src/hooks/useAuth';

const useProjectRisk = () => {
  const { clientInfo } = useAuth();
  const { programs } = useSelector((state: TRootState) => state.programs);

  const [isProgram, setIsProgram] = useState(false);
  const [programId, setProgramId] = useState('');
  const clientId = clientInfo?.clientId;
  const [response, setResponse] = useState<Array<IProgramRisk>>();
  const [url, setUrl] = useState(`/cid/v2/risk-profile/program?clientId=${clientId}`);

  useEffect(() => {
    const programsCopy = [...programs]?.filter((x) => x.status === 'InProgress');
    // show programs widget if 0 or 2+ programs
    const showPrograms = programsCopy.length !== 1;
    // grab the first program id to make the call for the projects call (if we need to)
    const theProgramId = (programsCopy?.length > 0 && programsCopy[0].id) || '';

    if (isProgram !== showPrograms) {
      setIsProgram(showPrograms);
    }

    if (programId !== theProgramId) {
      setProgramId(theProgramId);
    }

    setUrl(
      showPrograms
        ? `/cid/v2/risk-profile/program?clientId=${clientId}`
        : `/cid/v2/risk-profile/project?programId=${theProgramId}`
    );
  }, [programs]);

  const { isLoading, isValidating, error } = useSWR(
    (isProgram ? clientId : programId) && url ? url : null,
    fetcher,
    {
      revalidateOnFocus: false,
      onSuccess: (res: IProgramResponse) => {
        if (isProgram) {
          // filter out programs with empty names like spaces
          const programsWithNames = res?.data?.programs?.filter((prog) => {
            const programName = `${prog?.name?.trim()}`;
            return programName !== '';
          });

          setResponse(programsWithNames || []);
        } else {
          setResponse(res?.data?.projects || []);
        }
      },
    }
  );

  return {
    response,
    isLoading,
    isValidating,
    isProgram,
    programId,
    error,
  };
};

export default useProjectRisk;
