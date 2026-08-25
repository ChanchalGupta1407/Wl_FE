import React, { useState, useCallback } from 'react';
import {
  IoClose,
  IoCloudUploadOutline,
  IoWarning,
  IoCheckmarkCircle,
  IoSwapHorizontal,
} from 'react-icons/io5';
import { MdAutoFixHigh } from 'react-icons/md';
import { FiAlertTriangle, FiCheckCircle, FiCopy } from 'react-icons/fi';
import toastService from '../../../utils/toastService';
import {
  useUploadAndExtractMenuMutation,
  useBulkCreateMenuItemsMutation,
  useCheckMenuDuplicatesMutation,
} from '@services/foodOrderApi';
import { useEditMenuItemMutation } from '@services/entityManagerApi';

const FOOD_TYPE_OPTIONS = [
  { value: 'veg', label: 'Veg', color: '#22c55e' },
  { value: 'non-veg', label: 'Non-Veg', color: '#ef4444' },
  { value: 'egg', label: 'Egg', color: '#f59e0b' },
  { value: 'vegan', label: 'Vegan', color: '#10b981' },
];

const MenuUploadModal = ({ isOpen, onClose, entityId }) => {
  const [file, setFile] = useState(null);
  const [step, setStep] = useState('upload'); // upload | review | dedup
  const [extractedItems, setExtractedItems] = useState([]);
  const [dedupResult, setDedupResult] = useState(null); // { newItems, duplicates, similar }
  const [dedupDecisions, setDedupDecisions] = useState({}); // idx -> 'skip' | 'update' | 'create'

  const [uploadExtract, { isLoading: isExtracting }] = useUploadAndExtractMenuMutation();
  const [bulkCreate, { isLoading: isSaving }] = useBulkCreateMenuItemsMutation();
  const [checkDuplicates, { isLoading: isCheckingDupes }] = useCheckMenuDuplicatesMutation();
  const [editMenuItem] = useEditMenuItemMutation();

  const handleFileChange = useCallback((e) => {
    const selected = e.target.files[0];
    if (selected) {
      const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
      if (!allowed.includes(selected.type)) {
        toastService.error('Please upload a JPEG, PNG, WebP image or PDF');
        return;
      }

      // Check file size before uploading — AWS AI model strictly rejects payloads above exactly 4.5 MB (4,500,000 bytes)
      const MAX_SIZE = 4500000; // Exactly 4.5 MB in decimal
      if (selected.size > MAX_SIZE) {
        const fileMB = (selected.size / 1000 / 1000).toFixed(2);
        const fileType = selected.type === 'application/pdf' ? 'PDF' : 'image';
        toastService.error(
          `The uploaded file is too large (${fileMB} MB). Please upload a ${fileType} strictly smaller than 4.5 MB. Tip: Try compressing your ${fileType} before uploading.`
        );
        return;
      }

      setFile(selected);
    }
  }, []);


  const handleExtract = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('menuFile', file);

    try {
      const result = await uploadExtract(formData).unwrap();
      const items = (result?.extractedItems || []).map((item, idx) => ({
        ...item,
        selected: true,
        _extractedIndex: idx,
      }));
      setExtractedItems(items);
      setStep('review');
    } catch (err) {
      // Show the exact error message from the backend if available
      const msg =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        'Failed to extract menu items. Please try again.';
      toastService.error(msg);
    }
  };

  const handleCheckDuplicates = async () => {
    const selectedItems = extractedItems.filter((i) => i.selected);
    if (selectedItems.length === 0) {
      toastService.error('No items selected');
      return;
    }

    try {
      const result = await checkDuplicates({ items: selectedItems, entityId }).unwrap();
      setDedupResult(result);

      // Auto-set decisions
      const decisions = {};
      (result.duplicates || []).forEach((d) => {
        decisions[d.extractedIndex] = 'skip';
      });
      (result.similar || []).forEach((s) => {
        decisions[s.extractedIndex] = 'skip';
      }); // default skip, user can change
      setDedupDecisions(decisions);

      if (result.duplicates?.length > 0 || result.similar?.length > 0) {
        setStep('dedup');
      } else {
        // No duplicates, proceed directly to save
        await handleSave(selectedItems);
      }
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to check duplicates');
    }
  };

  const handleSave = async (itemsToSave) => {
    const items = (itemsToSave || extractedItems.filter((i) => i.selected)).map(
      ({ name, description, price, category, foodType, image }) => ({
        name,
        description: description || '',
        price: parseFloat(price) || 0,
        category: category || 'Other',
        foodType: foodType || 'veg',
        image: image || null,
        buyingCategory: 'Other',
      }),
    );

    try {
      await bulkCreate({ items, entityId }).unwrap();
      toastService.success(`${items.length} items saved to menu`);
      handleClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to save items');
    }
  };

  const handleDedupSave = async () => {
    if (!dedupResult) return;

    // 1. Collect truly new items (from newItems array)
    const newItems = (dedupResult.newItems || []).map(
      ({ name, description, price, category, foodType, customizations, image }) => ({
        name,
        description: description || '',
        price: parseFloat(price) || 0,
        category: category || 'Other',
        foodType: foodType || 'veg',
        image: image || null,
        buyingCategory: 'Other',
        customizations: customizations || [],
      }),
    );

    // 2. Handle items the user chose to "create" despite being duplicates/similar
    const createFromDupes = [];
    const updateFromSimilar = [];

    [...(dedupResult.duplicates || []), ...(dedupResult.similar || [])].forEach((item) => {
      const decision = dedupDecisions[item.extractedIndex];
      if (decision === 'create') {
        createFromDupes.push({
          name: item.extracted.name,
          description: item.extracted.description || '',
          price: parseFloat(item.extracted.price) || 0,
          category: item.extracted.category || 'Other',
          foodType: item.extracted.foodType || 'veg',
          image: item.extracted.image || null,
          buyingCategory: 'Other',
          customizations: item.extracted.customizations || [],
        });
      } else if (decision === 'update') {
        updateFromSimilar.push({
          id: item.existing._id,
          name: item.extracted.name,
          description: item.extracted.description || item.existing.description || '',
          price: parseFloat(item.extracted.price) || item.existing.price,
          category: item.extracted.category || item.existing.category,
          foodType: item.extracted.foodType || item.existing.foodType,
          image: item.extracted.image || item.existing.image || null,
          customizations: item.extracted.customizations || item.existing.customizations || [],
        });
      }
    });

    try {
      // Bulk create new items + force-created items
      const allNewItems = [...newItems, ...createFromDupes];
      if (allNewItems.length > 0) {
        await bulkCreate({ items: allNewItems, entityId }).unwrap();
      }

      // Update existing items
      for (const update of updateFromSimilar) {
        await editMenuItem(update).unwrap();
      }

      const total = allNewItems.length + updateFromSimilar.length;
      toastService.success(
        `${allNewItems.length} new items added${updateFromSimilar.length > 0 ? `, ${updateFromSimilar.length} items updated` : ''}`,
      );
      handleClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to save items');
    }
  };

  const handleClose = () => {
    setFile(null);
    setStep('upload');
    setExtractedItems([]);
    setDedupResult(null);
    setDedupDecisions({});
    onClose();
  };

  const toggleItem = (index) => {
    setExtractedItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, selected: !item.selected } : item)),
    );
  };

  const updateItem = (index, field, value) => {
    setExtractedItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-md animate-fadeIn cursor-pointer"
      onClick={handleClose}
    >
      <div 
        className="bg-white/90 backdrop-blur-3xl border border-white/60 rounded-[32px] shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col cursor-pointer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-3 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#0d9488] rounded-xl text-white">
              <MdAutoFixHigh size={22} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                {step === 'upload'
                  ? 'AI Menu Extraction'
                  : step === 'review'
                    ? 'Review Extracted Items'
                    : 'Duplicate Check'}
              </h3>
              <p className="text-xs text-gray-400">
                {step === 'upload'
                  ? 'Upload a menu image or PDF'
                  : step === 'review'
                    ? 'Verify and select items to save'
                    : 'Resolve duplicate items'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition"
          >
            <IoClose size={22} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {/* Upload Step */}
          {step === 'upload' && (
            <div className="flex flex-col items-center gap-6">
              <label
                className={`w-full border-2 border-dashed rounded-2xl p-12 flex flex-col items-center gap-4 cursor-pointer transition-all ${
                  file
                    ? 'border-[#20B08E] bg-[#20B08E]/5'
                    : 'border-gray-200 hover:border-[#20B08E]/50 hover:bg-gray-50'
                }`}
              >
                <IoCloudUploadOutline
                  size={48}
                  className={file ? 'text-[#20B08E]' : 'text-gray-300'}
                />
                <div className="text-center">
                  <p className="font-medium text-gray-700">
                    {file ? file.name : 'Drop your menu file here'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Supports JPEG, PNG, WebP, and PDF</p>
                </div>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <button
                onClick={handleExtract}
                disabled={!file || isExtracting}
                className="w-52 py-2 px-6 bg-[#0d9488] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-200"
              >
                {isExtracting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Extracting with AI...
                  </span>
                ) : (
                  'Extract Menu Items'
                )}
              </button>
            </div>
          )}

          {/* Review Step */}
          {step === 'review' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500">
                  {extractedItems.filter((i) => i.selected).length} of {extractedItems.length} items
                  selected
                </p>
                <button
                  onClick={() => setStep('upload')}
                  className="text-sm text-gray-400 hover:text-gray-600 transition"
                >
                  ← Back to Upload
                </button>
              </div>

              {extractedItems.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border transition-all ${
                    item.selected
                      ? 'border-[#20B08E]/30 bg-[#20B08E]/5'
                      : 'border-gray-100 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={() => toggleItem(idx)}
                      className="mt-1 rounded accent-[#20B08E] shrink-0"
                    />
                    
                    {item.image && (
                      <div className="w-16 h-16 shrink-0 bg-white rounded-lg border border-gray-200 p-2 flex items-center justify-center overflow-hidden bg-slate-50">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-contain filter drop-shadow-sm" 
                        />
                      </div>
                    )}

                    <div className="flex-1 grid grid-cols-2 gap-3">
                      <input
                        value={item.name}
                        onChange={(e) => updateItem(idx, 'name', e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                        placeholder="Name"
                      />
                      <input
                        value={item.price}
                        onChange={(e) => updateItem(idx, 'price', e.target.value)}
                        type="number"
                        className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                        placeholder="Price"
                      />
                      <input
                        value={item.category || ''}
                        onChange={(e) => updateItem(idx, 'category', e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                        placeholder="Category"
                      />
                      <select
                        value={item.foodType || 'veg'}
                        onChange={(e) => updateItem(idx, 'foodType', e.target.value)}
                        className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                      >
                        {FOOD_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        value={item.description || ''}
                        onChange={(e) => updateItem(idx, 'description', e.target.value)}
                        className="col-span-2 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
                        placeholder="Description (optional)"
                      />
                      {item.customizations?.length > 0 && (
                        <div className="col-span-2 flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-100 rounded-lg">
                          <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">
                            AI Found {item.customizations.length} Customization Group(s)
                          </span>
                          <span className="text-[10px] text-teal-400">
                            (Will be saved automatically)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Dedup Step */}
          {step === 'dedup' && dedupResult && (
            <div className="space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 bg-green-50 rounded-xl border border-green-200/50 text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {dedupResult.summary?.new || 0}
                  </p>
                  <p className="text-xs text-green-700 mt-1">New Items</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200/50 text-center">
                  <p className="text-2xl font-bold text-amber-600">
                    {dedupResult.summary?.similar || 0}
                  </p>
                  <p className="text-xs text-amber-700 mt-1">Similar Matches</p>
                </div>
                <div className="p-4 bg-red-50 rounded-xl border border-red-200/50 text-center">
                  <p className="text-2xl font-bold text-red-600">
                    {dedupResult.summary?.duplicates || 0}
                  </p>
                  <p className="text-xs text-red-700 mt-1">Exact Duplicates</p>
                </div>
              </div>

              {/* New items (auto-approved) */}
              {dedupResult.newItems?.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-green-700 mb-2">
                    <FiCheckCircle /> New Items (will be created)
                  </h4>
                  <div className="space-y-2">
                    {dedupResult.newItems.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-3 bg-green-50/50 rounded-lg border border-green-100"
                      >
                        <IoCheckmarkCircle className="text-green-500 flex-shrink-0" size={18} />
                        <span className="text-sm font-medium flex-1">{item.name}</span>
                        <span className="text-sm text-gray-500">₹{item.price}</span>
                        <span className="text-xs text-gray-400">{item.category}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Exact Duplicates */}
              {dedupResult.duplicates?.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-red-700 mb-2">
                    <FiCopy /> Exact Duplicates
                  </h4>
                  <div className="space-y-3">
                    {dedupResult.duplicates.map((dup) => (
                      <div
                        key={dup.extractedIndex}
                        className="p-4 bg-red-50/50 rounded-xl border border-red-100"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-800">
                              "{dup.extracted.name}"
                            </p>
                            <p className="text-xs text-gray-400">
                              Already exists: ₹{dup.existing.price} · {dup.existing.category}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() =>
                                setDedupDecisions((p) => ({ ...p, [dup.extractedIndex]: 'skip' }))
                              }
                              className={`px-3 py-1.5 text-xs rounded-lg transition ${
                                dedupDecisions[dup.extractedIndex] === 'skip' ||
                                !dedupDecisions[dup.extractedIndex]
                                  ? 'bg-gray-800 text-white'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              Skip
                            </button>
                            <button
                              onClick={() =>
                                setDedupDecisions((p) => ({ ...p, [dup.extractedIndex]: 'create' }))
                              }
                              className={`px-3 py-1.5 text-xs rounded-lg transition ${
                                dedupDecisions[dup.extractedIndex] === 'create'
                                  ? 'bg-green-600 text-white'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              Create Anyway
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Similar Matches */}
              {dedupResult.similar?.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-amber-700 mb-2">
                    <FiAlertTriangle /> Similar Items ({dedupResult.similar.length})
                  </h4>
                  <div className="space-y-3">
                    {dedupResult.similar.map((sim) => (
                      <div
                        key={sim.extractedIndex}
                        className="p-4 bg-amber-50/50 rounded-xl border border-amber-100"
                      >
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                                {sim.similarity}% match
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 text-xs">
                              <div className="p-2 bg-white rounded-lg">
                                <p className="text-[10px] font-semibold uppercase text-gray-400 mb-1">
                                  Extracted
                                </p>
                                <p className="font-medium text-gray-800">{sim.extracted.name}</p>
                                <p className="text-gray-500">
                                  ₹{sim.extracted.price} · {sim.extracted.category}
                                </p>
                              </div>
                              <div className="p-2 bg-white rounded-lg">
                                <p className="text-[10px] font-semibold uppercase text-gray-400 mb-1">
                                  Existing
                                </p>
                                <p className="font-medium text-gray-800">{sim.existing.name}</p>
                                <p className="text-gray-500">
                                  ₹{sim.existing.price} · {sim.existing.category}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() =>
                              setDedupDecisions((p) => ({ ...p, [sim.extractedIndex]: 'skip' }))
                            }
                            className={`px-3 py-1.5 text-xs rounded-lg transition ${
                              dedupDecisions[sim.extractedIndex] === 'skip' ||
                              !dedupDecisions[sim.extractedIndex]
                                ? 'bg-gray-800 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Skip
                          </button>
                          <button
                            onClick={() =>
                              setDedupDecisions((p) => ({ ...p, [sim.extractedIndex]: 'update' }))
                            }
                            className={`px-3 py-1.5 text-xs rounded-lg transition flex items-center gap-1 ${
                              dedupDecisions[sim.extractedIndex] === 'update'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            <IoSwapHorizontal size={14} /> Update Existing
                          </button>
                          <button
                            onClick={() =>
                              setDedupDecisions((p) => ({ ...p, [sim.extractedIndex]: 'create' }))
                            }
                            className={`px-3 py-1.5 text-xs rounded-lg transition ${
                              dedupDecisions[sim.extractedIndex] === 'create'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            Create New
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-5 border-t border-gray-100 bg-gray-50/50 flex items-center justify-end gap-3">
          {step === 'review' && (
            <>
              <span className="text-xs text-gray-400 mr-auto">
                {extractedItems.filter((i) => i.selected).length} items selected
              </span>
              <button
                onClick={handleClose}
                className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCheckDuplicates}
                disabled={
                  extractedItems.filter((i) => i.selected).length === 0 ||
                  isCheckingDupes ||
                  isSaving
                }
                className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#20B08E] to-[#128a6d] rounded-xl hover:from-[#1a9a7d] hover:to-[#0f7a5e] disabled:opacity-50 transition-all shadow-lg shadow-[#20B08E]/20"
              >
                {isCheckingDupes ? 'Checking...' : isSaving ? 'Saving...' : 'Save Items'}
              </button>
            </>
          )}
          {step === 'dedup' && (
            <>
              <button
                onClick={() => setStep('review')}
                className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition"
              >
                ← Back to Review
              </button>
              <button
                onClick={handleDedupSave}
                disabled={isSaving}
                className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#20B08E] to-[#128a6d] rounded-xl hover:from-[#1a9a7d] hover:to-[#0f7a5e] disabled:opacity-50 transition-all shadow-lg shadow-[#20B08E]/20"
              >
                {isSaving ? 'Saving...' : 'Confirm & Save'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuUploadModal;
