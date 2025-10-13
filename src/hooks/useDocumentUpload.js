import { useUploadFileMutation } from '@/store/services/api';
import toastService from '../utils/toastService';

const useDocumentUpload = () => {
  const [uploadFileMutation, { isLoading: isUploading }] = useUploadFileMutation();

  const handleDocumentUpload = async (file) => {
    if (!file) return null;

    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await uploadFileMutation(formData).unwrap();
      return response;
    } catch (err) {
      console.error(`File upload failed:`, err);
      throw err;
    }
  };

  const uploadFile = async ({
    file,
    successMessage,
    errorMessage,
    onUploadSuccess,
  }) => {
    const toastId = toastService.loading('Uploading...');

    try {
      const response = await handleDocumentUpload(file);
      toastService.update(toastId, {
        render: successMessage || 'Upload successful!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
      if (onUploadSuccess) {
        onUploadSuccess(response);
      }
      return response;
    } catch (err) {
      toastService.update(toastId, {
        render: errorMessage || 'Upload failed. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
      return null;
    }
  };

  return { uploadFile, isUploading };
};

export default useDocumentUpload;