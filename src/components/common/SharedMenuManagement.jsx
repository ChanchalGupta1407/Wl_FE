import React, { useState, useMemo } from 'react';
import { MdRestaurantMenu, MdAutoFixHigh } from 'react-icons/md';
import { FiEdit2, FiTrash2, FiCheck } from 'react-icons/fi';
import { IoAddCircleOutline, IoCloudUploadOutline } from 'react-icons/io5';
import toastService from '../../utils/toastService';
import Loading from '../Loading';
import Icon from '../Icon/Icon';
import {
  useGetMenuItemsQuery,
  useDeleteMenuItemMutation,
  useBulkDeleteMenuItemsMutation,
} from '@services/entityManagerApi';
import { useGetEntityQuery } from '../../store/services/adminApi';
import {
  useToggleMenuItemAvailabilityMutation,
  useAiCategorizeItemsMutation,
  useBulkUpdateCategoryMutation,
} from '@services/foodOrderApi';
import ConfirmationModal from '../ConfirmationModal';
import AddEditMenuModal from '../../features/EntityManager/Menu/AddEditMenuModal';
import MenuUploadModal from '../../features/EntityManager/Menu/MenuUploadModal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../features/BookingOverview/ui/select';
import { Card, CardContent } from '../../features/BookingOverview/ui/card';
import ScrollableTabs from './ScrollableTabs';
import { useSelector } from 'react-redux';
import DashboardHeader from '../DashboardHeader';
import AdminPortalHeader from '../AdminPortalHeader';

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

