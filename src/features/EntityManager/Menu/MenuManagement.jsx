import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link, useOutletContext, useNavigate } from 'react-router-dom';
import { IoEyeOutline, IoAddCircleOutline, IoCloudUploadOutline } from 'react-icons/io5';
import { FiEdit2, FiTrash2, FiCheck } from 'react-icons/fi';
import { MdRestaurantMenu, MdAutoFixHigh } from 'react-icons/md';
import Loading from '../../../components/Loading';
import { useGetMenuItemsQuery, useDeleteMenuItemMutation } from '@services/entityManagerApi';
import {
  useToggleMenuItemAvailabilityMutation,
  useAiCategorizeItemsMutation,
  useBulkUpdateCategoryMutation,
} from '@services/foodOrderApi';
import toastService from '../../../utils/toastService';
import MenuUploadModal from './MenuUploadModal';
import ConfirmationModal from '../../../components/ConfirmationModal';
import AddEditMenuModal from './AddEditMenuModal';
import Icon from '../../../components/Icon/Icon';
import DashboardHeader from '../../../components/DashboardHeader';

const BUYING_CATEGORIES = [
  'All',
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

const MenuManagement = () => {
  const { data: response, error, isLoading } = useGetMenuItemsQuery();
  const [deleteMenuItem] = useDeleteMenuItemMutation();
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();
  const [aiCategorize, { isLoading: isCategorizingAI }] = useAiCategorizeItemsMutation();
  const [bulkUpdateCategory, { isLoading: isUpdatingCategory }] = useBulkUpdateCategoryMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [menuModal, setMenuModal] = useState({ isOpen: false, item: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  // Categorization state
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [aiSuggestions, setAiSuggestions] = useState(null); // { _id -> suggestedCategory }
  const [bulkCategory, setBulkCategory] = useState('');

  const entityId = useSelector(
    (s) =>
      s?.entities?.currentEntityId ||
      s?.currentUserData?.currentUser?.entity_id ||
      s?.currentUserData?.currentUser?.entityId ||
      s?.auth?.user?.entityId ||
      s?.auth?.user?.entity_id ||
      s?.auth?.entity_id,
  );

  const navigate = useNavigate();

  const items = useMemo(() => {
    const raw = Array.isArray(response?.menuItems)
      ? response.menuItems
      : Array.isArray(response)
        ? response
        : [];
    return raw;
  }, [response]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = activeCategory === 'All' || item.buyingCategory === activeCategory;

      const matchesFoodType = foodTypeFilter === 'all' || item.foodType === foodTypeFilter;

      return matchesSearch && matchesCategory && matchesFoodType;
    });
  }, [items, searchQuery, activeCategory, foodTypeFilter]);

  const groupedItems = useMemo(() => {
    const grouped = {};
    filteredItems.forEach((item) => {
      const cat = (item.buyingCategory && item.buyingCategory !== 'Other')
        ? item.buyingCategory
        : (item.category || 'Other');
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(item);
    });
    return grouped;
  }, [filteredItems]);

  const handleDelete = async () => {
    if (!deleteModal.id) return;
    setIsDeleting(true);
    try {
      await deleteMenuItem(deleteModal.id).unwrap();
      toastService.success('Item deleted successfully');
      setDeleteModal({ isOpen: false, id: null, name: '' });
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to delete item');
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
  if (error) return <div className="p-8 text-center text-red-500">Error loading menu items.</div>;

  return (
    <>
      <DashboardHeader title="Menu Management" />
      <div className="w-full min-h-screen bg-gray-100 p-3 lg:p-4">
        <div className="max-w-[1400px] mx-auto mb-6">
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 pt-3 md:pt-0">
                <MdRestaurantMenu className="text-3xl sm:text-4xl text-[#0d9488]" />
                <span className="px-3 py-1 text-xs sm:text-sm font-semibold bg-white text-[#0d9488] border border-primary/20 rounded-full shadow-sm">
                  {items.length} Total Items
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="flex items-center gap-2 px-3 py-2 text-sm sm:text-base font-medium text-[#0d9488] border border-primary rounded-lg hover:bg-[#0d9488]/5 transition"
                >
                  <IoCloudUploadOutline className="text-base sm:text-lg" />
                  Upload Menu
                </button>
                <button
                  onClick={() => setMenuModal({ isOpen: true, item: null })}
                  className="flex items-center gap-2 px-4 py-2 text-sm sm:px-5 sm:py-2.5 sm:text-base font-semibold text-white bg-[#0d9488] rounded-lg hover:shadow-lg transition-all shadow-md"
                >
                  <IoAddCircleOutline className="text-lg sm:text-xl" />
                  Add Item
                </button>
              </div>
            </div>

            {/* Search and Food Type Filter Row */}
            <div className="flex flex-col xl:flex-row xl:items-center gap-4 mb-5">
              <div className="relative w-full xl:flex-1">
                <Icon name="Search" className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="Search items, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-1.5 text-sm sm:text-base bg-white/50 border border-white/60 rounded-lg focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 justify-start xl:justify-end w-full xl:w-auto mt-2 xl:mt-0">
                {['all', 'veg', 'non-veg', 'egg', 'vegan'].map((ft) => (
                  <button
                    key={ft}
                    onClick={() => setFoodTypeFilter(ft)}
                    className={`px-3 py-2 text-[11px] sm:text-xs font-semibold rounded-lg border transition-all duration-300 ${
                      foodTypeFilter === ft
                        ? ft === 'all'
                          ? 'bg-[#0d9488] text-white border-primary shadow-lg'
                          : `text-white border-transparent shadow-lg`
                        : 'bg-white/50 backdrop-blur-md text-gray-600 border-white/60 hover:border-[#20B08E]/30 hover:bg-[#20B08E]/5'
                    }`}
                    style={
                      foodTypeFilter === ft && ft !== 'all'
                        ? { backgroundColor: FOOD_TYPE_COLORS[ft] }
                        : {}
                    }
                  >
                    {ft === 'all' ? 'All Types' : FOOD_TYPE_LABELS[ft]}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Pills & Bulk Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide flex-1">
                {BUYING_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-all duration-300 ${
                      activeCategory === cat
                        ? 'bg-gradient-to-r from-[#20B08E] to-[#128a6d] text-white shadow-lg shadow-[#20B08E]/20'
                        : 'bg-white/50 backdrop-blur-md text-gray-600 border border-white/60 hover:border-[#20B08E] hover:text-[#20B08E] hover:bg-white/80'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {selectedIds.size > 0 && (
                   <div className="flex items-center gap-3 p-1.5 bg-[#20B08E]/5 border border-[#20B08E]/10 rounded-2xl animate-fadeIn">
                      <select
                        value={bulkCategory}
                        onChange={(e) => setBulkCategory(e.target.value)}
                        className="bg-white border-none rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest outline-none shadow-sm"
                      >
                        <option value="">Assign To...</option>
                        {BUYING_CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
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
               <div className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-3xl animate-fadeIn flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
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
                     <button onClick={() => setAiSuggestions(null)} className="px-5 py-2.5 bg-white text-gray-500 rounded-xl text-[10px] font-black uppercase tracking-widest border border-gray-100 hover:bg-gray-50 transition-all">Dismiss</button>
                     <button onClick={handleApplyAiSuggestions} disabled={isUpdatingCategory} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">Apply All Changes</button>
                  </div>
               </div>
            )}
          </div>
        </div>

        {/* Grid */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <MdRestaurantMenu className="text-6xl mb-4 opacity-30" />
            <p className="text-lg font-medium">No menu items found</p>
            <p className="text-sm mt-1">Try adjusting your filters or add new items.</p>
          </div>
        ) : (
          <div className="space-y-8 relative pt-14">
            <div 
              className="absolute top-0 left-0 p-4 z-10 flex items-center gap-2 bg-white/80 backdrop-blur-md border border-gray-100 rounded-2xl cursor-pointer hover:bg-white transition-all shadow-sm"
              onClick={selectAllFiltered}
            >
              <input 
                type="checkbox" 
                checked={selectedIds.size === filteredItems.length && filteredItems.length > 0} 
                onChange={selectAllFiltered}
                className="rounded-md accent-[#20B08E] w-4 h-4 cursor-pointer"
              />
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Select All filtered</span>
            </div>

            {Object.entries(groupedItems)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([categoryName, itemsInCategory]) => (
                <div key={categoryName}>
                  <div className="flex items-center gap-3 mb-4">
                    <h2 className="text-xl font-bold text-gray-800">{categoryName}</h2>
                    <span className="px-2.5 py-1 text-xs font-semibold bg-[#0d9488]/10 text-[#0d9488] rounded-full">
                      {itemsInCategory.length} {itemsInCategory.length === 1 ? 'Item' : 'Items'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {itemsInCategory.map((item) => {
                      const hasSuggestion = aiSuggestions?.[item._id];
                      const isSelected = selectedIds.has(item._id);

                      return (
                      <div
                        key={item._id}
                        className={`bg-white/70 backdrop-blur-xl rounded-lg overflow-hidden shadow-lg shadow-gray-900/20 border transition-all duration-300 group ${
                          !item.isAvailable ? 'opacity-70 grayscale-[0.5]' : ''
                        } ${
                          isSelected ? 'ring-2 ring-[#20B08E] border-[#20B08E]' : 'border-white/60 hover:shadow-[0_20px_40px_-15px_rgba(32,176,142,0.15)] hover:-translate-y-1.5'
                        }`}
                      >
                        {/* Image */}
                        <div className="relative h-36 sm:h-44 bg-gray-100 overflow-hidden">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <MdRestaurantMenu className="text-3xl sm:text-4xl text-gray-300" />
                            </div>
                          )}

                          {/* Overlay selection */}
                          <div 
                            className={`absolute top-3 left-3 z-30 w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-300 ${
                              isSelected ? 'bg-[#20B08E] text-white shadow-xl ring-4 ring-white border border-[#20B08E] scale-105' : 'bg-white/95 backdrop-blur-md text-gray-400 shadow-sm border border-gray-200 hover:scale-110 hover:shadow-md'
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSelect(item._id);
                            }}
                          >
                            <FiCheck className={`transition-all duration-300 ${isSelected ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} strokeWidth={3.5} size={24} />
                          </div>

                          {/* Selected Image Overlay */}
                          <div className={`absolute inset-0 bg-[#20B08E]/20 pointer-events-none transition-opacity duration-300 z-20 ${isSelected ? 'opacity-100' : 'opacity-0'}`} />

                          {hasSuggestion && (
                             <div className="absolute inset-0 bg-indigo-600/10 backdrop-blur-[2px] flex items-center justify-center animate-fadeIn z-20">
                                <div className="bg-indigo-600 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-2xl flex items-center gap-2">
                                   <MdAutoFixHigh /> AI Suggested
                                </div>
                             </div>
                          )}

                          {/* Food Type Badge */}
                          <span
                            className="absolute bottom-3 left-3 z-30 px-2 py-0.5 text-[10px] sm:text-xs font-semibold text-white rounded shadow-sm"
                            style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#6b7280' }}
                          >
                            {FOOD_TYPE_LABELS[item.foodType] || 'Veg'}
                          </span>

                          {/* Recommended Badge */}
                          {item.isRecommended && (
                            <span className="absolute top-3 right-3 z-30 px-3 py-1 text-[10px] font-semibold tracking-widest uppercase text-amber-900 bg-amber-100/80 backdrop-blur-md rounded-full shadow-sm border border-amber-200/50">
                              ⭐ Featured
                            </span>
                          )}

                          {/* Customizations Badge */}
                          {item.customizations?.length > 0 && (
                            <span className="absolute top-10 right-3 z-30 px-3 py-1 text-[10px] font-semibold tracking-widest uppercase text-teal-900 bg-teal-100/80 backdrop-blur-md rounded-full shadow-sm border border-teal-200/50 mt-1">
                              🛠 Customizable
                            </span>
                          )}

                          {/* Availability Toggle */}
                          <button
                            onClick={() => handleToggle(item._id)}
                            className={`absolute bottom-3 right-3 z-30 px-3 py-1 text-[10px] font-semibold tracking-widest uppercase rounded-full backdrop-blur-md border transition-all duration-300 ${
                              item.isAvailable
                                ? 'bg-green-100/80 text-green-700 border-green-200/50 hover:bg-green-200/80'
                                : 'bg-red-100/80 text-red-700 border-red-200/50 hover:bg-red-200/80'
                            }`}
                          >
                            {item.isAvailable ? 'Active' : 'Hidden'}
                          </button>
                        </div>

                        {/* Content */}
                        <div className="p-4">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-2">
                            <h3 className="font-semibold text-gray-800 text-base sm:text-lg leading-tight line-clamp-1 group-hover:text-[#20B08E] transition-colors min-w-0">
                              {item.name}
                            </h3>
                            <span className="font-semibold text-[#20B08E] text-base sm:text-lg whitespace-nowrap ml-0 sm:ml-2">
                              ₹{item.price}
                            </span>
                          </div>

                          {item.description && (
                            <p className="text-[11px] sm:text-sm text-gray-500 mb-2 line-clamp-2">{item.description}</p>
                          )}

                          <div className="flex flex-wrap items-center gap-2 mb-4">
                            <span className={`px-2.5 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider rounded-lg border ${hasSuggestion ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm' : 'bg-white/50 text-gray-500 border-gray-100'}`}>
                              {hasSuggestion ? aiSuggestions[item._id] : (item.buyingCategory || item.category)}
                            </span>
                            {item.preparationTime && (
                              <span className="text-[10px] sm:text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                ⏱ {item.preparationTime} min
                              </span>
                            )}
                          </div>

                          {/* Tags */}
                          {item.tags?.length > 0 && (
                            <div className="flex gap-1 mb-3 flex-wrap">
                              {item.tags.slice(0, 3).map((tag, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-gray-100">
                            <Link
                              to={`/entity-manager/menu-items-details/${item._id}`}
                              className="flex items-center gap-1 text-xs sm:text-sm text-gray-500 hover:text-[#20B08E] transition"
                            >
                              <IoEyeOutline className="text-sm sm:text-base" />
                              <span>View</span>
                            </Link>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setMenuModal({ isOpen: true, item })}
                                className="p-2 sm:p-2.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                              >
                                <FiEdit2 size={18} />
                              </button>
                              <button
                                onClick={() =>
                                  setDeleteModal({ isOpen: true, id: item._id, name: item.name })
                                }
                                className="p-2 sm:p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              >
                                <FiTrash2 size={18} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                    })}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <MenuUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        entityId={entityId}
      />

      {deleteModal.isOpen && (
        <ConfirmationModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
          onConfirm={handleDelete}
          text={`Are you sure you want to delete ${deleteModal.name}? This action cannot be undone.`}
          confirmText={isDeleting ? 'Deleting...' : 'Delete'}
          disableConfirm={isDeleting}
        />
      )}

      <AddEditMenuModal
        isOpen={menuModal.isOpen}
        onClose={() => setMenuModal({ isOpen: false, item: null })}
        item={menuModal.item}
        entityId={entityId}
      />
    </>
  );
};

export default MenuManagement;
