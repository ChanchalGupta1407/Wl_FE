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
    if (keyHighlights && Array.isArray(keyHighlights)) {
      setHighlights(keyHighlights);
    }
  }, [keyHighlights]);

  const isSelected = (highlight) => {
    return highlights.some(
      (h) =>
        (h._id && (h._id === highlight._id || h._id === highlight.id)) ||
        (h.id && (h.id === highlight._id || h.id === highlight.id)),
    );
  };

  // Add custom highlight
  const handleAddCustomHighlight = async () => {
    if (!customHighlight.trim()) {
      toastService.error('Please enter a name for your custom highlight');
      return;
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

      const newHighlights = [...highlights, newCustomHighlight];
      setHighlights(newHighlights);
      if (onUpdate) await onUpdate(newHighlights);

      setCustomHighlight('');
      toastService.success('Custom highlight added successfully!');
      refetchAllMasterData();
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toastService.error('Failed to add custom highlight');
    }
  };

  // Select admin highlight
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

      const newHighlights = [...highlights, newHighlight];
      setHighlights(newHighlights);

      if (onUpdate) await onUpdate(newHighlights);

      refetchAllMasterData();
      setIsModalOpen(false);
    } catch (err) {
      console.error('Failed to select admin highlight:', err);
      toastService.error('Failed to select admin highlight');
    }
  };

  // Remove highlight
  const handleRemoveHighlight = (highlight) => {
    try {
      const newHighlights = highlights.filter(
        (h) => h._id !== highlight._id && h.id !== highlight.id,
      );
      setHighlights(newHighlights);

      if (onUpdate) {
        onUpdate(newHighlights);
      }

      toastService.success('Highlight removed successfully');
    } catch (err) {
      console.error('Failed to remove highlight:', err);
      toastService.error('Failed to remove highlight');
    }
  };

  const handleDoneClick = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="mb-10">
      <label className="text-sm font-medium text-gray-600 mb-4 block">Key Highlights</label>

      {/* Display Current Highlights */}
      <div className="mb-4 flex flex-wrap gap-3">
        {highlights.length > 0 ? (
          highlights.map((highlight) => (
            <div
              key={highlight._id || highlight.id}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-blue-100 text-blue-800 shadow-sm"
            >
              <Icon name="StarFilled" className="w-6 h-6" />
              <span className="text-sm font-medium">{highlight.label || highlight.name}</span>
              <Button
                onClick={() => handleRemoveHighlight(highlight)}
                className="ml-1 p-1 rounded-full hover:bg-white/50 transition-colors"
                title="Remove highlight"
              >
                <Icon name="Close" className="w-6 h-6" />
              </Button>
            </div>
          ))
        ) : (
          <p className="text-gray-500 italic">No highlights added yet.</p>
        )}
      </div>

      {/* Add Highlight Button */}
      <Button
        type="button"
        onClick={() => setIsModalOpen(true)}
        bgColor="bg-gradient-to-b from-emerald-600 to-emerald-700"
        textColor="white-text"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg shadow-md transition-all duration-200"
        title="Add Highlights"
      >
        Add Highlights
      </Button>

      {/* Add Highlight Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto border-t-4 border-green-600">
            <Button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-500 text-2xl transition-colors"
              title="Close"
            >
              ✕
            </Button>

            <h2 className="text-2xl font-bold mb-6 text-green-700 text-center">
              Add Key Highlights
            </h2>

            {/* Custom Highlight Input */}
            <div className="mb-8 bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-gray-700">Create Custom Highlight</h3>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={customHighlight}
                  onChange={(e) => setCustomHighlight(e.target.value)}
                  placeholder="Enter your custom highlight..."
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCustomHighlight()}
                />
                <Button
                  type="button"
                  onClick={handleAddCustomHighlight}
                  disabled={!customHighlight.trim()}
                  bgColor="bg-green-600 hover:bg-green-700"
                  textColor="white-text"
                  className="px-6 py-3 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  title="Add custom highlight"
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Admin Highlights */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">
                Select from Admin Highlights
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {availableAdminHighlights.map((highlight) => {
                  const selected = isSelected(highlight);

                  return (
                    <Button
                      key={highlight.id || highlight._id}
                      type="button"
                      onClick={() => !selected && handleSelectAdmin(highlight)}
                      disabled={selected}
                      className={`p-4 border-2 rounded-xl text-center transition-all duration-200 ${
                        selected
                          ? 'bg-gray-100 border-gray-300 opacity-60'
                          : 'bg-white border-gray-200 hover:border-blue-400 hover:shadow-md'
                      }`}
                      title={selected ? 'Already added' : `Select ${highlight.label || highlight.name}`}
                    >
                      <div className="w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center bg-gray-100">
                        <Icon name={highlight.icon || 'Star'} size={24} />
                      </div>
                      <p
                        className={`text-sm font-medium ${
                          selected ? 'text-gray-500' : 'text-gray-700'
                        }`}
                      >
                        {highlight.label || highlight.name}
                      </p>
                      {selected && <p className="text-xs text-gray-400 mt-1">Already added</p>}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end mt-8">
              <Button
                type="button"
                onClick={handleDoneClick}
                bgColor="bg-green-600 hover:bg-green-700"
                textColor="white-text"
                className="px-6 py-3 rounded-lg transition-all duration-200"
                title="Done"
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