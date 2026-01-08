// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// mui
import { TableContainer } from '@mui/material';

// components
import { CustomTable } from 'src/stories/components/CustomTable';
import { cellStyles } from '@/[programId]/previous-uploads/(uploads-table)/TableStyles';

// types
import { PreviousUploadsState, UploadTableRow, UploadTypes } from 'src/@types/upload';

// mock
import { previousUploadsContents } from 'src/_cmp_mock';

interface UploadsTableProps {
  type: UploadTypes;
}

function UploadsTable({ type }: UploadsTableProps) {
  const maxRowsPreviousUploads = 5;
  const previousUploadsState = useSelector((state: TRootState) => state.previousUploadsTable);

  const items = previousUploadsContents.filter((content) => content.type === type)[0]?.data ?? [];

  return (
    <TableContainer
      id="ciTable"
      sx={{ backgroundColor: 'transparent', borderRadius: '32px', zIndex: 2 }}
    >
      <CustomTable<UploadTableRow, PreviousUploadsState>
        count={maxRowsPreviousUploads}
        items={items}
        state={previousUploadsState}
        showEditButtons={false}
        showAttributesInfo={false}
        showPagination={false}
        cellStyles={cellStyles}
        sx={{
          pt: 0,
        }}
        sortBy={''}
        sortDir={false}
      />
    </TableContainer>
  );
}

export default UploadsTable;
