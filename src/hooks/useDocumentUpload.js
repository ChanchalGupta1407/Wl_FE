import { useState } from 'react';
import { useUploadDocumentMutation } from '@services/entityManagerApi';
import toastService from '../utils/toastService';

const useDocumentUpload = () => {
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();

  const handleDocumentUpload = async (file, entityId, entityType, documentType = null) => {
    if (!file) return null;

    try {
      const response = await uploadDocument({
        file,
        entityId,
        entityType,
        documentType,
      }).unwrap();
      return response;
    } catch (err) {
      console.error(`${entityType} upload failed:`, err);
      throw err;
    }
  };

  const uploadFile = async ({
    file,
    entityId,
    entityType,
    documentType,
    successMessage,
    errorMessage,
    onUploadSuccess,
  }) => {
    const toastId = toastService.loading('Uploading...');

    try {
      const response = await handleDocumentUpload(file, entityId, entityType, documentType);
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
