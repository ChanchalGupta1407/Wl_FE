import React, { useState, useMemo } from 'react';
import { Link, useOutletContext, useNavigate } from 'react-router-dom';
import { IoEyeOutline, IoAddCircleOutline, IoCloudUploadOutline } from 'react-icons/io5';
import { FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { MdRestaurantMenu } from 'react-icons/md';
import Loading from '../../../components/Loading';
import {
  useGetMenuItemsQuery,
  useDeleteMenuItemMutation,
} from '@services/entityManagerApi';
import { useToggleMenuItemAvailabilityMutation } from '@services/foodOrderApi';
import { toast } from 'react-toastify';
import MenuUploadModal from './MenuUploadModal';

const BUYING_CATEGORIES = [
  'All',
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

  const navigate = useNavigate();

  const items = useMemo(() => {
    const raw = Array.isArray(response?.menuItems) ? response.menuItems : (Array.isArray(response) ? response : []);
    return raw;
  }, [response]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        activeCategory === 'All' || item.buyingCategory === activeCategory;

      const matchesFoodType =
        foodTypeFilter === 'all' || item.foodType === foodTypeFilter;

      return matchesSearch && matchesCategory && matchesFoodType;
    });
  }, [items, searchQuery, activeCategory, foodTypeFilter]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteMenuItem(id).unwrap();
      toast.success('Item deleted');
    } catch {
      toast.error('Failed to delete item');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleAvailability(id).unwrap();
    } catch {
      toast.error('Failed to toggle availability');
    }
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><Loading /></div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading menu items.</div>;

  return (
    <div className="w-full min-h-screen bg-[#f8fafb]">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <MdRestaurantMenu className="text-3xl text-[#20B08E]" />
              <h2 className="text-2xl font-bold text-gray-800">Menu Management</h2>
              <span className="px-2 py-0.5 text-sm bg-gray-100 text-gray-600 rounded-full">
                {items.length} items
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#20B08E] border border-[#20B08E] rounded-lg hover:bg-[#20B08E]/5 transition"
              >
                <IoCloudUploadOutline className="text-lg" />
                Upload Menu
              </button>
              <Link
                to="/entity-manager/create-menu-item"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#20B08E] rounded-lg hover:bg-[#1a9a7d] transition shadow-sm"
              >
                <IoAddCircleOutline className="text-lg" />
                Add Item
              </Link>
            </div>
          </div>

          {/* Search and Food Type Filter Row */}
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search items, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30 focus:border-[#20B08E]"
              />
            </div>
            <div className="flex items-center gap-2">
              {['all', 'veg', 'non-veg', 'egg', 'vegan'].map((ft) => (
                <button
                  key={ft}
                  onClick={() => setFoodTypeFilter(ft)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                    foodTypeFilter === ft
                      ? ft === 'all'
                        ? 'bg-gray-800 text-white border-gray-800'
                        : `text-white border-transparent`
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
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
                className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${
                  activeCategory === cat
                    ? 'bg-[#20B08E] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-[#20B08E] hover:text-[#20B08E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <MdRestaurantMenu className="text-6xl mb-4 opacity-30" />
            <p className="text-lg font-medium">No menu items found</p>
            <p className="text-sm mt-1">Try adjusting your filters or add new items.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredItems.map((item) => (
              <div
                key={item._id}
                className={`bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition group ${
                  !item.isAvailable ? 'opacity-60' : ''
                }`}
              >
                {/* Image */}
                <div className="relative h-44 bg-gray-100 overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <MdRestaurantMenu className="text-4xl text-gray-300" />
                    </div>
                  )}

                  {/* Food Type Badge */}
                  <span
                    className="absolute top-3 left-3 px-2 py-0.5 text-xs font-bold text-white rounded"
                    style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#6b7280' }}
                  >
                    {FOOD_TYPE_LABELS[item.foodType] || 'Veg'}
                  </span>

                  {/* Recommended Badge */}
                  {item.isRecommended && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 text-xs font-bold text-amber-800 bg-amber-100 rounded">
                      ⭐ Recommended
                    </span>
                  )}

                  {/* Availability Toggle */}
                  <button
                    onClick={() => handleToggle(item._id)}
                    className={`absolute bottom-3 right-3 px-2 py-0.5 text-xs font-medium rounded-full ${
                      item.isAvailable
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {item.isAvailable ? 'Available' : 'Unavailable'}
                  </button>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-gray-800 text-base leading-tight line-clamp-1">
                      {item.name}
                    </h3>
                    <span className="font-bold text-[#20B08E] text-lg whitespace-nowrap ml-2">
                      ₹{item.price}
                    </span>
                  </div>

                  {item.description && (
                    <p className="text-xs text-gray-500 mb-2 line-clamp-2">{item.description}</p>
                  )}

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                      {item.buyingCategory || item.category}
                    </span>
                    {item.preparationTime && (
                      <span className="text-xs text-gray-400">⏱ {item.preparationTime}min</span>
                    )}
                  </div>

                  {/* Tags */}
                  {item.tags?.length > 0 && (
                    <div className="flex gap-1 mb-3 flex-wrap">
                      {item.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <Link
                      to={`/entity-manager/menu-items-details/${item._id}`}
                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#20B08E] transition"
                    >
                      <IoEyeOutline /> View
                    </Link>
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/entity-manager/menu-items-details/${item._id}`}
                        className="text-gray-400 hover:text-blue-500 transition"
                      >
                        <FiEdit2 size={15} />
                      </Link>
                      <button
                        onClick={() => handleDelete(item._id, item.name)}
                        className="text-gray-400 hover:text-red-500 transition"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <MenuUploadModal onClose={() => setShowUploadModal(false)} />
      )}
    </div>
  );
};

export default MenuManagement;
