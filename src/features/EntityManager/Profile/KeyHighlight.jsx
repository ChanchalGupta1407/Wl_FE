import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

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
  const [previewImage, setPreviewImage] = useState(null);

  const { data: allMasterDataResponse } = useGetAllMasterDataQuery();
  const allMasterData = allMasterDataResponse?.data?.masterData || [];
  const availableAdminHighlights = allMasterData.filter((item) => item.type === 'Highlight');

  const [uploadFile] = useUploadFileMutation();
  const [updateEntityDetails, { isLoading: isSaving }] = useUpdateEntityDetailsMutation();

  const draftKey = `keyHighlights_draft_${entityId}`;

  useEffect(() => {
    if (Array.isArray(keyHighlights)) setHighlights(keyHighlights);
  }, [keyHighlights]);

  useEffect(() => {
    if (isModalOpen) {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        try {
          setModalHighlights(JSON.parse(savedDraft));
          toastService.success('Recovered unsaved highlight changes');
        } catch {
          setModalHighlights([...highlights]);
        }
      } else {
        setModalHighlights([...highlights]);
      }
    }
  }, [isModalOpen]);

  useEffect(() => {
    if (isModalOpen && modalHighlights.length > 0) {
      localStorage.setItem(draftKey, JSON.stringify(modalHighlights));
    }
  }, [modalHighlights, isModalOpen]);

  const getId = (h) => h?._id || h?.id;
  const isSelectedInModal = (highlight) => modalHighlights.some((h) => getId(h) === getId(highlight));

  const handleAddCustomHighlight = async () => {
    if (!customHighlight.trim()) return toastService.error('Please enter a name for your custom highlight');
    if (isSubmitting) return;
    try {
      setIsSubmitting(true);
      let imageUrl = null;
      if (customImage) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
        if (!allowedTypes.includes(customImage.type)) return toastService.error('Only JPG, PNG, WebP images are allowed');
        if (customImage.size > 2 * 1024 * 1024) return toastService.error('Image size must be less than 2MB');
        const formData = new FormData();
        formData.append('file', customImage);
        const uploadRes = await uploadFile(formData).unwrap();
        imageUrl = uploadRes?.data?.fileUrl || uploadRes?.fileUrl;
      }
      const newHighlight = {
        _id: `custom-${Date.now()}`,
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
      toastService.success('Custom highlight added!');
    } catch {
      toastService.error('Failed to upload image');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleAdminInModal = (highlight) => {
    if (isSelectedInModal(highlight)) {
      setModalHighlights((prev) => prev.filter((h) => getId(h) !== getId(highlight)));
    } else {
      setModalHighlights((prev) => [
        ...prev,
        {
          _id: getId(highlight),
          name: highlight.label || highlight.name,
          label: highlight.label || highlight.name,
          icon: highlight.icon,
          color: highlight.color,
          image: highlight.image || null,
          isCustom: false,
        },
      ]);
    }
  };

  const handleApplyChanges = async () => {
    try {
      await updateEntityDetails({ entityID: entityId, body: { keyHighlights: modalHighlights } }).unwrap();
      setHighlights(modalHighlights);
      onUpdate?.(modalHighlights);
      localStorage.removeItem(draftKey);
      setIsModalOpen(false);
      toastService.success('Highlights saved successfully!');
    } catch {
      toastService.error('Failed to save highlights.');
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
    try {
      await updateEntityDetails({ entityID: entityId, body: { keyHighlights: updated } }).unwrap();
      setHighlights(updated);
      onUpdate?.(updated);
      toastService.success('Highlight removed');
    } catch {
      toastService.error('Failed to remove highlight');
    }
  };

  return (
    <div className="mb-10 w-full">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <label className="text-sm font-semibold text-gray-700 tracking-wide uppercase">
          Key Highlights
        </label>
        {highlights.length > 0 && (
          <span className="text-xs text-gray-400 font-medium">
            {highlights.length} selected
          </span>
        )}
      </div>

      {/* Selected Highlights */}
      {highlights.length > 0 ? (
        <div className="flex flex-wrap gap-2 mb-4">
          {highlights.map((highlight) => (
            <div
              key={getId(highlight)}
              className="group flex items-center gap-2 pl-2 pr-1 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200"
            >
              {/* Icon / Image */}
              <div className="w-7 h-7 rounded-full bg-[#0d9488]/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                {highlight.image ? (
                  <img
                    src={highlight.image}
                    alt={highlight.label}
                    onClick={() => setPreviewImage(highlight.image)}
                    className="w-full h-full object-cover cursor-pointer"
                  />
                ) : (
                  <Icon name="StarFilled" className="w-4 h-4 text-[#0d9488]" />
                )}
              </div>

              {/* Label */}
              <span className="text-sm font-medium text-gray-700 leading-none">
                {highlight.label || highlight.name}
              </span>

              {/* Remove Button */}
              <button
                onClick={() => handleRemoveHighlight(highlight)}
                className="w-5 h-5 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-400 transition-all duration-150 ml-0.5"
                title="Remove"
              >
                <Icon name="Close" className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-4 p-3 rounded-xl border border-dashed border-gray-200 bg-gray-50">
          <Icon name="Star" className="w-4 h-4 text-gray-300" />
          <p className="text-sm text-gray-400">No highlights added yet</p>
        </div>
      )}

      {/* Add Button */}
      <Button
        onClick={() => setIsModalOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#0d9488] text-white rounded-lg hover:bg-[#0d9488]/90 shadow-sm hover:shadow-md transition-all duration-200"
      >
        <Icon name="PlusWhite" className="w-4 h-4" />
        Add Highlights
      </Button>

      {/* IMAGE PREVIEW MODAL */}
      {previewImage && createPortal(
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <button
            onClick={() => setPreviewImage(null)}
            className="fixed top-5 right-6 w-9 h-9 flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
          >
            <Icon name="Close" className="w-5 h-5" />
          </button>
          <img
            src={previewImage}
            alt="Preview"
            className="max-h-[80vh] max-w-full object-contain rounded-2xl shadow-2xl"
            onClick={() => setPreviewImage(null)}
          />
        </div>,
        document.body
      )}

      {/* ADD HIGHLIGHTS MODAL */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-800">Add Key Highlights</h2>
              <button
                onClick={handleCancel}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              >
                <Icon name="Close" className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">

              {/* Custom Highlight */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Add a Custom Highlight</h3>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={customHighlight}
                    onChange={(e) => setCustomHighlight(e.target.value)}
                    placeholder="e.g. Pet Friendly, Pool, Library…"
                    className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCustomHighlight()}
                  />

                  <label className="cursor-pointer flex items-center gap-2 px-4 py-2.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition whitespace-nowrap">
                    <Icon name="Upload" className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">
                      {customImage ? customImage.name.slice(0, 12) + '…' : 'Upload Icon'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCustomImage(e.target.files[0])}
                      className="hidden"
                    />
                  </label>

                  <Button
                    onClick={handleAddCustomHighlight}
                    disabled={isSubmitting}
                    className="px-5 py-2.5 text-sm font-semibold bg-[#0d9488] text-white rounded-lg hover:bg-[#0d9488]/90 transition whitespace-nowrap disabled:opacity-60"
                  >
                    {isSubmitting ? 'Adding…' : '+ Add'}
                  </Button>
                </div>
              </div>

              {/* Recommended Highlights */}
              {availableAdminHighlights.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Select from Recommended</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {availableAdminHighlights.map((highlight) => {
                      const selected = isSelectedInModal(highlight);
                      return (
                        <button
                          key={getId(highlight)}
                          onClick={() => handleToggleAdminInModal(highlight)}
                          className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border text-center transition-all duration-200
                            ${selected
                              ? 'border-primary bg-[#0d9488]/5 ring-2 ring-primary/20'
                              : 'border-gray-200 bg-white hover:border-primary/40 hover:bg-gray-50'
                            }`}
                        >
                          {/* Checkmark */}
                          {selected && (
                            <span className="absolute top-2 right-2 w-5 h-5 bg-[#0d9488] rounded-full flex items-center justify-center">
                              <Icon name="Check" className="w-3 h-3 text-white" />
                            </span>
                          )}

                          <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                            {highlight.image ? (
                              <img src={highlight.image} className="w-full h-full object-cover" alt={highlight.label} />
                            ) : (
                              <Icon name={highlight.icon || 'Star'} className={`w-6 h-6 ${selected ? 'text-[#0d9488]' : 'text-gray-400'}`} />
                            )}
                          </div>

                          <p className={`text-xs font-medium leading-tight ${selected ? 'text-[#0d9488]' : 'text-gray-600'}`}>
                            {highlight.label || highlight.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selection Summary */}
              {modalHighlights.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Selected ({modalHighlights.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {modalHighlights.map((h, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-[#0d9488]/10 text-[#0d9488] rounded-full font-medium"
                      >
                        <Icon name="StarFilled" className="w-3 h-3" />
                        {h.label || h.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <Button
                onClick={handleCancel}
                disabled={isSaving}
                className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </Button>
              <Button
                onClick={handleApplyChanges}
                disabled={isSaving}
                className="px-6 py-2.5 text-sm font-semibold bg-[#0d9488] text-white rounded-lg hover:bg-[#0d9488]/90 shadow-sm hover:shadow-md transition disabled:opacity-60 flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default KeyHighlights;