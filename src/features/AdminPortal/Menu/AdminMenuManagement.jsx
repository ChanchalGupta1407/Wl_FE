import React, { useState, useMemo } from 'react';
import { MdRestaurantMenu, MdAutoFixHigh } from 'react-icons/md';
import { FiEdit2, FiTrash2, FiEye, FiCheck } from 'react-icons/fi';
import { IoClose } from 'react-icons/io5';
import toastService from '../../../utils/toastService';
import Loading from '../../../components/Loading';
import Icon from '../../../components/Icon/Icon';
import {
  useGetMenuItemsQuery,
  useDeleteMenuItemMutation,
  useEditMenuItemMutation,
} from '@services/entityManagerApi';
import {
  useToggleMenuItemAvailabilityMutation,
  useAiCategorizeItemsMutation,
  useBulkUpdateCategoryMutation,
} from '@services/foodOrderApi';
import ConfirmationModal from '../../../components/ConfirmationModal';
import AddEditMenuModal from '../../EntityManager/Menu/AddEditMenuModal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

const FOOD_TYPE_COLORS = {
  veg: '#22c55e',
  'non-veg': '#ef4444',
  egg: '#f59e0b',
  vegan: '#10b981',
};
const FOOD_TYPE_LABELS = {
  veg: 'Veg',
  'non-veg': 'Non-Veg',
  egg: 'Egg',
  vegan: 'Vegan',
};