const SharedMenuManagement = ({ variant = 'entity' }) => {
  const isAdmin = variant === 'admin';
  const { data: response, isLoading } = useGetMenuItemsQuery();
  const [deleteMenuItem] = useDeleteMenuItemMutation();
  const [bulkDeleteMenuItems, { isLoading: isBulkDeleting }] = useBulkDeleteMenuItemsMutation();

  // Fetch all entities for the admin entity filter dropdown
  const { data: allEntitiesData } = useGetEntityQuery(
    { limit: 1000 },
    { skip: !isAdmin },
  );
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();
  const [aiCategorize, { isLoading: isCategorizingAI }] = useAiCategorizeItemsMutation();
  const [bulkUpdateCategory, { isLoading: isUpdatingCategory }] = useBulkUpdateCategoryMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [menuModal, setMenuModal] = useState({ isOpen: false, item: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });
  const [bulkDeleteModal, setBulkDeleteModal] = useState({ isOpen: false });
  const [isDeleting, setIsDeleting] = useState(false);

  // Categorization state
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [aiSuggestions, setAiSuggestions] = useState(null); // { _id -> suggestedCategory }
  const [bulkCategory, setBulkCategory] = useState('');

  // Fallback for entity ID if in entity mode
  const currentEntityId = useSelector(
    (s) =>
      s?.entities?.currentEntityId ||
      s?.currentUserData?.currentUser?.entity_id ||
      s?.currentUserData?.currentUser?.entityId ||
      s?.auth?.user?.entityId ||
      s?.auth?.user?.entity_id ||
      s?.auth?.entity_id,
  );

  const activeEntityId = isAdmin ? (entityFilter !== 'all' ? entityFilter : null) : currentEntityId;

  const items = useMemo(() => {
    const raw = Array.isArray(response?.menuItems)
      ? response.menuItems
      : Array.isArray(response)
        ? response
        : [];
    return raw;
  }, [response]);

  const entities = useMemo(() => {
    if (!isAdmin) return [];
    // Use the dedicated admin entities API data so ALL entities are listed,
    // not just those that happen to have menu items in the current page.
    if (allEntitiesData?.data && Array.isArray(allEntitiesData.data)) {
      return allEntitiesData.data.map((e) => ({ id: e._id, name: e.name }));
    }
    // Fallback: derive from loaded menu items (shows fewer entities)
    const entityMap = {};
    items.forEach((item) => {
      const eid = item.entity?._id || item.entity;
      const ename = item.entity?.name || 'Unknown';
      if (eid && !entityMap[eid]) entityMap[eid] = ename;
    });
    return Object.entries(entityMap).map(([id, name]) => ({ id, name }));
  }, [items, isAdmin, allEntitiesData]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.entity?.name?.toLowerCase().includes(searchQuery.toLowerCase());

      const itemEntityId = item.entity?._id || item.entity;
      const matchesEntity = !isAdmin || entityFilter === 'all' || itemEntityId === entityFilter;

      const matchesFoodType = foodTypeFilter === 'all' || item.foodType === foodTypeFilter;
      const matchesCategory = categoryFilter === 'all' || item.buyingCategory === categoryFilter;

      return matchesSearch && matchesEntity && matchesFoodType && matchesCategory;
    });
  }, [items, searchQuery, entityFilter, foodTypeFilter, categoryFilter, isAdmin]);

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

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    try {
      const itemIds = [...selectedIds];
      await bulkDeleteMenuItems({ itemIds }).unwrap();
      toastService.success(`${itemIds.length} items deleted successfully`);
      setBulkDeleteModal({ isOpen: false });
      setSelectedIds(new Set());
    } catch {
      toastService.error('Failed to delete selected items');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleAvailability(id).unwrap();
    } catch {
      toastService.error('Failed to toggle availability');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAllFiltered = () => {
    if (selectedIds.size === filteredItems.length && filteredItems.length > 0) {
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

  const handleAddAction = (actionType) => {
    if (isAdmin && entityFilter === 'all') {
      toastService.info('Please select a specific entity from the dropdown first.');
      return;
    }
    if (actionType === 'add') {
      setMenuModal({ isOpen: true, item: null });
    } else {
      setShowUploadModal(true);
    }
  };

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loading />
      </div>
    );

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc]">
      {isAdmin ? (
        <AdminPortalHeader title="Menu Management" />
      ) : (
        <div className="sticky top-0 !pt-0 z-40 w-full">
          <DashboardHeader title="Menu Management" />
        </div>
      )}

      {/* Modals */}
      <AddEditMenuModal
        isOpen={menuModal.isOpen}
        onClose={() => setMenuModal({ isOpen: false, item: null })}
        item={menuModal.item}
        entityId={activeEntityId}
      />
      <MenuUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        entityId={activeEntityId}
      />
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
        onConfirm={handleDelete}
        title="Delete Menu Item"
        message={`Are you sure you want to delete "${deleteModal.name}"? This cannot be undone.`}
        confirmButtonText={isDeleting ? 'Deleting...' : 'Delete Item'}
        confirmButtonClass="bg-red-600"
      />
      <ConfirmationModal
        isOpen={bulkDeleteModal.isOpen}
        onClose={() => setBulkDeleteModal({ isOpen: false })}
        onConfirm={handleBulkDelete}
        title="Delete Selected Items"
        message={`Are you sure you want to delete ${selectedIds.size} selected items? This cannot be undone.`}
        confirmButtonText={isBulkDeleting ? 'Deleting...' : 'Delete Selected'}
        confirmButtonClass="bg-red-600"
      />

      <div className="flex-1 w-full pb-20">
        {/* Simple Clean Header replacing Luminous UI to avoid over-complicating */}
        <div className="bg-white border-b border-slate-200 px-6 py-8">
          <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="p-4 bg-[#0d9488]/10 text-[#0d9488] rounded-2xl">
                <MdRestaurantMenu className="text-5xl" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
                  {isAdmin ? 'Menu Ecosystem' : 'Your Menu Hub'}
                </h1>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-sm font-medium text-slate-500">
                    {filteredItems.length} of {items.length} Items
                  </span>
                  {uncategorizedCount > 0 && (
                    <span className="px-2.5 py-0.5 text-xs font-semibold bg-amber-50 text-amber-600 rounded-md">
                      {uncategorizedCount} Uncategorized
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleAddAction('upload')}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-sm"
              >
                <IoCloudUploadOutline className="text-lg" />
                Upload Menu
              </button>
              <button
                onClick={() => handleAddAction('add')}
                className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#0d9488] rounded-lg hover:bg-[#0f766e] transition shadow-md"
              >
                <IoAddCircleOutline className="text-xl" />
                Add Item
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto px-6 mt-8">
          {/* Filters Area with Pill Tabs inspiration */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-8">
            <div className="flex flex-col xl:flex-row gap-4 justify-between">
              <div className="flex flex-col md:flex-row gap-4 w-full xl:w-auto">
                {isAdmin && (
                  <div className="w-full md:w-[220px] shrink-0">
                    <Select value={entityFilter} onValueChange={setEntityFilter}>
                      <SelectTrigger className="bg-slate-50 border border-slate-200 rounded-lg h-11 px-4 text-sm font-medium">
                        <SelectValue placeholder="Select Entity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Entities</SelectItem>
                        {entities.map((e) => (
                          <SelectItem key={e.id} value={e.id}>
                            {e.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="relative w-full md:w-80">
                  <Icon
                    name="Search"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5"
                  />
                  <input
                    type="text"
                    placeholder="Search items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 h-11 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/20 focus:border-[#0d9488] transition"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-2 md:mt-0">
                {selectedIds.size > 0 && (
                  <div className="flex flex-wrap items-center gap-2 bg-teal-50 border border-teal-100 p-1.5 rounded-lg w-full sm:w-auto">
                    <select
                      value={bulkCategory}
                      onChange={(e) => setBulkCategory(e.target.value)}
                      className="bg-transparent border-none text-xs font-semibold text-teal-800 outline-none px-2 py-1 flex-1 sm:flex-none min-w-[130px]"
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
                      className="px-3 py-1.5 bg-teal-600 text-white rounded text-xs font-bold disabled:opacity-50 shrink-0"
                    >
                      Apply
                    </button>
                    <button
                      onClick={() => setBulkDeleteModal({ isOpen: true })}
                      disabled={isBulkDeleting}
                      className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-100 rounded text-xs font-bold shadow-sm hover:bg-red-100 transition disabled:opacity-50 flex items-center gap-1 shrink-0"
                    >
                      <FiTrash2 size={12} />
                      Delete Selected
                    </button>
                  </div>
                )}
                <button
                  onClick={handleAiCategorize}
                  disabled={isCategorizingAI}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-bold shadow-sm hover:bg-indigo-100 transition disabled:opacity-50"
                >
                  <MdAutoFixHigh size={16} className={isCategorizingAI ? 'animate-pulse' : ''} />
                  {isCategorizingAI ? 'Analyzing...' : 'AI Categorize'}
                </button>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-5">
              <div className="flex flex-col gap-2 w-full">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Dietary Preferences</span>
                <div className="flex items-center w-full">
                <ScrollableTabs
                  items={['all', 'veg', 'non-veg', 'egg', 'vegan']}
                  activeItem={foodTypeFilter}
                  onItemClick={setFoodTypeFilter}
                  getLabel={(ft) => (ft === 'all' ? 'All Types' : FOOD_TYPE_LABELS[ft] || ft)}
                  getButtonClassName={(ft, isActive) =>
                    `px-4 py-2 text-xs font-bold rounded-full transition-all whitespace-nowrap ${
                      isActive
                        ? ft === 'all' ? 'bg-[#0d9488] text-white shadow-md' : 'text-white shadow-md'
                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100'
                    }`
                  }
                  getButtonStyle={(ft, isActive) => (isActive && ft !== 'all' ? { backgroundColor: FOOD_TYPE_COLORS[ft] || '#0d9488' } : {})}
                  showScrollButtons={false}
                />
              </div>
              </div>
              <div className="flex flex-col gap-2 w-full pt-1 border-t border-slate-50">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Menu Categories</span>
                <div className="flex items-center w-full">
                <ScrollableTabs
                  items={['all', ...BUYING_CATEGORIES]}
                  activeItem={categoryFilter}
                  onItemClick={setCategoryFilter}
                  getLabel={(cat) => (cat === 'all' ? 'All Categories' : cat)}
                  getButtonClassName={(cat, isActive) =>
                    `px-5 py-2.5 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-lg'
                        : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 shadow-sm hover:shadow'
                    }`
                  }
                />
              </div>
            </div>
          </div>
        </div>

          {/* AI Suggestions Banner */}
          {aiSuggestions && (
            <div className="p-4 sm:p-6 bg-indigo-50 border border-indigo-100 rounded-xl mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-white rounded-lg shadow-sm border border-indigo-50">
                  <MdAutoFixHigh className="text-xl text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-indigo-900">AI Categorization Complete</p>
                  <p className="text-xs font-medium text-indigo-700/80 mt-0.5">
                    Suggested categories for {Object.keys(aiSuggestions).length} items.
                  </p>
                </div>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setAiSuggestions(null)}
                  className="flex-1 sm:flex-none px-4 py-2 bg-white text-slate-600 rounded-lg text-xs font-bold border border-slate-200 hover:bg-slate-50 transition"
                >
                  Dismiss
                </button>
                <button
                  onClick={handleApplyAiSuggestions}
                  disabled={isUpdatingCategory}
                  className="flex-1 sm:flex-none px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition shadow-sm shadow-indigo-200"
                >
                  Apply Changes
                </button>
              </div>
            </div>
          )}

          {/* Grid Display */}
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-slate-200 border-dashed">
              <div className="p-6 bg-slate-50 rounded-full mb-4">
                <MdRestaurantMenu className="text-6xl text-slate-300" />
              </div>
              <p className="font-semibold text-slate-500">No menu items found</p>
              <p className="text-sm text-slate-400 mt-1">
                Try adjusting your filters or adding new items.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div
                className="col-span-full mb-2 -mt-2 flex items-center gap-2 cursor-pointer w-max group"
                onClick={selectAllFiltered}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.size === filteredItems.length && filteredItems.length > 0}
                  onChange={selectAllFiltered}
                  className="rounded text-[#0d9488] focus:ring-[#0d9488] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-800 transition">
                  Select All Filtered Items
                </span>
              </div>

              {filteredItems.map((item) => {
                const hasSuggestion = aiSuggestions?.[item._id];
                const isSelected = selectedIds.has(item._id);

                return (
                  <Card
                    key={item._id}
                    className={`group transition-all duration-300 overflow-hidden relative bg-white border ${
                      isSelected
                        ? 'ring-2 ring-[#0d9488] border-[#0d9488] shadow-md'
                        : 'border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1'
                    }`}
                  >
                    <CardContent className="p-0">
                      {/* Item Image */}
                      <div className="h-48 w-full relative overflow-hidden bg-slate-100">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <MdRestaurantMenu className="text-6xl text-slate-200" />
                          </div>
                        )}

                        <div
                          className={`absolute top-3 left-3 z-20 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-[#0d9488] text-white shadow-md'
                              : 'bg-white/90 backdrop-blur-sm text-slate-300 shadow-sm hover:scale-105'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelect(item._id);
                          }}
                        >
                          <FiCheck
                            className={`transition-all ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                            strokeWidth={3}
                            size={18}
                          />
                        </div>

                        <div className="absolute top-3 right-3 z-20 flex flex-col gap-2 items-end">
                          <span
                            className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md shadow-sm backdrop-blur-md ${item.isAvailable ? 'bg-white/90 text-emerald-600' : 'bg-red-500 text-white'}`}
                          >
                            {item.isAvailable ? 'Active' : 'Hidden'}
                          </span>
                          <div
                            className="w-6 h-6 rounded-md flex items-center justify-center shadow-sm bg-white/90 backdrop-blur-md"
                            title={FOOD_TYPE_LABELS[item.foodType] || 'Veg'}
                          >
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#ccc' }}
                            />
                          </div>
                        </div>

                        {hasSuggestion && (
                          <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-[1px] flex items-center justify-center animate-fadeIn">
                            <div className="bg-indigo-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5">
                              <MdAutoFixHigh /> AI Suggested
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h3 className="text-base font-bold text-slate-800 leading-tight group-hover:text-[#0d9488] transition-colors line-clamp-1 flex-1">
                            {item.name}
                          </h3>
                          <span className="text-lg font-black text-slate-900 shrink-0">
                            ₹{item.price}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 line-clamp-2 min-h-[32px] mb-4">
                          {item.description || 'No description provided.'}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-5">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${hasSuggestion ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}
                          >
                            {hasSuggestion
                              ? aiSuggestions[item._id]
                              : item.buyingCategory || item.category || 'Other'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setMenuModal({ isOpen: true, item })}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              title="Edit"
                            >
                              <FiEdit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleToggle(item._id)}
                              className={`p-2 rounded-lg transition ${item.isAvailable ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50' : 'text-red-400 hover:text-white hover:bg-red-500'}`}
                              title="Toggle Visibility"
                            >
                              <Icon name="RefreshIcon" className="w-[16px] h-[16px]" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            {item.entity?.name && (
                              <span className="text-[10px] font-semibold text-slate-400 max-w-[100px] truncate">
                                {item.entity.name}
                              </span>
                            )}
                            <button
                              onClick={() =>
                                setDeleteModal({ isOpen: true, id: item._id, name: item.name })
                              }
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SharedMenuManagement;
