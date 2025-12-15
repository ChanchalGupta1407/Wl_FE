import React, { useState, useEffect } from 'react';

import {
  useSelectAdminHighlightMutation,
  useAddCustomHighlightMutation,
  useGetAllMasterDataQuery,
} from '@services/adminApi';

import Button from '../../../components/common/Button';
import toastService from '../../../utils/toastService';
import Icon from '../../../components/Icon/Icon';

const KeyHighlights = ({ entityId, keyHighlights, onUpdate }) => {
  const [highlights, setHighlights] = useState([]);
  const [customHighlight, setCustomHighlight] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: allMasterDataResponse, refetch: refetchAllMasterData } = useGetAllMasterDataQuery();
  const allMasterData = allMasterDataResponse?.data?.masterData || [];
  const availableAdminHighlights = allMasterData.filter((item) => item.type === 'Highlight');

  const [selectAdminHighlight] = useSelectAdminHighlightMutation();
  const [addCustomHighlight] = useAddCustomHighlightMutation();

  useEffect(() => {
    if (Array.isArray(keyHighlights)) {
      setHighlights(keyHighlights);
    }
  }, [keyHighlights]);

  const isSelected = (highlight) => {
    return highlights.some(
      (h) =>
        h._id === highlight._id ||
        h._id === highlight.id ||
        h.id === highlight._id ||
        h.id === highlight.id,
    );
  };

  const handleAddCustomHighlight = async () => {
    if (!customHighlight.trim()) {
      return toastService.error('Please enter a name for your custom highlight');
    }

    try {
      const payload = {
        entityId,
        name: customHighlight.trim(),
        icon: 'Star',
        color: '#000000',
      };

      const result = await addCustomHighlight(payload).unwrap();

      const newCustomHighlight = {
        _id: result._id,
        name: result.name || customHighlight.trim(),
        label: result.name || customHighlight.trim(),
        icon: result.icon || 'Star',
        color: result.color || '#000000',
        isCustom: true,
      };

      const updated = [...highlights, newCustomHighlight];
      setHighlights(updated);
      onUpdate?.(updated);

      setCustomHighlight('');
      refetchAllMasterData();
      setIsModalOpen(false);

      toastService.success('Custom highlight added successfully!');
    } catch (err) {
      toastService.error('Failed to add custom highlight');
    }
  };

  const handleSelectAdmin = async (highlight) => {
    try {
      const payload = {
        entityId,
        adminHighlightId: highlight._id || highlight.id,
        userId: entityId,
      };

      await selectAdminHighlight(payload).unwrap();

      const newHighlight = {
        _id: highlight._id || highlight.id,
        name: highlight.label || highlight.name,
        label: highlight.label || highlight.name,
        icon: highlight.icon,
        color: highlight.color,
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
    try {
      const updated = highlights.filter((h) => h._id !== highlight._id && h.id !== highlight.id);
      setHighlights(updated);
      onUpdate?.(updated);
      toastService.success('Highlight removed successfully');
    } catch {
      toastService.error('Failed to remove highlight');
    }
  };

  return (
    <div className="mb-10 w-full">
      <label className="text-sm font-medium text-gray block mb-4">Key Highlights</label>

      {/* CURRENT SELECTED HIGHLIGHTS */}
      <div className="flex flex-wrap gap-3 mb-4">
        {highlights.length > 0 ? (
          highlights.map((highlight) => (
            <div
              key={highlight._id || highlight.id}
              className="flex items-center gap-2 px-3 py-2 rounded-full border bg-gray text-teal-primary shadow-sm max-w-full"
            >
              <Icon name="StarFilled" className="w-5 h-5" />
              <span className="text-sm font-medium truncate max-w-[150px] sm:max-w-none">
                {highlight.label || highlight.name}
              </span>

              <Button
                onClick={() => handleRemoveHighlight(highlight)}
                className="ml-1 p-1 rounded-full hover:bg-white/70 transition-colors"
              >
                <Icon name="Close" className="w-5 h-5" />
              </Button>
            </div>
          ))
        ) : (
          <p className="text-gray italic">No highlights added yet.</p>
        )}
      </div>

      {/* Add Highlight Button */}
      <Button
        onClick={() => setIsModalOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary shadow-md"
      >
        Add Highlights
      </Button>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="white-bg w-full max-w-4xl rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray hover:text-[var(--color-red)] text-2xl"
            >
              ✕
            </button>

            {/* Header */}
            <h2 className="text-lg sm:text-2xl font-bold mb-6 text-teal-primary text-center">
              Add Key Highlights
            </h2>

            {/* Custom Highlight Section */}
            <div className="mb-8 bg-gray p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-gray">Create Custom Highlight</h3>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={customHighlight}
                  onChange={(e) => setCustomHighlight(e.target.value)}
                  placeholder="Enter custom highlight..."
                  className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-primary"
                />

                <Button
                  onClick={handleAddCustomHighlight}
                  disabled={!customHighlight.trim()}
                  className="px-6 py-1.5 rounded-lg bg-success hover:bg-[var(--color-hover-green)] white-text disabled:bg-gray disabled:cursor-not-allowed"
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Admin Highlights */}
            <h3 className="text-lg font-semibold mb-4 text-gray ml-5">
              Select from Admin Highlights
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {availableAdminHighlights.map((highlight) => {
                const selected = isSelected(highlight);

                return (
                  <Button
                    key={highlight.id || highlight._id}
                    disabled={selected}
                    onClick={() => !selected && handleSelectAdmin(highlight)}
                    className={`p-4 border-2 rounded-xl text-center transition-all ${
                      selected
                        ? 'bg-gray border-gray opacity-60'
                        : 'white-bg hover:border-primary hover:shadow-md'
                    }`}
                  >
                    <div className="w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center bg-gray">
                      <Icon name={highlight.icon || 'Star'} size={24} />
                    </div>

                    <p
                      className={`text-sm font-medium ${selected ? 'text-light-gray' : 'text-dark-gray'}`}
                    >
                      {highlight.label || highlight.name}
                    </p>

                    {selected && <p className="text-xs text-gray mt-1">Already added</p>}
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
