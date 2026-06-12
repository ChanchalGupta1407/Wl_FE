import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link, useOutletContext, useNavigate } from 'react-router-dom';
import { IoEyeOutline, IoAddCircleOutline, IoCloudUploadOutline } from 'react-icons/io5';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { MdRestaurantMenu } from 'react-icons/md';
import Loading from '../../../components/Loading';
import { useGetMenuItemsQuery, useDeleteMenuItemMutation } from '@services/entityManagerApi';
import { useToggleMenuItemAvailabilityMutation } from '@services/foodOrderApi';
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

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [menuModal, setMenuModal] = useState({ isOpen: false, item: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });
  const [isDeleting, setIsDeleting] = useState(false);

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
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="relative flex-1 min-w-0">
                <Icon name="Search" className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6" />
                <input
                  type="text"
                  placeholder="Search items, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-1.5 text-sm sm:text-base bg-white/50 border border-white/60 rounded-lg focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 justify-start sm:justify-end">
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

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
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
          <div className="space-y-8">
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
                    {itemsInCategory.map((item) => (
                      <div
                        key={item._id}
                        className={`bg-white/70 backdrop-blur-xl rounded-lg overflow-hidden shadow-lg shadow-gray-900/20 border border-white/60 hover:shadow-[0_20px_40px_-15px_rgba(32,176,142,0.15)] hover:-translate-y-1.5 transition-all duration-300 group ${
                          !item.isAvailable ? 'opacity-70 grayscale-[0.5]' : ''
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

                          {/* Food Type Badge */}
                          <span
                            className="absolute top-3 left-3 px-2 py-0.5 text-[10px] sm:text-xs font-semibold text-white rounded"
                            style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#6b7280' }}
                          >
                            {FOOD_TYPE_LABELS[item.foodType] || 'Veg'}
                          </span>

                          {/* Recommended Badge */}
                          {item.isRecommended && (
                            <span className="absolute top-3 right-3 px-3 py-1 text-[10px] font-semibold tracking-widest uppercase text-amber-900 bg-amber-100/80 backdrop-blur-md rounded-full shadow-sm border border-amber-200/50">
                              ⭐ Featured
                            </span>
                          )}

                          {/* Customizations Badge */}
                          {item.customizations?.length > 0 && (
                            <span className="absolute top-3 left-3 px-3 py-1 text-[10px] font-semibold tracking-widest uppercase text-teal-900 bg-teal-100/80 backdrop-blur-md rounded-full shadow-sm border border-teal-200/50">
                              🛠 Customizable
                            </span>
                          )}

                          {/* Availability Toggle */}
                          <button
                            onClick={() => handleToggle(item._id)}
                            className={`absolute bottom-3 right-3 px-3 py-1 text-[10px] font-semibold tracking-widest uppercase rounded-full backdrop-blur-md border transition-all duration-300 ${
                              item.isAvailable
                                ? 'bg-green-100/80 text-green-700 border-green-200/50'
                                : 'bg-red-100/80 text-red-700 border-red-200/50'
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
                            <span className="px-2.5 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider bg-white/50 text-gray-500 rounded-lg border border-gray-100">
                              {item.buyingCategory || item.category}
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
                    ))}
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
