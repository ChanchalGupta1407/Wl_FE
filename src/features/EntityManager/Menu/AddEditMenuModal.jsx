import React, { useState, useEffect } from 'react';
import { IoClose, IoAdd, IoCloudUploadOutline } from 'react-icons/io5';
import toastService from '../../../utils/toastService';
import { useSelector } from 'react-redux';
import { 
  useAddMenuItemMutation, 
  useEditMenuItemMutation, 
  useUploadDocumentMutation,
  useGenerateMenuItemDescriptionMutation,
  useGenerateMenuItemImageMutation
} from '@services/entityManagerApi';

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

const AddEditMenuModal = ({ isOpen, onClose, item = null }) => {
  const isEdit = !!item;
  const [addMenuItem, { isLoading: isAdding }] = useAddMenuItemMutation();
  const [editMenuItem, { isLoading: isEditing }] = useEditMenuItemMutation();
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();
  const [generateDescription, { isLoading: isGeneratingDesc }] = useGenerateMenuItemDescriptionMutation();
  const [generateImage, { isLoading: isGeneratingImg }] = useGenerateMenuItemImageMutation();
  const entityId = useSelector((s) => s?.entities?.currentEntityId || s?.auth?.user?.entityId || s?.auth?.user?.entity_id || s?.auth?.entity_id);

  const [form, setForm] = useState({
    name: '', description: '', price: '', category: '',
    buyingCategory: 'Other', foodType: 'veg', preparationTime: 15,
    servingSize: '', isRecommended: false, tags: [],
    customizations: [],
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
      });
      setImagePreview(item.image || item.imageUrl || null);
    } else if (!isEdit && isOpen) {
      setForm({
        name: '', description: '', price: '', category: '',
        buyingCategory: 'Other', foodType: 'veg', preparationTime: 15,
        servingSize: '', isRecommended: false, tags: [],
        customizations: [],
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
      custs[gIdx] = { ...custs[gIdx], options: [...custs[gIdx].options, { label: '', extraPrice: 0 }] };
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
    setForm((prev) => ({ ...prev, customizations: prev.customizations.filter((_, i) => i !== gIdx) }));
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

  /*
  const handleGenerateImage = async () => {
    if (!form.name) {
      toast.error('Please enter an item name first to generate an image');
      return;
    }
    try {
      const result = await generateImage({
        name: form.name,
        category: form.category || form.buyingCategory,
        foodType: form.foodType,
        description: form.description,
      }).unwrap();
      
      if (result?.imageBase64) {
        // Convert base64 to File object
        const res = await fetch(result.imageBase64);
        const blob = await res.blob();
        const file = new File([blob], `${form.name.replace(/\\s+/g, '_')}_ai_photo.png`, { type: 'image/png' });
        
        setImageFile(file);
        setImagePreview(result.imageBase64);
        toast.success('Image generated directly!');
      }
    } catch (err) {
      toast.error('Failed to generate image via AI');
    }
  };
  */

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
        setForm(prev => ({ ...prev, description: result.description }));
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
      toastService.error(err?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} menu item`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-md animate-fadeIn" onClick={onClose}>
      <div className="bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[40px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden transform animate-scaleIn flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-black/5 bg-white/40">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black shadow-xl text-xl ${isEdit ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-primary'}`}>
              {isEdit ? <IoCloudUploadOutline /> : <IoAdd />}
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">{isEdit ? 'Update Menu Item' : 'Add New Item'}</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isEdit ? 'Modify existing offering' : 'Create a fresh menu entry'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-2xl transition-colors">
            <IoClose size={20} />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
          {/* Image Upload */}
          <div className="bg-white/40 p-6 rounded-[32px] border border-white/60 shadow-sm transition-all hover:bg-white/60">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">Item Imagery</p>
            <div className="flex items-center gap-6">
              <div className="relative group">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-24 h-24 rounded-3xl object-cover border-4 border-white shadow-lg transition-transform group-hover:scale-105" />
                ) : (
                  <div className="w-24 h-24 rounded-3xl border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 bg-slate-50">
                    <IoCloudUploadOutline size={24} />
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-black text-slate-700 mb-1">Upload Product Image</p>
                <div className="flex items-center gap-3 mt-2">
                  {/*
                  <button type="button" onClick={handleGenerateImage} disabled={isGeneratingImg} className="px-4 py-2 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-100 transition-colors border border-indigo-100 shadow-sm flex items-center gap-1.5 disabled:opacity-50">
                    ✨ {isGeneratingImg ? 'Painting...' : 'AI Generate Photo'}
                  </button>
                  <p className="text-[10px] font-bold text-slate-400">or upload manually (Recommended: Square, max 2MB).</p>
                  */}
                  <p className="text-[10px] font-bold text-slate-400">Recommended: Square image, max 2MB. Click preview to change.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Core Info */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Item Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required
                className="w-full px-5 py-3.5 bg-white/50 border border-white/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-bold text-slate-700 transition-all" placeholder="e.g., Avocado Toast" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Price (₹) *</label>
              <input type="number" name="price" value={form.price} onChange={handleChange} required min="0" step="0.01"
                className="w-full px-5 py-3.5 bg-white/50 border border-white/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-black text-slate-800 transition-all" placeholder="299" />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between ml-4">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Detailed Description</label>
              <button type="button" onClick={handleGenerateDescription} disabled={isGeneratingDesc} className="flex items-center gap-1 text-[10px] font-black uppercase text-indigo-500 hover:text-indigo-600 transition-colors disabled:opacity-50">✨ {isGeneratingDesc ? 'Generating...' : 'AI Make it Sound Tasty'}</button>
            </div>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3}
              className="w-full px-5 py-4 bg-white/50 border border-white/60 rounded-[28px] focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-medium text-slate-600 resize-none transition-all italic text-sm" placeholder="Tell the customers about this delicious creation..." />
          </div>

          {/* Categories */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Internal Category *</label>
              <input type="text" name="category" value={form.category} onChange={handleChange} required
                className="w-full px-5 py-3.5 bg-white/50 border border-white/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-bold text-slate-700 transition-all" placeholder="e.g., Starters" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Display Category</label>
              <select name="buyingCategory" value={form.buyingCategory} onChange={handleChange}
                className="w-full px-5 py-3.5 bg-white/50 border border-white/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-bold text-slate-700 transition-all appearance-none cursor-pointer">
                {BUYING_CATEGORIES.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}
              </select>
            </div>
          </div>

          {/* Food Type */}
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Dietary Preference</label>
            <div className="flex gap-3">
              {FOOD_TYPES.map((ft) => (
                <button key={ft.value} type="button"
                  onClick={() => setForm((p) => ({ ...p, foodType: ft.value }))}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-2xl border transition-all duration-300 ${
                    form.foodType === ft.value ? 'text-white border-transparent shadow-lg scale-105' : 'bg-white/40 text-slate-500 border-white/60 hover:bg-white/60'
                  }`}
                  style={form.foodType === ft.value ? { backgroundColor: ft.color, boxShadow: `0 8px 16px -4px ${ft.color}66` } : {}}>
                  {ft.label}
                </button>
              ))}
            </div>
          </div>

          {/* Prep & Serving */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Prep Time (min)</label>
              <input type="number" name="preparationTime" value={form.preparationTime} onChange={handleChange} min="0"
                className="w-full px-5 py-3.5 bg-white/50 border border-white/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-bold text-slate-700" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Serving Size</label>
              <input type="text" name="servingSize" value={form.servingSize} onChange={handleChange}
                className="w-full px-5 py-3.5 bg-white/50 border border-white/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-bold text-slate-700" placeholder="Serves 1-2" />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Discovery Tags</label>
            <div className="flex gap-2 flex-wrap min-h-[40px] p-4 bg-white/30 rounded-2xl border border-white/60 border-dashed">
              {form.tags.length === 0 && <p className="text-[10px] font-bold text-slate-400 lowercase">No tags added yet...</p>}
              {form.tags.map((tag, i) => (
                <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-wider rounded-xl border border-primary/10 group transition-all hover:bg-primary/20">
                  {tag}
                  <IoClose className="cursor-pointer hover:text-red-500 scale-125 transition-colors" onClick={() => removeTag(i)} />
                </span>
              ))}
            </div>
            <div className="flex gap-3">
              <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 px-5 py-3 text-xs bg-white/50 border border-white/60 rounded-xl focus:outline-none focus:border-primary" placeholder="Add a tag..." />
              <button type="button" onClick={addTag} className="px-6 py-3 bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-700 transition-colors shadow-lg">Append</button>
            </div>
          </div>

          {/* Recommended Toggle */}
          <div 
            onClick={() => setForm(p => ({ ...p, isRecommended: !p.isRecommended }))}
            className={`p-5 rounded-3xl border cursor-pointer transition-all duration-300 flex items-center justify-between ${
              form.isRecommended ? 'bg-amber-50 border-amber-200 shadow-lg shadow-amber-200/20' : 'bg-white/40 border-white/60 grayscale'
            }`}
          >
            <div>
              <p className="text-sm font-black text-amber-900 leading-none mb-1">Mark as Featured Offering</p>
              <p className="text-[10px] font-bold text-amber-700/60 lowercase">Highlight this item on the main menu</p>
            </div>
            <span className="text-2xl">{form.isRecommended ? '⭐' : '☆'}</span>
          </div>

          {/* Customizations */}
          <div className="space-y-6">
            <div className="flex items-center justify-between ml-4">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Customizations (Add-ons)</label>
              <button type="button" onClick={addCustomizationGroup}
                className="flex items-center gap-1 text-[10px] font-black uppercase text-primary hover:underline tracking-widest">
                <IoAdd /> Build Group
              </button>
            </div>
            {form.customizations.map((group, gIdx) => (
              <div key={gIdx} className="bg-white/40 border border-white/60 rounded-[32px] p-6 space-y-4 shadow-sm animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center font-black text-xs">0{gIdx + 1}</div>
                  <input type="text" value={group.name} onChange={(e) => updateCustomization(gIdx, 'name', e.target.value)}
                    className="flex-1 px-4 py-2 text-sm font-bold bg-white/40 border border-white/60 rounded-xl focus:outline-none focus:border-primary" placeholder="Group name (e.g., Crust Options)" />
                  <button type="button" onClick={() => removeCustomization(gIdx)} className="text-red-400 hover:text-red-600 transition-colors p-2 hover:bg-red-50 rounded-xl">
                    <IoClose size={20} />
                  </button>
                </div>
                <div className="space-y-3 ml-11">
                  {group.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-3 animate-slideIn">
                      <input type="text" value={opt.label} onChange={(e) => updateOption(gIdx, oIdx, 'label', e.target.value)}
                        className="flex-1 px-4 py-2 text-xs font-medium bg-white/40 border border-white/60 rounded-xl focus:outline-none" placeholder="Option label" />
                      <div className="flex items-center gap-2 bg-white/60 px-3 py-1.5 rounded-xl border border-white/60">
                        <span className="text-[10px] font-black text-slate-400">+₹</span>
                        <input type="number" value={opt.extraPrice} onChange={(e) => updateOption(gIdx, oIdx, 'extraPrice', parseFloat(e.target.value) || 0)}
                          className="w-16 bg-transparent text-xs font-black text-primary focus:outline-none" min="0" />
                      </div>
                      {group.options.length > 1 && (
                        <button type="button" onClick={() => removeOption(gIdx, oIdx)} className="text-slate-300 hover:text-red-500 transition-colors">
                          <IoClose size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addOption(gIdx)}
                    className="text-[10px] font-black uppercase text-primary hover:underline tracking-widest">+ Append Option</button>
                </div>
              </div>
            ))}
          </div>

          {/* Spacer */}
          <div className="h-4" />
        </form>

        {/* Action Button */}
        <div className="p-8 border-t border-black/5 bg-white/40">
          <button type="button" onClick={handleSubmit} disabled={isAdding || isEditing || isUploading}
            className={`w-full py-5 text-white font-black tracking-[0.3em] uppercase rounded-[28px] transition-all duration-300 shadow-xl active:scale-95 disabled:opacity-50 ${isEdit ? 'bg-gradient-to-r from-blue-500 to-indigo-600 shadow-blue-500/20' : 'bg-primary'}`}>
            {isAdding || isEditing || isUploading ? 'Processing Ecosystem...' : isEdit ? 'Commit Changes' : 'Initialize Item'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEditMenuModal;
