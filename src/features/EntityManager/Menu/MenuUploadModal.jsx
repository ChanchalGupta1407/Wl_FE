import React, { useState, useCallback } from 'react';
import { IoClose, IoCloudUploadOutline, IoCheckmarkCircle, IoTrash } from 'react-icons/io5';
import { FiEdit2 } from 'react-icons/fi';
import toastService from '../../../utils/toastService';
import { useUploadAndExtractMenuMutation, useBulkCreateMenuItemsMutation } from '@services/foodOrderApi';
import { useSelector } from 'react-redux';

const BUYING_CATEGORIES = [
  'Complementary Meals', 'Workleisure Combo Meals', 'Breakfast Meals',
  'Gym Freaks Meals', 'Foody Meals', 'Healthy Meals', 'Fresh Meals',
  'Jain Meals', 'Chai Sutta', 'Beer with Chakna', 'Friends Drinks',
  'Party Drinks', 'Other',
];

const MenuUploadModal = ({ onClose }) => {
  const [uploadAndExtract, { isLoading: isExtracting }] = useUploadAndExtractMenuMutation();
  const [bulkCreate, { isLoading: isSaving }] = useBulkCreateMenuItemsMutation();
  const entityId = useSelector((s) => s?.entities?.currentEntityId || s?.auth?.user?.entityId || s?.auth?.user?.entity_id || s?.auth?.entity_id);

  const [step, setStep] = useState('upload'); // 'upload' | 'review'
  const [extractedItems, setExtractedItems] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      toastService.error('Please upload a JPEG, PNG, WebP image or PDF');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('menuFile', file);
      const result = await uploadAndExtract(formData).unwrap();
      const items = result?.extractedItems || [];
      if (items.length === 0) {
        toastService.warning('No items could be extracted. Try a clearer image.');
        return;
      }
      setExtractedItems(items.map((item, i) => ({ ...item, _tempId: i, selected: true })));
      setStep('review');
      toastService.success(`Extracted ${items.length} items`);
    } catch (err) {
      toastService.error(err?.data?.message || 'Menu extraction failed');
    }
  }, [uploadAndExtract]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const updateItem = (idx, field, value) => {
    setExtractedItems((prev) => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  };

  const toggleItem = (idx) => {
    setExtractedItems((prev) => prev.map((item, i) => i === idx ? { ...item, selected: !item.selected } : item));
  };

  const removeItem = (idx) => {
    setExtractedItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleBulkSave = async () => {
    const selectedItems = extractedItems.filter((item) => item.selected);
    if (selectedItems.length === 0) {
      toastService.error('No items selected to save');
      return;
    }

    try {
      const items = selectedItems.map(({ name, description, price, category, foodType }) => ({
        name, description: description || '', price: parseFloat(price) || 0,
        category: category || 'Other', foodType: foodType || 'veg',
        buyingCategory: 'Other',
      }));
      await bulkCreate({ items, entityId }).unwrap();
      toastService.success(`${items.length} items saved to menu`);
      onClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to save items');
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {step === 'upload' ? 'Upload Menu' : 'Review Extracted Items'}
            </h3>
            <p className="text-sm text-gray-500 mt-0.5">
              {step === 'upload'
                ? 'Upload a photo or PDF of your menu for AI extraction'
                : `${extractedItems.filter((i) => i.selected).length} of ${extractedItems.length} items selected`}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <IoClose size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'upload' ? (
            <div
              className={`border-2 border-dashed rounded-xl p-12 text-center transition ${
                dragActive ? 'border-[#20B08E] bg-[#20B08E]/5' : 'border-gray-300'
              } ${isExtracting ? 'opacity-50 pointer-events-none' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              {isExtracting ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-[#20B08E]/30 border-t-[#20B08E] rounded-full animate-spin" />
                  <p className="text-lg font-medium text-gray-700">Analyzing your menu...</p>
                  <p className="text-sm text-gray-400">AI is extracting items and prices</p>
                </div>
              ) : (
                <>
                  <IoCloudUploadOutline className="mx-auto text-5xl text-gray-400 mb-4" />
                  <p className="text-lg font-medium text-gray-700 mb-2">
                    Drag & drop your menu file here
                  </p>
                  <p className="text-sm text-gray-400 mb-6">Supports JPEG, PNG, WebP, PDF</p>
                  <label className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#20B08E] rounded-lg cursor-pointer hover:bg-[#1a9a7d] transition">
                    Choose File
                    <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => handleFile(e.target.files[0])} className="hidden" />
                  </label>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Header Row */}
              <div className="flex items-center gap-3 px-3 pb-2 border-b border-gray-200">
                <div className="w-[22px]" /> {/* Spacer for checkbox */}
                <div className="flex-1 grid grid-cols-12 gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <div className="col-span-4 pl-1">Name</div>
                  <div className="col-span-2 pl-1">Price</div>
                  <div className="col-span-3 pl-1">Category</div>
                  <div className="col-span-2 pl-1">Type</div>
                  <div className="col-span-1 border-r-0"></div>
                </div>
              </div>
              
              {extractedItems.map((item, idx) => (
                <div key={item._tempId} className={`flex items-start gap-3 p-3 rounded-lg border transition ${
                  item.selected ? 'border-[#20B08E]/30 bg-[#20B08E]/5' : 'border-gray-200 bg-gray-50 opacity-60'
                }`}>
                  <button onClick={() => toggleItem(idx)} className="mt-1 flex-shrink-0">
                    <IoCheckmarkCircle size={22} className={item.selected ? 'text-[#20B08E]' : 'text-gray-300'} />
                  </button>
                  <div className="flex-1 grid grid-cols-12 gap-2 items-center">
                    <input type="text" value={item.name} onChange={(e) => updateItem(idx, 'name', e.target.value)}
                      className="col-span-4 px-2 py-1 text-sm border border-gray-200 rounded bg-white" placeholder="Name" />
                    <input type="number" value={item.price} onChange={(e) => updateItem(idx, 'price', e.target.value)}
                      className="col-span-2 px-2 py-1 text-sm border border-gray-200 rounded bg-white" placeholder="Price" min="0" />
                    <input type="text" value={item.category || ''} onChange={(e) => updateItem(idx, 'category', e.target.value)}
                      className="col-span-3 px-2 py-1 text-sm border border-gray-200 rounded bg-white" placeholder="Category" />
                    <select value={item.foodType || 'veg'} onChange={(e) => updateItem(idx, 'foodType', e.target.value)}
                      className="col-span-2 px-2 py-1 text-sm border border-gray-200 rounded bg-white">
                      <option value="veg">Veg</option>
                      <option value="non-veg">Non-Veg</option>
                      <option value="egg">Egg</option>
                      <option value="vegan">Vegan</option>
                    </select>
                    <button onClick={() => removeItem(idx)} className="col-span-1 flex items-center justify-center text-gray-400 hover:text-red-500">
                      <IoTrash size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'review' && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50">
            <button onClick={() => setStep('upload')} className="text-sm text-gray-500 hover:text-gray-700">
              ← Upload another file
            </button>
            <button onClick={handleBulkSave} disabled={isSaving}
              className="px-6 py-2 text-sm font-medium text-white bg-[#20B08E] rounded-lg hover:bg-[#1a9a7d] transition disabled:opacity-50">
              {isSaving ? 'Saving...' : `Save ${extractedItems.filter((i) => i.selected).length} Items`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuUploadModal;
