import { BulkUploadConfirmModal } from '@/stories/components/BulkUploadV2';

// static data
import { skipDownloadErrorWarning } from 'src/_cmp_static';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setHasUploadError,
  setOnConfirmCallback,
  setShowErrorWarningModal,
} from 'src/redux/slices/bulkUpload';

export const BulkUploadErrorWarningModal = () => {
  const dispatch = useDispatch();

  const { showErrorWarningModal, onConfirmCallback } = useSelector(
    (propState: TRootState) => propState.bulkUpload
  );

  const handleCancel = () => {
    dispatch(setOnConfirmCallback(null));
    dispatch(setShowErrorWarningModal(false));
  };

  const handleOk = () => {
    if (onConfirmCallback) {
      onConfirmCallback();
    }

    dispatch(setHasUploadError(false));
    dispatch(setOnConfirmCallback(null));
    dispatch(setShowErrorWarningModal(false));
  };

  return (
    <BulkUploadConfirmModal
      open={showErrorWarningModal}
      okTitleButton={skipDownloadErrorWarning.okTitleButton}
      cancelTitleButton={skipDownloadErrorWarning.cancelTitleButton}
      title={skipDownloadErrorWarning.title}
      body={skipDownloadErrorWarning.body}
      onOkClick={handleOk}
      onCancelClick={handleCancel}
      onClose={handleCancel}
    />
  );
};
