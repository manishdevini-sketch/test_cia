'use client';

// utils
import fetcher from 'src/utils/fetcher';

// notistack
import { useSnackbar } from 'notistack';

const useDownloadFile = () => {
  const { enqueueSnackbar } = useSnackbar();

  const triggerDownload = async (newParams: string | undefined) => {
    const url = `admin/v1/release-notes?version=${newParams}`;
    const releaseNotesFile = `Reinvention_Navigator_Release_Notes_v${newParams}.pdf`;
    try {
      if (newParams?.length) {
        return await fetcher(url, {
          responseType: 'blob',
          headers: {
            'Content-Type': 'application/pdf',
          },
        }).then((res) => {
          if (res) {
            const blob = new Blob([res], { type: 'application/octet-stream' });
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = releaseNotesFile;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(blobUrl);
          }
        });
      }
    } catch (error) {
      enqueueSnackbar(error.message, { variant: 'error' });
      return null;
    }
  };

  return {
    triggerDownload,
  };
};

export default useDownloadFile;