const BUYING_CATEGORIES = [
  'Complementary Meals',
  'Workleisure Combo Meals',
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

const CATEGORY_COLORS = {
  'Complementary Meals': 'bg-blue-100 text-blue-800',
  'Workleisure Combo Meals': 'bg-teal-100 text-teal-800',
  'Breakfast Meals': 'bg-amber-100 text-amber-800',
  'Gym Freaks Meals': 'bg-red-100 text-red-800',
  'Foody Meals': 'bg-orange-100 text-orange-800',
  'Healthy Meals': 'bg-green-100 text-green-800',
  'Fresh Meals': 'bg-emerald-100 text-emerald-800',
  'Jain Meals': 'bg-yellow-100 text-yellow-800',
  'Chai Sutta': 'bg-amber-100 text-amber-800',
  'Beer with Chakna': 'bg-purple-100 text-purple-800',
  'Friends Drinks': 'bg-pink-100 text-pink-800',
  'Party Drinks': 'bg-violet-100 text-violet-800',
  Other: 'bg-gray-100 text-gray-600',
};

const AdminMenuManagement = () => {
  const { data: response, isLoading, error } = useGetMenuItemsQuery();
  const [deleteMenuItem] = useDeleteMenuItemMutation();
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();
  const [editMenuItem] = useEditMenuItemMutation();
  const [aiCategorize, { isLoading: isCategorizingAI }] = useAiCategorizeItemsMutation();
  const [bulkUpdateCategory, { isLoading: isUpdatingCategory }] = useBulkUpdateCategoryMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [menuModal, setMenuModal] = useState({ isOpen: false, item: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  // Categorization state
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [aiSuggestions, setAiSuggestions] = useState(null); // { _id -> suggestedCategory }
  const [bulkCategory, setBulkCategory] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editCategoryValue, setEditCategoryValue] = useState('');

  const items = useMemo(() => {
    const raw = Array.isArray(response?.menuItems)
      ? response.menuItems
      : Array.isArray(response)
        ? response
        : [];
    return raw;
  }, [response]);

  const entities = useMemo(() => {
    const entityMap = {};
    items.forEach((item) => {
      const eid = item.entity?._id || item.entity;
      const ename = item.entity?.name || 'Unknown';
      if (eid && !entityMap[eid]) entityMap[eid] = ename;
    });
    return Object.entries(entityMap).map(([id, name]) => ({ id, name }));
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.entity?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesEntity =
        entityFilter === 'all' || (item.entity?._id || item.entity) === entityFilter;
      const matchesFoodType = foodTypeFilter === 'all' || item.foodType === foodTypeFilter;
      const matchesCategory = categoryFilter === 'all' || item.buyingCategory === categoryFilter;
      return matchesSearch && matchesEntity && matchesFoodType && matchesCategory;
    });
  }, [items, searchQuery, entityFilter, foodTypeFilter, categoryFilter]);

  const uncategorizedCount = useMemo(
    () => items.filter((i) => !i.buyingCategory || i.buyingCategory === 'Other').length,
    [items],
  );

  const handleDelete = async () => {
    if (!deleteModal.id) return;
    setIsDeleting(true);
    try {
      await deleteMenuItem(deleteModal.id).unwrap();
      toastService.success('Item deleted successfully');
      setDeleteModal({ isOpen: false, id: null, name: '' });
    } catch {
      toastService.error('Failed to delete item');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleAvailability(id).unwrap();
    } catch {
      toastService.error('Failed to toggle availability');
    }
  };

  // ─── Categorization handlers ──────────────────────────────────────────

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAllFiltered = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map((i) => i._id)));
    }
  };

  const handleAiCategorize = async () => {
    const ids =
      selectedIds.size > 0
        ? [...selectedIds]
        : filteredItems
            .filter((i) => !i.buyingCategory || i.buyingCategory === 'Other')
            .map((i) => i._id);

    if (ids.length === 0) {
      toastService.info('No items to categorize. Select items or filter to uncategorized.');
      return;
    }

    try {
      const result = await aiCategorize({ itemIds: ids }).unwrap();
      const suggestions = {};
      (result?.suggestions || []).forEach((s) => {
        suggestions[s._id] = s.suggestedCategory;
      });
      setAiSuggestions(suggestions);
      toastService.success(`AI suggested categories for ${Object.keys(suggestions).length} items`);
    } catch (err) {
      toastService.error(err?.data?.message || 'AI categorization failed');
    }
  };

  const handleApplyAiSuggestions = async () => {
    if (!aiSuggestions || Object.keys(aiSuggestions).length === 0) return;

    const updates = Object.entries(aiSuggestions).map(([_id, buyingCategory]) => ({
      _id,
      buyingCategory,
    }));

    try {
      await bulkUpdateCategory({ updates }).unwrap();
      toastService.success(`${updates.length} items categorized successfully`);
      setAiSuggestions(null);
      setSelectedIds(new Set());
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to apply categories');
    }
  };

  const handleBulkCategoryUpdate = async () => {
    if (!bulkCategory || selectedIds.size === 0) {
      toastService.info('Select items and a category first');
      return;
    }

    const updates = [...selectedIds].map((_id) => ({ _id, buyingCategory: bulkCategory }));
    try {
      await bulkUpdateCategory({ updates }).unwrap();
      toastService.success(`${updates.length} items updated to "${bulkCategory}"`);
      setSelectedIds(new Set());
      setBulkCategory('');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update categories');
    }
  };

  const handleInlineCategoryUpdate = async (id, newCategory) => {
    try {
      await bulkUpdateCategory({ updates: [{ _id: id, buyingCategory: newCategory }] }).unwrap();
      toastService.success('Category updated');
      setEditingCategoryId(null);
    } catch {
      toastService.error('Failed to update category');
    }
  };

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loading />
      </div>
    );
  if (error) return <div className="p-8 text-center text-red-500">Error loading menu items.</div>;

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 to-teal-50/30">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/60 backdrop-blur-2xl border-b border-white/50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-[#20B08E] to-[#128a6d] rounded-2xl shadow-lg shadow-[#20B08E]/20">
                <MdRestaurantMenu className="text-3xl text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-800 tracking-tight">Menu Ecosystem</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="px-3 py-1 text-xs font-semibold bg-white/50 backdrop-blur-md text-[#20B08E] border border-[#20B08E]/20 rounded-full shadow-sm">
                    {filteredItems.length} of {items.length} Items
                  </span>
                  {uncategorizedCount > 0 && (
                    <span className="px-3 py-1 text-xs font-semibold bg-orange-50 text-orange-600 border border-orange-200/50 rounded-full">
                      {uncategorizedCount} Uncategorized
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* AI Categorize + Bulk Actions */}
            <div className="flex items-center gap-2">
              {selectedIds.size > 0 && (
                <div className="flex items-center gap-2">
                  <select
                    value={bulkCategory}
                    onChange={(e) => setBulkCategory(e.target.value)}
                    className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="">Assign Category...</option>
                    {BUYING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleBulkCategoryUpdate}
                    disabled={!bulkCategory || isUpdatingCategory}
                    className="px-4 py-2 text-sm font-medium bg-[#20B08E] text-white rounded-xl hover:bg-[#1a9a7d] disabled:opacity-50 transition"
                  >
                    Apply ({selectedIds.size})
                  </button>
                </div>
              )}
              <button
                onClick={handleAiCategorize}
                disabled={isCategorizingAI}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#0d9488] text-white rounded-xl  transition shadow-lg shadow-purple-200 disabled:opacity-50"
              >
                <MdAutoFixHigh size={18} />
                {isCategorizingAI ? 'Analyzing...' : 'AI Categorize'}
              </button>
            </div>
          </div>

          {/* AI Suggestions Banner */}
          {aiSuggestions && Object.keys(aiSuggestions).length > 0 && (
            <div className="mb-4 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200/50 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-purple-800">
                    🤖 AI Suggestions Ready — {Object.keys(aiSuggestions).length} items categorized
                  </p>
                  <p className="text-xs text-purple-600 mt-0.5">
                    Review the highlighted categories below, then apply all or dismiss.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAiSuggestions(null)}
                    className="px-3 py-1.5 text-xs font-medium text-purple-600 bg-white border border-purple-200 rounded-lg hover:bg-purple-50 transition"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={handleApplyAiSuggestions}
                    disabled={isUpdatingCategory}
                    className="px-4 py-1.5 text-xs font-medium text-white bg-[#0d9488] rounded-lg transition disabled:opacity-50"
                  >
                    {isUpdatingCategory ? 'Applying...' : 'Apply All Suggestions'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          {/* <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search items or entities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/50 backdrop-blur-md border border-white/60 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm"
              />
            </div>

            <Select
              value={entityFilter}
              onValueChange={setEntityFilter}
              className="w-auto min-w-[180px]"
            >
              <SelectTrigger className="px-4 py-2.5 text-sm bg-white/50 backdrop-blur-md border border-white/60 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm">
                <SelectValue placeholder="All Entities" />
              </SelectTrigger>
              <SelectContent className="bg-white/95 backdrop-blur-md border border-white/60 rounded-xl shadow-lg overflow-hidden">
                <SelectItem value="all">All Entities</SelectItem>
                {entities.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={categoryFilter}
              onValueChange={setCategoryFilter}
              className="w-auto min-w-[200px]"
            >
              <SelectTrigger className="px-4 py-2.5 text-sm bg-white/50 backdrop-blur-md border border-white/60 rounded-xl focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm">
                <SelectValue placeholder="All WL Categories" />
              </SelectTrigger>
              <SelectContent className="bg-white/95 backdrop-blur-md border border-white/60 rounded-xl shadow-lg overflow-hidden">
                <SelectItem value="all">All WL Categories</SelectItem>
                {BUYING_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {['all', 'veg', 'non-veg', 'egg', 'vegan'].map((ft) => (
                <button
                  key={ft}
                  onClick={() => setFoodTypeFilter(ft)}
                  className={`px-4 py-2 text-xs font-bold rounded-full border transition-all duration-300 ${
                    foodTypeFilter === ft
                      ? ft === 'all'
                        ? 'bg-slate-800 text-white border-slate-800 shadow-lg'
                        : 'text-white border-transparent shadow-lg'
                      : 'bg-white/50 backdrop-blur-md text-gray-600 border-white/60 hover:bg-white/80'
                  }`}
                  style={
                    foodTypeFilter === ft && ft !== 'all'
                      ? { backgroundColor: FOOD_TYPE_COLORS[ft] }
                      : {}
                  }
                >
                  {ft === 'all' ? 'Every Type' : FOOD_TYPE_LABELS[ft]}
                </button>
              ))}
            </div>
          </div> */}
          <div className="flex items-center gap-3 flex-wrap xl:flex-nowrap">
            <div className="relative flex-1 min-w-[180px] max-w-sm">
              <Icon name="Search" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search items or entities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-[9.5px] text-sm bg-white/50 backdrop-blur-md border border-primary rounded-xl focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm"
              />
            </div>

            <div className="w-[180px] shrink-0">
              <Select value={entityFilter} onValueChange={setEntityFilter}>
                <SelectTrigger className="mt-0 h-[40px] w-full bg-white/50 backdrop-blur-md border border-primary rounded-xl shadow-sm">
                  <SelectValue placeholder="All Entities" />
                </SelectTrigger>
                <SelectContent className="bg-white/95 backdrop-blur-md border border-primary rounded-xl shadow-lg overscroll-contain">
                  <SelectItem value="all">All Entities</SelectItem>
                  {entities.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-[220px] shrink-0">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="mt-0 h-[40px] w-full bg-white/50 backdrop-blur-md border border-primary rounded-xl shadow-sm">
                  <SelectValue placeholder="All WL Categories" />
                </SelectTrigger>
                <SelectContent className="bg-white/95 backdrop-blur-md border border-white/60 rounded-xl shadow-lg overscroll-contain">
                  <SelectItem value="all">All WL Categories</SelectItem>
                  {BUYING_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 mt-3 items-center overflow-x-auto pb-2 scrollbar-hide shrink min-w-0">
              {['all', 'veg', 'non-veg', 'egg', 'vegan'].map((ft) => (
                <button
                  key={ft}
                  onClick={() => setFoodTypeFilter(ft)}
                  className={`px-4 py-2 text-xs font-bold rounded-xl border whitespace-nowrap transition-all duration-300 ${
                    foodTypeFilter === ft
                      ? ft === 'all'
                        ? 'bg-[#0d9488] text-white border-primary shadow-lg'
                        : 'text-white border-transparent shadow-lg'
                      : 'bg-white/50 backdrop-blur-md text-gray-600 border-white/60 hover:bg-white/80'
                  }`}
                  style={
                    foodTypeFilter === ft && ft !== 'all'
                      ? { backgroundColor: FOOD_TYPE_COLORS[ft] }
                      : {}
                  }
                >
                  {ft === 'all' ? 'Every Type' : FOOD_TYPE_LABELS[ft]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="max-w-[1400px] mx-auto px-6 py-3">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <MdRestaurantMenu className="text-6xl mb-4 opacity-30" />
            <p className="text-lg font-medium">No menu items found</p>
          </div>
        ) : (
          <div className="bg-white/70 backdrop-blur-xl rounded-xl border border-white/60 shadow-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[--color-primary] text-white">
                <tr>
                  <th className="px-4 py-4 w-10">
                    <input
                      type="checkbox"
                      checked={
                        selectedIds.size === filteredItems.length && filteredItems.length > 0
                      }
                      onChange={selectAllFiltered}
                      className="rounded"
                    />
                  </th>
                  <th className="text-left px-4 py-4   text-sm">Item</th>
                  <th className="text-left px-4 py-4   text-sm">Entity</th>
                  <th className="text-left px-4 py-4   text-sm">WL Category</th>
                  <th className="text-left px-4 py-4   text-sm">Type</th>
                  <th className="text-right px-4 py-4   text-sm">Price</th>
                  <th className="text-center px-4 py-4   text-sm">Status</th>
                  <th className="text-center px-4 py-4   text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const hasSuggestion = aiSuggestions?.[item._id];
                  return (
                    <tr
                      key={item._id}
                      className={`border-b border-gray-50 hover:bg-gray-50/50 transition ${hasSuggestion ? 'bg-purple-50/30' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(item._id)}
                          onChange={() => toggleSelect(item._id)}
                          className="rounded"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <MdRestaurantMenu className="text-gray-300" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{item.name}</p>
                            {item.description && (
                              <p className="text-xs text-gray-400 line-clamp-1">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{item.entity?.name || '—'}</td>
                      <td className="px-4 py-3">
                        {editingCategoryId === item._id ? (
                          <div className="flex items-center gap-1">
                            <select
                              value={editCategoryValue}
                              onChange={(e) => setEditCategoryValue(e.target.value)}
                              className="px-2 py-1 text-xs border rounded bg-white"
                              autoFocus
                            >
                              {BUYING_CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() =>
                                handleInlineCategoryUpdate(item._id, editCategoryValue)
                              }
                              className="p-1 text-green-600 hover:bg-green-50 rounded"
                            >
                              <FiCheck size={14} />
                            </button>
                            <button
                              onClick={() => setEditingCategoryId(null)}
                              className="p-1 text-red-400 hover:bg-red-50 rounded"
                            >
                              <IoClose size={14} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            {hasSuggestion ? (
                              <div className="flex flex-col gap-0.5">
                                <span
                                  className={`px-2 py-0.5 text-xs rounded line-through opacity-50 ${CATEGORY_COLORS[item.buyingCategory] || 'bg-gray-100 text-gray-600'}`}
                                >
                                  {item.buyingCategory || 'Other'}
                                </span>
                                <span className="px-2 py-0.5 text-xs rounded bg-purple-100 text-purple-700 font-medium">
                                  → {hasSuggestion}
                                </span>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingCategoryId(item._id);
                                  setEditCategoryValue(item.buyingCategory || 'Other');
                                }}
                                className={`px-2 py-0.5 text-xs rounded cursor-pointer hover:ring-2 hover:ring-[#20B08E]/30 transition ${CATEGORY_COLORS[item.buyingCategory] || 'bg-gray-100 text-gray-600'}`}
                              >
                                {item.buyingCategory || 'Other'}
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="px-2 py-0.5 text-xs text-white rounded"
                          style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#6b7280' }}
                        >
                          {FOOD_TYPE_LABELS[item.foodType] || 'Veg'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#20B08E]">
                        ₹{item.price}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleToggle(item._id)}
                          className={`px-3 py-1 text-[10px] font-black tracking-widest uppercase rounded-full backdrop-blur-md border transition-all duration-300 ${
                            item.isAvailable
                              ? 'bg-green-100/80 text-green-700 border-green-200/50'
                              : 'bg-red-100/80 text-red-700 border-red-200/50'
                          }`}
                        >
                          {item.isAvailable ? 'Active' : 'Hidden'}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="p-2 text-[#0d9488]  hover:bg-blue-50 rounded-lg transition-all"
                            title="View Details"
                          >
                            <FiEye size={18} />
                          </button>
                          <button
                            onClick={() => setMenuModal({ isOpen: true, item })}
                            className="p-2 text-[#0d9488] hover:bg-blue-50 rounded-lg transition-all"
                            title="Edit Item"
                          >
                            <FiEdit2 size={18} />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteModal({ isOpen: true, id: item._id, name: item.name })
                            }
                            className="p-2 text-[#0d9488] hover:bg-red-50 rounded-lg transition-all"
                            title="Delete"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-md animate-fadeIn"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white/80 backdrop-blur-3xl border border-white/60 rounded-[40px] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto transform animate-scaleIn flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-8 py-6 border-b border-black/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black shadow-xl text-xl">
                  <MdRestaurantMenu />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800 tracking-tight">
                    {selectedItem.name}
                  </h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {selectedItem.category}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-2xl transition-colors"
              >
                <IoClose size={20} />
              </button>
            </div>
            <div className="p-8 space-y-8">
              {selectedItem.image && (
                <img
                  src={selectedItem.image}
                  alt={selectedItem.name}
                  className="w-full h-48 object-cover rounded-xl"
                />
              )}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Entity:</span>{' '}
                  <span className="font-medium">{selectedItem.entity?.name || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Price:</span>{' '}
                  <span className="font-bold text-[#20B08E]">₹{selectedItem.price}</span>
                </div>
                <div>
                  <span className="text-gray-500">Category:</span>{' '}
                  <span>{selectedItem.category}</span>
                </div>
                <div>
                  <span className="text-gray-500">WL Category:</span>
                  <span
                    className={`ml-1 px-2 py-0.5 text-xs rounded ${CATEGORY_COLORS[selectedItem.buyingCategory] || 'bg-gray-100 text-gray-600'}`}
                  >
                    {selectedItem.buyingCategory || 'Other'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Food Type:</span>
                  <span
                    className="ml-1 px-2 py-0.5 text-xs text-white rounded"
                    style={{ backgroundColor: FOOD_TYPE_COLORS[selectedItem.foodType] }}
                  >
                    {FOOD_TYPE_LABELS[selectedItem.foodType]}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Prep Time:</span>{' '}
                  <span>{selectedItem.preparationTime} min</span>
                </div>
                <div>
                  <span className="text-gray-500">Status:</span>
                  <span
                    className={`ml-1 ${selectedItem.isAvailable ? 'text-green-600' : 'text-red-600'}`}
                  >
                    {selectedItem.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                {selectedItem.servingSize && (
                  <div>
                    <span className="text-gray-500">Serving:</span>{' '}
                    <span>{selectedItem.servingSize}</span>
                  </div>
                )}
              </div>
              {selectedItem.description && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Description</p>
                  <p className="text-sm text-gray-700">{selectedItem.description}</p>
                </div>
              )}
              {selectedItem.tags?.length > 0 && (
                <div className="flex gap-1 flex-wrap">
                  {selectedItem.tags.map((tag, i) => (
                    <span key={i} className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {selectedItem.customizations?.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Customizations</p>
                  {selectedItem.customizations.map((group, gi) => (
                    <div key={gi} className="mb-2 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium mb-1">{group.name}</p>
                      {group.options?.map((opt, oi) => (
                        <p key={oi} className="text-xs text-gray-600 ml-2">
                          • {opt.label} {opt.extraPrice > 0 ? `(+₹${opt.extraPrice})` : ''}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {deleteModal.isOpen && (
        <ConfirmationModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
          onConfirm={handleDelete}
          text={`Are you sure you want to delete ${deleteModal.name}?`}
          confirmText={isDeleting ? 'Deleting...' : 'Delete'}
          disableConfirm={isDeleting}
        />
      )}
      <AddEditMenuModal
        isOpen={menuModal.isOpen}
        onClose={() => setMenuModal({ isOpen: false, item: null })}
        item={menuModal.item}
      />
    </div>
  );
};

export default AdminMenuManagement;
