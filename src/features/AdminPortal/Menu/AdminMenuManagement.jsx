import React, { useState, useMemo } from 'react';
import { MdRestaurantMenu } from 'react-icons/md';
import { FiSearch, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';
import { IoClose } from 'react-icons/io5';
import { toast } from 'react-toastify';
import Loading from '../../../components/Loading';
import {
  useGetMenuItemsQuery,
  useDeleteMenuItemMutation,
  useEditMenuItemMutation,
} from '@services/entityManagerApi';
import { useToggleMenuItemAvailabilityMutation } from '@services/foodOrderApi';

const FOOD_TYPE_COLORS = {
  veg: '#22c55e', 'non-veg': '#ef4444', egg: '#f59e0b', vegan: '#10b981',
};
const FOOD_TYPE_LABELS = {
  veg: 'Veg', 'non-veg': 'Non-Veg', egg: 'Egg', vegan: 'Vegan',
};

const AdminMenuManagement = () => {
  const { data: response, isLoading, error } = useGetMenuItemsQuery();
  const [deleteMenuItem] = useDeleteMenuItemMutation();
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();
  const [editMenuItem] = useEditMenuItemMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);

  const items = useMemo(() => {
    const raw = Array.isArray(response?.menuItems) ? response.menuItems : (Array.isArray(response) ? response : []);
    return raw;
  }, [response]);

  // Get unique entities for filter dropdown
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
      const matchesSearch = !searchQuery ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.entity?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesEntity = entityFilter === 'all' ||
        (item.entity?._id || item.entity) === entityFilter;
      const matchesFoodType = foodTypeFilter === 'all' || item.foodType === foodTypeFilter;
      return matchesSearch && matchesEntity && matchesFoodType;
    });
  }, [items, searchQuery, entityFilter, foodTypeFilter]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteMenuItem(id).unwrap();
      toast.success('Item deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleToggle = async (id) => {
    try { await toggleAvailability(id).unwrap(); }
    catch { toast.error('Failed to toggle availability'); }
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><Loading /></div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading menu items.</div>;

  return (
    <div className="w-full min-h-screen bg-[#f8fafb]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <MdRestaurantMenu className="text-3xl text-[#20B08E]" />
              <h2 className="text-2xl font-bold text-gray-800">Menu Management</h2>
              <span className="px-2 py-0.5 text-sm bg-gray-100 text-gray-600 rounded-full">
                {filteredItems.length} of {items.length} items
              </span>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search items or entities..."
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30 focus:border-[#20B08E]" />
            </div>

            <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30">
              <option value="all">All Entities</option>
              {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>

            <div className="flex gap-1.5">
              {['all', 'veg', 'non-veg', 'egg', 'vegan'].map((ft) => (
                <button key={ft} onClick={() => setFoodTypeFilter(ft)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                    foodTypeFilter === ft
                      ? ft === 'all' ? 'bg-gray-800 text-white border-gray-800' : 'text-white border-transparent'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                  }`}
                  style={foodTypeFilter === ft && ft !== 'all' ? { backgroundColor: FOOD_TYPE_COLORS[ft] } : {}}>
                  {ft === 'all' ? 'All Types' : FOOD_TYPE_LABELS[ft]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <MdRestaurantMenu className="text-6xl mb-4 opacity-30" />
            <p className="text-lg font-medium">No menu items found</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Item</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Entity</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Price</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <MdRestaurantMenu className="text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{item.name}</p>
                          {item.description && <p className="text-xs text-gray-400 line-clamp-1">{item.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{item.entity?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 text-xs bg-gray-100 rounded">{item.buyingCategory || item.category}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 text-xs text-white rounded"
                        style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#6b7280' }}>
                        {FOOD_TYPE_LABELS[item.foodType] || 'Veg'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#20B08E]">₹{item.price}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => handleToggle(item._id)}
                        className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                          item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => setSelectedItem(item)} className="text-gray-400 hover:text-blue-500 transition" title="View Details">
                          <FiEye size={16} />
                        </button>
                        <button onClick={() => handleDelete(item._id, item.name)} className="text-gray-400 hover:text-red-500 transition" title="Delete">
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setSelectedItem(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-lg font-bold text-gray-800">{selectedItem.name}</h3>
              <button onClick={() => setSelectedItem(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <IoClose size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {selectedItem.image && (
                <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-48 object-cover rounded-xl" />
              )}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">Entity:</span> <span className="font-medium">{selectedItem.entity?.name || '—'}</span></div>
                <div><span className="text-gray-500">Price:</span> <span className="font-bold text-[#20B08E]">₹{selectedItem.price}</span></div>
                <div><span className="text-gray-500">Category:</span> <span>{selectedItem.category}</span></div>
                <div><span className="text-gray-500">Buying Cat.:</span> <span>{selectedItem.buyingCategory}</span></div>
                <div><span className="text-gray-500">Food Type:</span>
                  <span className="ml-1 px-2 py-0.5 text-xs text-white rounded"
                    style={{ backgroundColor: FOOD_TYPE_COLORS[selectedItem.foodType] }}>
                    {FOOD_TYPE_LABELS[selectedItem.foodType]}
                  </span>
                </div>
                <div><span className="text-gray-500">Prep Time:</span> <span>{selectedItem.preparationTime} min</span></div>
                <div><span className="text-gray-500">Status:</span>
                  <span className={`ml-1 ${selectedItem.isAvailable ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedItem.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                {selectedItem.servingSize && <div><span className="text-gray-500">Serving:</span> <span>{selectedItem.servingSize}</span></div>}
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
                    <span key={i} className="px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded">{tag}</span>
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
                        <p key={oi} className="text-xs text-gray-600 ml-2">• {opt.label} {opt.extraPrice > 0 ? `(+₹${opt.extraPrice})` : ''}</p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMenuManagement;
