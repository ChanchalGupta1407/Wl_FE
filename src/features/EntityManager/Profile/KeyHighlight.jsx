import React, { useState, useEffect } from 'react';

import {
  useSelectAdminHighlightMutation,
  useAddCustomHighlightMutation,
  useGetAllMasterDataQuery,
} from '@services/adminApi';
import { useUploadFileMutation } from '@/store/services/api';

import Button from '../../../components/common/Button';
import toastService from '../../../utils/toastService';
import Icon from '../../../components/Icon/Icon';

const KeyHighlights = ({ entityId, keyHighlights = [], onUpdate }) => {
  const [highlights, setHighlights] = useState([]);
  const [customHighlight, setCustomHighlight] = useState('');
  const [customImage, setCustomImage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Image preview state
  const [previewImage, setPreviewImage] = useState(null);

  const { data: allMasterDataResponse, refetch: refetchAllMasterData } = useGetAllMasterDataQuery();

  const allMasterData = allMasterDataResponse?.data?.masterData || [];
  const availableAdminHighlights = allMasterData.filter((item) => item.type === 'Highlight');

  const [selectAdminHighlight] = useSelectAdminHighlightMutation();
  const [addCustomHighlight] = useAddCustomHighlightMutation();
  const [uploadFile] = useUploadFileMutation();

  useEffect(() => {
    if (Array.isArray(keyHighlights)) {
      setHighlights(keyHighlights);
    }
  }, [keyHighlights]);

  const getId = (h) => h?._id || h?.id;

  const isSelected = (highlight) => highlights.some((h) => getId(h) === getId(highlight));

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

      const payload = {
        entityId,
        name: customHighlight.trim(),
        icon: 'Star',
        color: '#000000',
        image: imageUrl,
      };

      const response = await addCustomHighlight(payload).unwrap();

      const updatedEntity = response?.data;
      const savedHighlight = updatedEntity?.keyHighlights?.[updatedEntity.keyHighlights.length - 1];

      const newHighlight = {
        _id: savedHighlight?._id,
        name: savedHighlight?.name || customHighlight.trim(),
        label: savedHighlight?.label || customHighlight.trim(),
        icon: 'Star',
        color: '#000000',
        image: imageUrl,
        isCustom: true,
      };

      const updated = [...highlights, newHighlight];
      setHighlights(updated);
      onUpdate?.(updated);

      setCustomHighlight('');
      setCustomImage(null);
      setIsModalOpen(false);
      refetchAllMasterData();

      toastService.success('Custom highlight added successfully!');
    } catch {
      toastService.error('Failed to add custom highlight');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectAdmin = async (highlight) => {
    try {
      await selectAdminHighlight({
        entityId,
        adminHighlightId: getId(highlight),
        userId: entityId,
      }).unwrap();

      const newHighlight = {
        _id: getId(highlight),
        name: highlight.label || highlight.name,
        label: highlight.label || highlight.name,
        icon: highlight.icon,
        color: highlight.color,
        image: highlight.image || null,
        isCustom: false,
      };

      const updated = [...highlights, newHighlight];
      setHighlights(updated);
      onUpdate?.(updated);

      refetchAllMasterData();
      setIsModalOpen(false);
    } catch {
      toastService.error('Failed to select admin highlight');
    }
  };
  const handleRemoveHighlight = (highlight) => {
    const updated = highlights.filter((h) => getId(h) !== getId(highlight));
    setHighlights(updated);
    onUpdate?.(updated);
    toastService.success('Highlight removed successfully');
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
              className="ml-1 p-1 rounded-full"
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
          {/* ❌ CLOSE ICON (TOP RIGHT) */}
          <button
            onClick={() => setPreviewImage(null)}
            className="
        fixed top-5 right-6 
        text-white text-4xl 
        font-light
        hover:opacity-80 
        transition
        z-[1000]
      "
            aria-label="Close preview"
          >
            ×
          </button>

          {/* IMAGE + CLOSE BUTTON */}
          <div
            className="w-full h-full flex flex-col items-center justify-center px-4"
            onClick={() => setPreviewImage(null)}
          >
            <img
              src={previewImage}
              alt="Preview"
              onClick={(e) => e.stopPropagation()}
              className="
          max-h-[75vh] 
          w-auto 
          object-contain 
          rounded-2xl 
          shadow-[0_20px_60px_rgba(0,0,0,0.6)]
        "
            />

            {/* ✅ SAME CLOSE BUTTON AS UI */}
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
          <div className="white-bg w-full max-w-4xl rounded-lg p-6 relative border border-primary">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-2xl"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold mb-6 text-center">Add Key Highlights</h2>

            {/* Custom */}
            <div className="mb-6">
              <input
                type="text"
                value={customHighlight}
                onChange={(e) => setCustomHighlight(e.target.value)}
                placeholder="Custom highlight"
                className="w-full p-3 border rounded mb-3"
              />

              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCustomImage(e.target.files[0])}
                className="mb-3"
              />

              <Button
                onClick={handleAddCustomHighlight}
                className="bg-primary white-text px-6 py-2 rounded-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Adding...' : 'Add Custom'}
              </Button>
            </div>

            {/* ADMIN HIGHLIGHTS */}
            <h3 className="font-semibold mb-4">Admin Highlights</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {availableAdminHighlights.map((highlight) => {
                const selected = isSelected(highlight);

                return (
                  <Button
                    key={getId(highlight)}
                    disabled={selected}
                    onClick={() => handleSelectAdmin(highlight)}
                    className={`p-4 rounded-xl border ${selected ? 'opacity-50' : ''}`}
                  >
                    <div className="w-12 h-12 mx-auto mb-2 rounded-full overflow-hidden bg-gray">
                      {highlight.image ? (
                        <img src={highlight.image} className="w-full h-full object-cover" />
                      ) : (
                        <Icon name={highlight.icon || 'Star'} />
                      )}
                    </div>
                    <p className="text-sm">{highlight.label || highlight.name}</p>
                  </Button>
                );
              })}
            </div>

            {/* Done Button */}
            <div className="flex justify-end mt-8">
              <Button
                className="px-6 py-1.5 bg-primary white-text rounded-lg"
                onClick={() => setIsModalOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KeyHighlights;
