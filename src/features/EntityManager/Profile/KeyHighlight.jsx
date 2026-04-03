import React, { useState, useEffect } from 'react';

import {
  useSelectAdminHighlightMutation,
  useAddCustomHighlightMutation,
  useGetAllMasterDataQuery,
} from '@services/adminApi';
import { useUploadFileMutation } from '@/store/services/api';
import { useUpdateEntityDetailsMutation } from '@/store/services/entityManagerApi';

import Button from '../../../components/common/Button';
import toastService from '../../../utils/toastService';
import Icon from '../../../components/Icon/Icon';

const KeyHighlights = ({ entityId, keyHighlights = [], onUpdate }) => {
  const [highlights, setHighlights] = useState([]);
  const [modalHighlights, setModalHighlights] = useState([]);
  const [customHighlight, setCustomHighlight] = useState('');
  const [customImage, setCustomImage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Image preview state
  const [previewImage, setPreviewImage] = useState(null);

  const { data: allMasterDataResponse } = useGetAllMasterDataQuery();

  const allMasterData = allMasterDataResponse?.data?.masterData || [];
  const availableAdminHighlights = allMasterData.filter((item) => item.type === 'Highlight');

  const [uploadFile] = useUploadFileMutation();
  const [updateEntityDetails, { isLoading: isSaving }] = useUpdateEntityDetailsMutation();

  const draftKey = `keyHighlights_draft_${entityId}`;

  useEffect(() => {
    if (Array.isArray(keyHighlights)) {
      setHighlights(keyHighlights);
    }
  }, [keyHighlights]);

  // When modal opens, sync current highlights to modal state, or recover from local storage
  useEffect(() => {
    if (isModalOpen) {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        try {
          setModalHighlights(JSON.parse(savedDraft));
          toastService.success('Recovered unsaved highlight changes');
        } catch (e) {
          setModalHighlights([...highlights]);
        }
      } else {
        setModalHighlights([...highlights]);
      }
    }
  }, [isModalOpen, highlights, draftKey]);

  // Persist to local storage whenever modalHighlights change
  useEffect(() => {
    if (isModalOpen && modalHighlights.length > 0) {
      localStorage.setItem(draftKey, JSON.stringify(modalHighlights));
    } else if (!isModalOpen) {
      // Don't clear immediately here, we clear on save or explicit cancel
    }
  }, [modalHighlights, isModalOpen, draftKey]);

  const getId = (h) => h?._id || h?.id;

  const isSelectedInModal = (highlight) =>
    modalHighlights.some((h) => getId(h) === getId(highlight));

  const handleAddCustomHighlight = async () => {
    if (!customHighlight.trim()) {
      return toastService.error('Please enter a name for your custom highlight');
    }

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      let imageUrl = null;

      if (customImage) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
        if (!allowedTypes.includes(customImage.type)) {
          return toastService.error('Only JPG, PNG, WebP images are allowed');
        }

        if (customImage.size > 2 * 1024 * 1024) {
          return toastService.error('Image size must be less than 2MB');
        }

        const formData = new FormData();
        formData.append('file', customImage);

        const uploadRes = await uploadFile(formData).unwrap();
        imageUrl = uploadRes?.data?.fileUrl || uploadRes?.fileUrl;
      }

      const newHighlight = {
        _id: `custom-${Date.now()}`, // Temporary ID for modal state
        name: customHighlight.trim(),
        label: customHighlight.trim(),
        icon: 'Star',
        color: '#000000',
        image: imageUrl,
        isCustom: true,
      };

      setModalHighlights((prev) => [...prev, newHighlight]);
      setCustomHighlight('');
      setCustomImage(null);
      toastService.success('Custom highlight added to selection!');
    } catch {
      toastService.error('Failed to upload image for custom highlight');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleAdminInModal = (highlight) => {
    const selected = isSelectedInModal(highlight);

    if (selected) {
      // Unselect
      setModalHighlights((prev) => prev.filter((h) => getId(h) !== getId(highlight)));
    } else {
      // Select
      const newHighlight = {
        _id: getId(highlight),
        name: highlight.label || highlight.name,
        label: highlight.label || highlight.name,
        icon: highlight.icon,
        color: highlight.color,
        image: highlight.image || null,
        isCustom: false,
      };
      setModalHighlights((prev) => [...prev, newHighlight]);
    }
  };

  const handleApplyChanges = async () => {
    try {
      await updateEntityDetails({
        entityID: entityId,
        body: { keyHighlights: modalHighlights },
      }).unwrap();

      setHighlights(modalHighlights);
      onUpdate?.(modalHighlights);
      localStorage.removeItem(draftKey);
      setIsModalOpen(false);
      toastService.success('Highlights saved successfully!');
    } catch (error) {
      toastService.error('Failed to save highlights directly. You may still try the main Save button.');
      // still apply to UI so user doesn't lose them from the screen
      setHighlights(modalHighlights);
      onUpdate?.(modalHighlights);
      setIsModalOpen(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    localStorage.removeItem(draftKey);
  };

  const handleRemoveHighlight = async (highlight) => {
    const updated = highlights.filter((h) => getId(h) !== getId(highlight));
    
    // Auto-save on removal too, or just update UI?
    // Let's perform immediate save here too for consistency
    try {
      await updateEntityDetails({
        entityID: entityId,
        body: { keyHighlights: updated },
      }).unwrap();
      
      setHighlights(updated);
      onUpdate?.(updated);
      toastService.success('Highlight removed and saved');
    } catch {
      toastService.error('Failed to remove highlight');
    }
  };

  return (
    <div className="mb-10 w-full">
      <label className="text-sm font-medium text-gray block mb-4">Key Highlights</label>

      {/* CURRENT SELECTED HIGHLIGHTS */}
      <div className="flex flex-wrap gap-3 mb-4">
        {highlights.map((highlight) => (
          <div
            key={getId(highlight)}
            className="flex items-center gap-2 px-3 py-2 rounded-full border bg-gray shadow-sm"
          >
            {highlight.image ? (
              <img
                src={highlight.image}
                alt={highlight.label}
                onClick={() => setPreviewImage(highlight.image)}
                className="w-9 h-9 rounded-full object-cover cursor-pointer border"
              />
            ) : (
              <Icon name="StarFilled" className="w-6 h-6" />
            )}

            <span className="text-sm font-medium truncate">
              {highlight.label || highlight.name}
            </span>

            <Button
              onClick={() => handleRemoveHighlight(highlight)}
              className="ml-1 p-1 rounded-full text-danger"
            >
              <Icon name="Close" className="w-5 h-5" />
            </Button>
          </div>
        ))}
      </div>

      <Button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-primary rounded-lg">
        Add Highlights
      </Button>

      {/* IMAGE PREVIEW MODAL */}
      {previewImage && (
        <div className="fixed inset-0 z-[999] bg-black/90 backdrop-blur-sm">
          <button
            onClick={() => setPreviewImage(null)}
            className="fixed top-5 right-6 text-white text-4xl font-light hover:opacity-80 transition z-[1000]"
          >
            ×
          </button>

          <div
            className="w-full h-full flex flex-col items-center justify-center px-4"
            onClick={() => setPreviewImage(null)}
          >
            <img
              src={previewImage}
              alt="Preview"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[75vh] w-auto object-contain rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
            />
            <Button
              className="mt-6 bg-primary white-text px-6 py-1.5 rounded-lg"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewImage(null);
              }}
            >
              Close
            </Button>
          </div>
        </div>
      )}

      {/* ADD HIGHLIGHT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="white-bg w-full max-w-4xl rounded-lg p-6 relative border border-primary overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-2xl"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold mb-6 text-center">Add Key Highlights</h2>

            {/* Custom Selection */}
            <div className="mb-6 p-4 border rounded-xl bg-gray-50 bg-gray">
              <h3 className="font-semibold mb-3">Custom Highlight</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={customHighlight}
                  onChange={(e) => setCustomHighlight(e.target.value)}
                  placeholder="e.g. Pet Friendly, Pool, Library"
                  className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                />

                <div className="flex items-center gap-2">
                  <label className="cursor-pointer bg-white border border-gray px-4 py-2 rounded-lg text-sm hover:bg-gray-100">
                    Upload Icon
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCustomImage(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                  {customImage && <span className="text-xs truncate max-w-[100px]">{customImage.name}</span>}
                </div>

                <Button
                  onClick={handleAddCustomHighlight}
                  className="bg-primary white-text px-6 py-2 rounded-lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Uploading...' : 'Add to List'}
                </Button>
              </div>
            </div>

            {/* ADMIN HIGHLIGHTS */}
            <h3 className="font-semibold mb-4">Select from Recommended</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {availableAdminHighlights.map((highlight) => {
                const selected = isSelectedInModal(highlight);

                return (
                  <Button
                    key={getId(highlight)}
                    onClick={() => handleToggleAdminInModal(highlight)}
                    className={`p-4 rounded-xl border transition-all duration-200 ${
                      selected ? 'border-primary bg-primary text-white scale-105' : 'bg-gray'
                    }`}
                  >
                    <div className="w-12 h-12 mx-auto mb-2 rounded-full overflow-hidden bg-white/50 flex items-center justify-center">
                      {highlight.image ? (
                        <img src={highlight.image} className="w-full h-full object-cover" />
                      ) : (
                        <Icon name={highlight.icon || 'Star'} className="w-8 h-8" />
                      )}
                    </div>
                    <p className="text-xs font-medium">{highlight.label || highlight.name}</p>
                    {selected && (
                      <div className="absolute top-1 right-1">
                        <Icon name="SelectFilled" className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </Button>
                );
              })}
            </div>

            {/* Selection Summary */}
            <div className="border-t pt-4">
               <p className="text-sm mb-2 font-medium">Selected for Profile ({modalHighlights.length})</p>
               <div className="flex flex-wrap gap-2 mb-6">
                  {modalHighlights.map((h, index) => (
                    <span key={index} className="text-xs px-2 py-1 bg-primary/10 rounded-full border border-primary/20">
                      {h.label || h.name}
                    </span>
                  ))}
               </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end gap-3 mt-4">
              <Button
                className="px-6 py-2 bg-gray gray-button rounded-lg"
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                className="px-10 py-2 bg-primary white-text rounded-lg font-bold shadow-lg flex items-center justify-center gap-2"
                onClick={handleApplyChanges}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KeyHighlights;
