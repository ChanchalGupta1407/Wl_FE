import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { IoClose, IoAdd } from 'react-icons/io5';
import { toast } from 'react-toastify';
import { useAddMenuItemMutation, useUploadDocumentMutation } from '@services/entityManagerApi';
import { useSelector } from 'react-redux';

const BUYING_CATEGORIES = [
  'Complementary Meals', 'Workleisure Combo Meals', 'Breakfast Meals',
  'Gym Freaks Meals', 'Foody Meals', 'Healthy Meals', 'Fresh Meals',
  'Jain Meals', 'Chai Sutta', 'Beer with Chakna', 'Friends Drinks',
  'Party Drinks', 'Other',
];

const FOOD_TYPES = [
  { value: 'veg', label: 'Veg', color: '#22c55e' },
  { value: 'non-veg', label: 'Non-Veg', color: '#ef4444' },
  { value: 'egg', label: 'Egg', color: '#f59e0b' },
  { value: 'vegan', label: 'Vegan', color: '#10b981' },
];

function CreateMenuItem() {
  const navigate = useNavigate();
  const [addMenuItem, { isLoading }] = useAddMenuItemMutation();
  const [uploadDocument] = useUploadDocumentMutation();
  const entityId = useSelector((s) => s?.entities?.currentEntityId || s?.auth?.user?.entityId);

  const [form, setForm] = useState({
    name: '', description: '', price: '', category: '',
    buyingCategory: 'Other', foodType: 'veg', preparationTime: 15,
    servingSize: '', isRecommended: false, tags: [],
    customizations: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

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
      customizations: [...prev.customizations, { name: '', required: false, maxSelections: 1, options: [{ label: '', extraPrice: 0 }] }],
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
      custs[gIdx].options = [...custs[gIdx].options, { label: '', extraPrice: 0 }];
      return { ...prev, customizations: custs };
    });
  };

  const updateOption = (gIdx, oIdx, field, value) => {
    setForm((prev) => {
      const custs = [...prev.customizations];
      custs[gIdx].options[oIdx] = { ...custs[gIdx].options[oIdx], [field]: value };
      return { ...prev, customizations: custs };
    });
  };

  const removeCustomization = (gIdx) => {
    setForm((prev) => ({ ...prev, customizations: prev.customizations.filter((_, i) => i !== gIdx) }));
  };

  const removeOption = (gIdx, oIdx) => {
    setForm((prev) => {
      const custs = [...prev.customizations];
      custs[gIdx].options = custs[gIdx].options.filter((_, i) => i !== oIdx);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      let imageUrl = '';
      if (imageFile) {
        const uploadResult = await uploadDocument({ file: imageFile }).unwrap();
        imageUrl = uploadResult?.fileUrl || uploadResult?.imageUrl || '';
      }

      // Clean customizations
      const cleanCusts = form.customizations
        .filter((g) => g.name.trim())
        .map((g) => ({
          ...g,
          options: g.options.filter((o) => o.label.trim()),
        }));

      await addMenuItem({
        ...form,
        price: parseFloat(form.price),
        preparationTime: parseInt(form.preparationTime) || 15,
        customizations: cleanCusts,
        image: imageUrl,
        entityId,
      }).unwrap();

      toast.success('Menu item created successfully');
      navigate(-1);
    } catch (err) {
      console.error(err);
      toast.error(err?.data?.message || 'Failed to create menu item');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafb]">
      <div className="max-w-3xl mx-auto px-6 py-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <FaArrowLeft /> Back to Menu
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Menu Item</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
              <div className="flex items-center gap-4">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-20 h-20 rounded-lg object-cover border" />
                ) : (
                  <div className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs">No image</div>
                )}
                <input type="file" accept="image/*" onChange={handleImageChange} className="text-sm text-gray-600" />
              </div>
            </div>

            {/* Name & Price Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} required
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30 focus:border-[#20B08E]" placeholder="e.g., Paneer Tikka" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
                <input type="number" name="price" value={form.price} onChange={handleChange} required min="0" step="0.01"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30 focus:border-[#20B08E]" placeholder="199" />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30 resize-none" placeholder="Brief description..." />
            </div>

            {/* Category & Buying Category */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <input type="text" name="category" value={form.category} onChange={handleChange} required
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30" placeholder="e.g., Starters" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Buying Category</label>
                <select name="buyingCategory" value={form.buyingCategory} onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30 bg-white">
                  {BUYING_CATEGORIES.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}
                </select>
              </div>
            </div>

            {/* Food Type & Prep Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Food Type</label>
                <div className="flex gap-2">
                  {FOOD_TYPES.map((ft) => (
                    <button key={ft.value} type="button"
                      onClick={() => setForm((p) => ({ ...p, foodType: ft.value }))}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                        form.foodType === ft.value ? 'text-white border-transparent' : 'text-gray-600 border-gray-200'
                      }`}
                      style={form.foodType === ft.value ? { backgroundColor: ft.color } : {}}>
                      {ft.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time (min)</label>
                  <input type="number" name="preparationTime" value={form.preparationTime} onChange={handleChange} min="0"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Serving Size</label>
                  <input type="text" name="servingSize" value={form.servingSize} onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30" placeholder="Serves 1" />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
              <div className="flex gap-2 flex-wrap mb-2">
                {form.tags.map((tag, i) => (
                  <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded">
                    {tag}
                    <IoClose className="cursor-pointer hover:text-red-500" onClick={() => removeTag(i)} />
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="Type and press Enter" />
                <button type="button" onClick={addTag} className="px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200">Add</button>
              </div>
            </div>

            {/* Recommended Toggle */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" name="isRecommended" checked={form.isRecommended} onChange={handleChange}
                className="w-4 h-4 rounded border-gray-300 text-[#20B08E] focus:ring-[#20B08E]" />
              <span className="text-sm text-gray-700">Mark as Recommended ⭐</span>
            </label>

            {/* Customizations */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">Customizations (Add-ons)</label>
                <button type="button" onClick={addCustomizationGroup}
                  className="flex items-center gap-1 text-sm text-[#20B08E] hover:underline">
                  <IoAdd /> Add Group
                </button>
              </div>
              {form.customizations.map((group, gIdx) => (
                <div key={gIdx} className="border border-gray-200 rounded-lg p-4 mb-3">
                  <div className="flex items-center gap-3 mb-3">
                    <input type="text" value={group.name} onChange={(e) => updateCustomization(gIdx, 'name', e.target.value)}
                      className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg" placeholder="Group name (e.g., Toppings)" />
                    <button type="button" onClick={() => removeCustomization(gIdx)} className="text-red-400 hover:text-red-600">
                      <IoClose size={20} />
                    </button>
                  </div>
                  {group.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2 mb-2 ml-4">
                      <input type="text" value={opt.label} onChange={(e) => updateOption(gIdx, oIdx, 'label', e.target.value)}
                        className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded" placeholder="Option label" />
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-400">+₹</span>
                        <input type="number" value={opt.extraPrice} onChange={(e) => updateOption(gIdx, oIdx, 'extraPrice', parseFloat(e.target.value) || 0)}
                          className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" min="0" />
                      </div>
                      {group.options.length > 1 && (
                        <button type="button" onClick={() => removeOption(gIdx, oIdx)} className="text-gray-400 hover:text-red-500">
                          <IoClose size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addOption(gIdx)}
                    className="ml-4 text-xs text-[#20B08E] hover:underline">+ Add Option</button>
                </div>
              ))}
            </div>

            {/* Submit */}
            <button type="submit" disabled={isLoading}
              className="w-full py-3 text-white font-semibold bg-[#20B08E] rounded-lg hover:bg-[#1a9a7d] transition disabled:opacity-50">
              {isLoading ? 'Creating...' : 'Create Menu Item'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateMenuItem;
