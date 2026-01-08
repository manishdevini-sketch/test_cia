// config
import config from '@/config';
import { PATH_API } from 'src/routes/paths';
import fetcher from 'src/utils/fetcher';

export async function getMasterDataByProgram(programId: string, clientUId: string | undefined) {
  return fetcher(
    `${config.apiBaseUrl}${PATH_API.backendAdmin}/v5/master-data?clientId=${clientUId}&level=PROGRAM&id=${programId}`
  );
}
