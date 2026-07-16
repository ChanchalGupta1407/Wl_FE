import React, { useState, useEffect } from 'react';
import { IoClose, IoAdd, IoCloudUploadOutline, IoTime } from 'react-icons/io5';
import toastService from '../../../utils/toastService';
import { useSelector } from 'react-redux';
import {
  useAddMenuItemMutation,
  useEditMenuItemMutation,
  useUploadDocumentMutation,
  useGenerateMenuItemDescriptionMutation,
  useGenerateMenuItemImageMutation,
} from '@services/entityManagerApi';

const BUYING_CATEGORIES = [
  'Complementary Meals',
  'WorkLeisure Combo Meals',
  'Breakfast Meals',
  'Gym Freaks Meals',
  'Foody Meals',
  'Healthy Meals',
  'Fresh Meals',
  'Jain Meals',
  'Chai Sutta',
  'Beer with Chakna',
  'Friends Drinks',
  'Party Drinks',
  'Other',
];

const FOOD_TYPES = [
  { value: 'veg', label: 'Veg', color: '#22c55e' },
  { value: 'non-veg', label: 'Non-Veg', color: '#ef4444' },
  { value: 'egg', label: 'Egg', color: '#f59e0b' },
  { value: 'vegan', label: 'Vegan', color: '#10b981' },
];

