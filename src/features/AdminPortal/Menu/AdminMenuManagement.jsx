import React, { useState, useMemo } from 'react';
import { MdRestaurantMenu, MdAutoFixHigh } from 'react-icons/md';
import { FiEdit2, FiTrash2, FiEye, FiCheck, FiFilter } from 'react-icons/fi';
import { IoClose, IoAddCircleOutline } from 'react-icons/io5';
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
import { Card, CardContent } from '../../BookingOverview/ui/card';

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

const AdminMenuManagement = () => {
  const { data: response, isLoading, error, refetch } = useGetMenuItemsQuery();
  const [deleteMenuItem] = useDeleteMenuItemMutation();
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();
  const [editMenuItem] = useEditMenuItemMutation();
  const [aiCategorize, { isLoading: isCategorizingAI }] = useAiCategorizeItemsMutation();
  const [bulkUpdateCategory, { isLoading: isUpdatingCategory }] = useBulkUpdateCategoryMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [menuModal, setMenuModal] = useState({ isOpen: false, item: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  // Categorization state
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [aiSuggestions, setAiSuggestions] = useState(null); // { _id -> suggestedCategory }
  const [bulkCategory, setBulkCategory] = useState('');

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

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loading />
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-gray-50/50 p-6 lg:p-8">
      {/* Modals */}
      <AddEditMenuModal
        isOpen={menuModal.isOpen}
        onClose={() => setMenuModal({ isOpen: false, item: null })}
        item={menuModal.item}
        entityId={entityFilter !== 'all' ? entityFilter : null}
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

      <div className="max-w-[1600px] mx-auto">
        {/* Header Section */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 mb-10">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-gradient-to-br from-[#20B08E] to-[#128a6d] rounded-2xl shadow-xl shadow-[#20B08E]/20">
              <MdRestaurantMenu className="text-4xl text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Menu Ecosystem</h2>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-white border border-[#20B08E]/20 text-[#20B08E] rounded-full shadow-sm">
                  {filteredItems.length} of {items.length} Items
                </span>
                {uncategorizedCount > 0 && (
                  <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-orange-50 text-orange-600 border border-orange-100 rounded-full">
                    {uncategorizedCount} Uncategorized
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
            {/* Search */}
            <div className="relative group flex-1">
              <Icon name="Search" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-[#20B08E]" />
              <input
                type="text"
                placeholder="Search items, entities, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all min-w-[320px] shadow-sm"
              />
            </div>
            
            <button
              onClick={() => {
                if (entityFilter === 'all') {
                  toastService.info('Please select a specific entity from the dropdown to add an item.');
                  return;
                }
                setMenuModal({ isOpen: true, item: null });
              }}
              className="flex items-center justify-center gap-2.5 px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              <IoAddCircleOutline size={20} />
              Add Item
            </button>
          </div>
        </div>

        {/* Filters & Bulk Actions */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm mb-8 space-y-6">
          <div className="flex flex-wrap items-center gap-4">
             <div className="w-[200px]">
                <Select value={entityFilter} onValueChange={setEntityFilter}>
                  <SelectTrigger className="bg-slate-50 border-none rounded-xl h-11 px-4 text-xs font-bold uppercase tracking-widest">
                    <SelectValue placeholder="Entity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Entities</SelectItem>
                    {entities.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
             </div>

             <div className="w-[220px]">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="bg-slate-50 border-none rounded-xl h-11 px-4 text-xs font-bold uppercase tracking-widest">
                    <SelectValue placeholder="WL Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {BUYING_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
             </div>

             <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {['all', 'veg', 'non-veg', 'egg', 'vegan'].map(ft => (
                   <button
                    key={ft}
                    onClick={() => setFoodTypeFilter(ft)}
                    className={`px-4 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                      foodTypeFilter === ft 
                        ? 'bg-slate-900 text-white shadow-md' 
                        : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                    }`}
                   >
                     {ft === 'all' ? 'All Types' : ft}
                   </button>
                ))}
             </div>

             <div className="ml-auto flex items-center gap-3">
                {selectedIds.size > 0 && (
                   <div className="flex items-center gap-3 p-1.5 bg-[#20B08E]/5 border border-[#20B08E]/10 rounded-2xl animate-fadeIn">
                      <select
                        value={bulkCategory}
                        onChange={(e) => setBulkCategory(e.target.value)}
                        className="bg-white border-none rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest outline-none shadow-sm"
                      >
                        <option value="">Assign To...</option>
                        {BUYING_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <button
                        onClick={handleBulkCategoryUpdate}
                        disabled={!bulkCategory || isUpdatingCategory}
                        className="px-5 py-2.5 bg-[#20B08E] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md disabled:opacity-50 hover:bg-[#1a9a7d] transition-all"
                      >
                        Apply ({selectedIds.size})
                      </button>
                   </div>
                )}
                <button
                  onClick={handleAiCategorize}
                  disabled={isCategorizingAI}
                  className="flex items-center gap-2.5 px-6 py-3 bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:shadow-[#8b5cf6]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50"
                >
                  <MdAutoFixHigh size={18} className={isCategorizingAI ? 'animate-pulse' : ''} />
                  {isCategorizingAI ? 'AI Analyzing...' : 'AI Categorize'}
                </button>
             </div>
          </div>

          {/* AI Suggestions Banner */}
          {aiSuggestions && (
             <div className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-3xl animate-fadeIn flex items-center justify-between">
                <div className="flex items-center gap-5">
                   <div className="p-3 bg-white rounded-2xl shadow-sm">
                      <MdAutoFixHigh className="text-2xl text-indigo-600" />
                   </div>
                   <div>
                      <p className="text-sm font-black text-indigo-950 uppercase tracking-wide">AI Categorization Complete</p>
                      <p className="text-xs font-bold text-indigo-600/70 mt-0.5">We've suggested buying categories for {Object.keys(aiSuggestions).length} items based on their names and descriptions.</p>
                   </div>
                </div>
                <div className="flex gap-3">
                   <button onClick={() => setAiSuggestions(null)} className="px-5 py-2.5 bg-white text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-100 hover:bg-slate-50 transition-all">Dismiss</button>
                   <button onClick={handleApplyAiSuggestions} disabled={isUpdatingCategory} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">Apply All Changes</button>
                </div>
             </div>
          )}
        </div>

        {/* Grid Display */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-slate-300">
            <div className="p-10 bg-slate-50 rounded-full mb-8">
              <MdRestaurantMenu className="text-6xl opacity-10" />
            </div>
            <p className="font-black text-lg uppercase tracking-[0.2em]">No Items Found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
            <div 
              className="absolute top-0 left-0 p-4 z-10 flex items-center gap-2 bg-white/80 backdrop-blur-md border-b border-r border-slate-100 rounded-br-2xl cursor-pointer hover:bg-white transition-all shadow-sm"
              onClick={selectAllFiltered}
            >
              <input 
                type="checkbox" 
                checked={selectedIds.size === filteredItems.length && filteredItems.length > 0} 
                onChange={selectAllFiltered}
                className="rounded-md accent-[#20B08E] w-4 h-4 cursor-pointer"
              />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Select All filtered</span>
            </div>

            {filteredItems.map((item) => {
              const hasSuggestion = aiSuggestions?.[item._id];
              const isSelected = selectedIds.has(item._id);

              return (
                <Card
                  key={item._id}
                  className={`group transition-all duration-500 border-0 overflow-hidden relative ${
                    isSelected ? 'ring-2 ring-[#20B08E] shadow-xl' : 'shadow-sm hover:shadow-2xl hover:-translate-y-2'
                  }`}
                  style={{ borderRadius: '28px' }}
                >
                  <CardContent className="p-0">
                    {/* Item Image */}
                    <div className="h-56 w-full relative overflow-hidden bg-slate-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <MdRestaurantMenu className="text-5xl text-slate-200" />
                        </div>
                      )}
                      
                      {/* Overlay selection */}
                      <div 
                        className={`absolute top-4 left-4 z-20 w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-300 ${
                          isSelected ? 'bg-[#20B08E] text-white shadow-xl ring-4 ring-white border border-[#20B08E] scale-105' : 'bg-white/95 backdrop-blur-md text-slate-300 shadow-sm border border-slate-200 hover:scale-110 hover:shadow-md'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(item._id);
                        }}
                      >
                        <FiCheck className={`transition-all duration-300 ${isSelected ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} strokeWidth={3.5} size={24} />
                      </div>

                      {/* Selected Image Overlay */}
                      <div className={`absolute inset-0 bg-[#20B08E]/20 pointer-events-none transition-opacity duration-300 z-10 ${isSelected ? 'opacity-100' : 'opacity-0'}`} />

                      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 items-end">
                        <span className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg backdrop-blur-md ${item.isAvailable ? 'bg-white/90 text-[#20B08E]' : 'bg-red-500 text-white'}`}>
                          {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                        </span>
                        <div className="flex gap-2">
                           <div className="w-8 h-8 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center text-slate-800 shadow-lg border border-white/50">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#ccc' }} />
                           </div>
                        </div>
                      </div>

                      {hasSuggestion && (
                         <div className="absolute inset-0 bg-indigo-600/10 backdrop-blur-[2px] flex items-center justify-center animate-fadeIn">
                            <div className="bg-indigo-600 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-2xl flex items-center gap-2">
                               <MdAutoFixHigh /> AI Suggested
                            </div>
                         </div>
                      )}
                    </div>

                    <div className="p-7">
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-[10px] font-black text-[#20B08E] uppercase tracking-[0.2em]">{item.category}</p>
                        <span className="text-xl font-black text-slate-900 tracking-tighter">₹{item.price}</span>
                      </div>

                      <h3 className="text-lg font-black text-slate-800 leading-tight mb-2 group-hover:text-[#20B08E] transition-colors">{item.name}</h3>
                      <p className="text-xs font-bold text-slate-400 line-clamp-2 mb-6 h-8 leading-relaxed">{item.description || 'No description provided.'}</p>

                      <div className="flex items-center gap-3 mb-8">
                         <div className={`flex-1 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-center transition-all ${hasSuggestion ? 'bg-indigo-600 text-white shadow-lg ring-4 ring-indigo-100' : 'bg-slate-100 text-slate-600'}`}>
                            {hasSuggestion ? aiSuggestions[item._id] : (item.buyingCategory || 'Other')}
                         </div>
                      </div>

                      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                        <div className="flex items-center gap-3">
                           <button 
                            onClick={() => setMenuModal({ isOpen: true, item })}
                            className="p-3 bg-slate-50 text-slate-500 hover:bg-slate-900 hover:text-white rounded-2xl transition-all shadow-sm"
                            title="Edit"
                           >
                             <FiEdit2 size={18} />
                           </button>
                           <button 
                            onClick={() => handleToggle(item._id)}
                            className={`p-3 rounded-2xl transition-all shadow-sm ${item.isAvailable ? 'bg-slate-50 text-slate-500 hover:bg-amber-500 hover:text-white' : 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white'}`}
                            title="Toggle Stock"
                           >
                             <Icon name="RefreshIcon" className="w-[18px] h-[18px]" />
                           </button>
                        </div>

                        <button 
                          onClick={() => setDeleteModal({ isOpen: true, id: item._id, name: item.name })}
                          className="p-3 bg-red-50 text-red-400 hover:bg-red-600 hover:text-white rounded-2xl transition-all shadow-sm"
                          title="Delete"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                      
                      <div className="mt-4 flex items-center justify-between">
                         <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest truncate max-w-[150px]">
                           {item.entity?.name}
                         </p>
                         {item.customizations?.length > 0 && (
                            <div className="flex items-center gap-1.5 text-[9px] font-black text-[#20B08E] uppercase tracking-widest bg-[#20B08E]/5 px-2 py-1 rounded-lg">
                               <Icon name="Setting" className="w-3 h-3" />
                               {item.customizations.length} Mods
                            </div>
                         )}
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
  );
};

export default AdminMenuManagement;