const AddEditMenuModal = ({ isOpen, onClose, item = null, entityId: propEntityId }) => {
  const isEdit = !!item;
  const [addMenuItem, { isLoading: isAdding }] = useAddMenuItemMutation();
  const [editMenuItem, { isLoading: isEditing }] = useEditMenuItemMutation();
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();
  const [generateDescription, { isLoading: isGeneratingDesc }] =
    useGenerateMenuItemDescriptionMutation();
  const [generateImage, { isLoading: isGeneratingImg }] = useGenerateMenuItemImageMutation();
  const storeEntityId = useSelector(
    (s) =>
      s?.entities?.currentEntityId ||
      s?.currentUserData?.currentUser?.entity_id ||
      s?.currentUserData?.currentUser?.entityId ||
      s?.auth?.user?.entityId ||
      s?.auth?.user?.entity_id ||
      s?.auth?.entity_id,
  );
  
  const entityId = propEntityId || storeEntityId;

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    buyingCategory: 'Other',
    foodType: 'veg',
    preparationTime: 15,
    servingSize: '',
    isRecommended: false,
    tags: [],
    customizations: [],
    availableFromTime: '',
    availableToTime: '',
  });
  const [tagInput, setTagInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (item && isOpen) {
      setForm({
        name: item.name || '',
        description: item.description || '',
        price: item.price || '',
        category: item.category || '',
        buyingCategory: item.buyingCategory || 'Other',
        foodType: item.foodType || 'veg',
        preparationTime: item.preparationTime || 15,
        servingSize: item.servingSize || '',
        isRecommended: !!item.isRecommended,
        tags: item.tags || [],
        customizations: item.customizations || [],
        availableFromTime: item.availableFromTime || '',
        availableToTime: item.availableToTime || '',
      });
      setImagePreview(item.image || item.imageUrl || null);
    } else if (!isEdit && isOpen) {
      setForm({
        name: '',
        description: '',
        price: '',
        category: '',
        buyingCategory: 'Other',
        foodType: 'veg',
        preparationTime: 15,
        servingSize: '',
        isRecommended: false,
        tags: [],
        customizations: [],
        availableFromTime: '',
        availableToTime: '',
      });
      setImagePreview(null);
      setImageFile(null);
    }
  }, [item, isOpen, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
    }
  };

  const removeTag = (idx) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((_, i) => i !== idx) }));
  };

  const addCustomizationGroup = () => {
    setForm((prev) => ({
      ...prev,
      customizations: [
        ...prev.customizations,
        {
          name: '',
          isRequired: false,
          minSelections: 0,
          maxSelections: 1,
          options: [{ label: '', extraPrice: 0 }],
        },
      ],
    }));
  };

  const updateCustomization = (gIdx, field, value) => {
    setForm((prev) => {
      const custs = [...prev.customizations];
      custs[gIdx] = { ...custs[gIdx], [field]: value };
      return { ...prev, customizations: custs };
    });
  };

  const addOption = (gIdx) => {
    setForm((prev) => {
      const custs = [...prev.customizations];
      custs[gIdx] = {
        ...custs[gIdx],
        options: [...custs[gIdx].options, { label: '', extraPrice: 0 }],
      };
      return { ...prev, customizations: custs };
    });
  };

  const updateOption = (gIdx, oIdx, field, value) => {
    setForm((prev) => {
      const custs = [...prev.customizations];
      const opts = [...custs[gIdx].options];
      opts[oIdx] = { ...opts[oIdx], [field]: value };
      custs[gIdx] = { ...custs[gIdx], options: opts };
      return { ...prev, customizations: custs };
    });
  };

  const removeCustomization = (gIdx) => {
    setForm((prev) => ({
      ...prev,
      customizations: prev.customizations.filter((_, i) => i !== gIdx),
    }));
  };

  const removeOption = (gIdx, oIdx) => {
    setForm((prev) => {
      const custs = [...prev.customizations];
      const opts = custs[gIdx].options.filter((_, i) => i !== oIdx);
      custs[gIdx] = { ...custs[gIdx], options: opts };
      return { ...prev, customizations: custs };
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleGenerateDescription = async () => {
    if (!form.name) {
      toastService.error('Please enter an item name first to generate a description');
      return;
    }
    try {
      const result = await generateDescription({
        name: form.name,
        category: form.category || form.buyingCategory,
        foodType: form.foodType,
        tags: form.tags,
      }).unwrap();
      if (result?.description) {
        setForm((prev) => ({ ...prev, description: result.description }));
        toastService.success('Description generated successfully!');
      }
    } catch (err) {
      toastService.error('Failed to generate description via AI');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toastService.error('Please fill in required fields');
      return;
    }
    
    if (!entityId) {
      toastService.error('Entity context is missing. Please ensure you are logged into an entity account or an entity is selected.');
      return;
    }

    try {
      let finalImageUrl = imagePreview;
      if (imageFile) {
        const uploadResult = await uploadDocument({ file: imageFile }).unwrap();
        finalImageUrl = uploadResult?.fileUrl || uploadResult?.imageUrl || '';
      }

      const cleanCusts = form.customizations
        .filter((g) => g.name.trim())
        .map((g) => ({
          ...g,
          options: g.options.filter((o) => o.label.trim()),
        }));

      const payload = {
        ...form,
        price: parseFloat(form.price),
        preparationTime: parseInt(form.preparationTime) || 15,
        customizations: cleanCusts,
        image: finalImageUrl,
        entityId,
      };

      if (isEdit) {
        await editMenuItem({ id: item._id, ...payload }).unwrap();
        toastService.success('Menu item updated successfully');
      } else {
        await addMenuItem(payload).unwrap();
        toastService.success('Menu item created successfully');
      }
      onClose();
    } catch (err) {
      toastService.error(
        err?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} menu item`,
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn cursor-pointer"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-[24px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col cursor-pointer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#0d9488]/10 rounded-lg text-[#0d9488]">
              {isEdit ? <IoCloudUploadOutline size={20} /> : <IoAdd size={20} />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800 tracking-tight">
                {isEdit ? 'Update Menu Item' : 'Add New Item'}
              </h3>
              <p className="text-xs text-gray-400">
                {isEdit ? 'Modify existing food offering' : 'Create a new food entry for your menu'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition"
          >
            <IoClose size={22} />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Image Upload */}
          <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-3">Item Photo</p>
            <div className="flex items-center gap-5">
              <div className="relative group flex-shrink-0">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-20 h-20 rounded-xl object-cover border-2 border-white shadow-sm transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-white">
                    <IoCloudUploadOutline size={24} />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700">Upload Product Image</p>
                <p className="text-xs text-gray-500 mt-1">Recommended: Square image, max 2MB.</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Click the preview box to change or upload.
                </p>
              </div>
            </div>
          </div>

          {/* Core Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">Item Name *</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium text-gray-800 transition-all shadow-sm"
                placeholder="e.g., Avocado Toast"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium text-gray-800 transition-all shadow-sm"
                placeholder="299"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-600">Detailed Description</label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={isGeneratingDesc}
                className="flex items-center gap-1 text-xs font-medium text-indigo-500 hover:text-indigo-600 transition-colors disabled:opacity-50"
              >
                ✨ {isGeneratingDesc ? 'Generating...' : 'Enhance with AI'}
              </button>
            </div>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm text-gray-600 resize-none transition-all shadow-sm"
              placeholder="Tell the customers about this delicious creation..."
            />
          </div>

          {/* Categories */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">Internal Category *</label>
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium text-gray-800 transition-all shadow-sm"
                placeholder="e.g., Starters"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">Display Category</label>
              <select
                name="buyingCategory"
                value={form.buyingCategory}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium text-gray-800 transition-all shadow-sm appearance-none cursor-pointer"
              >
                {BUYING_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Food Type */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-600">Dietary Preference</label>
            <div className="flex gap-2">
              {FOOD_TYPES.map((ft) => (
                <button
                  key={ft.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, foodType: ft.value }))}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all duration-200 shadow-sm ${
                    form.foodType === ft.value
                      ? 'text-white border-transparent'
                      : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                  }`}
                  style={form.foodType === ft.value ? { backgroundColor: ft.color } : {}}
                >
                  {ft.label}
                </button>
              ))}
            </div>
          </div>

          {/* Prep & Serving & Recommended */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">Prep Time (min)</label>
              <input
                type="number"
                name="preparationTime"
                value={form.preparationTime}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium text-gray-800 shadow-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600">Serving Size</label>
              <input
                type="text"
                name="servingSize"
                value={form.servingSize}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium text-gray-800 shadow-sm"
                placeholder="Serves 1-2"
              />
            </div>
            <div className="space-y-1 flex flex-col justify-end">
              <div
                onClick={() = className="cursor-pointer"> setForm((p) => ({ ...p, isRecommended: !p.isRecommended }))}
                className={`py-2 px-3 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm text-sm font-medium ${
                  form.isRecommended
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                }`}
              >
                <span>{form.isRecommended ? '⭐ Featured' : '☆ Feature'}</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-600">Discovery Tags</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm"
                placeholder="Add a tag..."
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors border border-gray-200 shadow-sm"
              >
                Add
              </button>
            </div>
            <div className="flex gap-2 flex-wrap min-h-[42px] p-2 bg-gray-50 rounded-xl border border-gray-200/60 border-dashed">
              {form.tags.length === 0 && (
                <p className="text-xs font-medium text-gray-400 p-1">No tags added...</p>
              )}
              {form.tags.map((tag, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[#0d9488]/10 text-[#0d9488] text-xs font-medium rounded-lg border border-primary/10 transition-colors hover:bg-[#0d9488]/20"
                >
                  {tag}
                  <IoClose
                    className="cursor-pointer hover:text-red-500"
                    onClick={() => removeTag(i)}
                    size={14}
                  />
                </span>
              ))}
            </div>
          </div>

          {/* Scheduling (NEW) */}
          <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 space-y-3">
            <div className="flex items-center gap-2 text-blue-700">
              <IoTime size={18} />
              <p className="text-sm font-semibold">Availability Scheduling</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                  Available From
                </label>
                <input
                  type="time"
                  name="availableFromTime"
                  value={form.availableFromTime}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium text-gray-800"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                  Available To
                </label>
                <input
                  type="time"
                  name="availableToTime"
                  value={form.availableToTime}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium text-gray-800"
                />
              </div>
            </div>
            <p className="text-[10px] text-blue-500 italic">
              Leave blank if the item is available all day.
            </p>
          </div>

          {/* Customizations */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">
                Customizations (Add-ons)
              </label>
              <button
                type="button"
                onClick={addCustomizationGroup}
                className="flex items-center gap-1 text-xs font-semibold text-[#0d9488] hover:text-[#0d9488]/80 transition-colors"
              >
                <IoAdd size={16} /> Add Group
              </button>
            </div>
            {form.customizations.map((group, gIdx) => (
              <div
                key={gIdx}
                className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-md bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-[10px]">
                    {gIdx + 1}
                  </div>
                  <input
                    type="text"
                    value={group.name}
                    onChange={(e) => updateCustomization(gIdx, 'name', e.target.value)}
                    className="flex-1 px-3 py-1.5 text-sm font-medium bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                    placeholder="Group name (e.g., Options)"
                  />
                  <button
                    type="button"
                    onClick={() => removeCustomization(gIdx)}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                  >
                    <IoClose size={18} />
                  </button>
                </div>

                {/* Rules */}
                <div className="flex flex-wrap items-center gap-4 pl-9">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={group.isRequired}
                      onChange={(e) => updateCustomization(gIdx, 'isRequired', e.target.checked)}
                      className="w-4 h-4 rounded text-[#0d9488] focus:ring-[#0d9488]"
                    />
                    <span className="text-xs font-semibold text-gray-600 group-hover:text-gray-800">
                      Required
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">Min:</span>
                    <input
                      type="number"
                      value={group.minSelections}
                      onChange={(e) =>
                        updateCustomization(gIdx, 'minSelections', parseInt(e.target.value) || 0)
                      }
                      className="w-12 px-2 py-1 text-xs border border-gray-200 rounded bg-white"
                      min="0"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">Max:</span>
                    <input
                      type="number"
                      value={group.maxSelections}
                      onChange={(e) =>
                        updateCustomization(gIdx, 'maxSelections', parseInt(e.target.value) || 1)
                      }
                      className="w-12 px-2 py-1 text-xs border border-gray-200 rounded bg-white"
                      min="1"
                    />
                  </div>
                </div>

                <div className="space-y-2 pl-9">
                  {group.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) => updateOption(gIdx, oIdx, 'label', e.target.value)}
                        className="flex-1 px-3 py-1.5 text-sm font-medium bg-white border border-gray-200 rounded-lg focus:outline-none"
                        placeholder="Option label"
                      />
                      <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border border-gray-200">
                        <span className="text-xs font-medium text-gray-400">+₹</span>
                        <input
                          type="number"
                          value={opt.extraPrice}
                          onChange={(e) =>
                            updateOption(gIdx, oIdx, 'extraPrice', parseFloat(e.target.value) || 0)
                          }
                          className="w-16 bg-transparent text-sm font-semibold text-gray-700 focus:outline-none"
                          min="0"
                        />
                      </div>
                      {group.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeOption(gIdx, oIdx)}
                          className="text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <IoClose size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addOption(gIdx)}
                    className="text-xs font-medium text-indigo-500 hover:text-indigo-600 pt-1 flex items-center gap-1"
                  >
                    + add option
                  </button>
                </div>
              </div>
            ))}
            {form.customizations.length === 0 && (
              <p className="text-xs text-gray-400 italic">No add-on groups added.</p>
            )}
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition shadow-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isAdding || isEditing || isUploading}
            className="px-6 py-2.5 text-sm font-medium text-white bg-[#0d9488] rounded-xl disabled:opacity-50 transition-all shadow-lg shadow-[#20B08E]/20"
          >
            {isAdding || isEditing || isUploading
              ? 'Saving...'
              : isEdit
                ? 'Save Changes'
                : 'Create Item'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEditMenuModal;
