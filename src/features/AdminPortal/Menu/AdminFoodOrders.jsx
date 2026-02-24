import React, { useState } from 'react';
import { MdDeliveryDining } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';
import { IoClose } from 'react-icons/io5';
import { toast } from 'react-toastify';
import Loading from '../../../components/Loading';
import {
  useGetEntityFoodOrdersQuery,
  useUpdateFoodOrderStatusMutation,
} from '@/store/services/foodOrderApi';
import { useGetMenuItemsQuery } from '@services/entityManagerApi';

const STATUS_CONFIG = {
  PLACED: { label: 'New', color: '#f59e0b', bg: '#fef3c7', icon: '🔔' },
  CONFIRMED: { label: 'Confirmed', color: '#3b82f6', bg: '#dbeafe', icon: '✅' },
  PREPARING: { label: 'Preparing', color: '#8b5cf6', bg: '#ede9fe', icon: '👨‍🍳' },
  READY: { label: 'Ready', color: '#22c55e', bg: '#dcfce7', icon: '✨' },
  DELIVERED: { label: 'Delivered', color: '#6b7280', bg: '#f3f4f6', icon: '📦' },
  CANCELLED: { label: 'Cancelled', color: '#ef4444', bg: '#fee2e2', icon: '❌' },
};

const NEXT_STATUS = { PLACED: 'CONFIRMED', CONFIRMED: 'PREPARING', PREPARING: 'READY', READY: 'DELIVERED' };
const NEXT_LABELS = { PLACED: 'Accept', CONFIRMED: 'Preparing', PREPARING: 'Ready', READY: 'Delivered' };

const AdminFoodOrders = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Admin fetches all orders (pass empty entityId or use a dedicated admin endpoint)
  // For now we fetch without entityId filter — this uses getMenuItems as a fallback to get entity list
  const { data, isLoading } = useGetEntityFoodOrdersQuery(
    { entityId: 'all', status: statusFilter || undefined },
    { pollingInterval: 30000 },
  );

  const [updateStatus, { isLoading: isUpdating }] = useUpdateFoodOrderStatusMutation();

  const orders = data?.orders || [];
  const statusCounts = data?.statusCounts || {};

  const filteredOrders = orders.filter((o) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return o.orderNumber?.toLowerCase().includes(q) ||
      o.customer?.name?.toLowerCase().includes(q) ||
      o.entity?.name?.toLowerCase().includes(q);
  });

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateStatus({ id: orderId, status: newStatus }).unwrap();
      toast.success(`Order updated to ${newStatus}`);
      setSelectedOrder(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update');
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMin = Math.round((now - d) / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffMin < 1440) return `${Math.round(diffMin / 60)}h ago`;
    return d.toLocaleDateString();
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><Loading /></div>;

  return (
    <div className="w-full min-h-screen bg-[#f8fafb]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center gap-3 mb-4">
            <MdDeliveryDining className="text-3xl text-[#20B08E]" />
            <h2 className="text-2xl font-bold text-gray-800">Food Orders (Admin)</h2>
            <span className="px-2 py-0.5 text-sm bg-gray-100 text-gray-600 rounded-full">
              {orders.length} orders
            </span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 max-w-sm">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search order #, customer, entity..."
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30" />
            </div>

            <div className="flex gap-2 overflow-x-auto">
              <button onClick={() => setStatusFilter('')}
                className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                  !statusFilter ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-200'}`}>
                All
              </button>
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <button key={key} onClick={() => setStatusFilter(key)}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                    statusFilter === key ? 'text-white border-transparent' : 'bg-white text-gray-600 border-gray-200'
                  }`}
                  style={statusFilter === key ? { backgroundColor: cfg.color } : {}}>
                  {cfg.icon} {cfg.label}
                  {statusCounts[key] > 0 && (
                    <span className={`ml-0.5 px-1 text-xs rounded-full ${
                      statusFilter === key ? 'bg-white/30' : 'bg-gray-100'}`}>{statusCounts[key]}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <MdDeliveryDining className="text-6xl mb-3 opacity-30" />
            <p className="font-medium">No orders found</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Order #</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Customer</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Entity</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Items</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Time</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const cfg = STATUS_CONFIG[order.status];
                  return (
                    <tr key={order._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition cursor-pointer"
                      onClick={() => setSelectedOrder(order)}>
                      <td className="px-4 py-3 font-mono text-xs font-medium">{order.orderNumber}</td>
                      <td className="px-4 py-3">{order.customer?.name || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{order.entity?.name || '—'}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#20B08E]">₹{order.finalAmount}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full"
                          style={{ backgroundColor: cfg?.bg, color: cfg?.color }}>
                          {cfg?.icon} {cfg?.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs text-gray-400">{formatTime(order.createdAt)}</td>
                      <td className="px-4 py-3 text-center">
                        {NEXT_STATUS[order.status] && (
                          <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order._id, NEXT_STATUS[order.status]); }}
                            disabled={isUpdating}
                            className="px-2 py-0.5 text-xs font-medium text-white rounded"
                            style={{ backgroundColor: STATUS_CONFIG[NEXT_STATUS[order.status]]?.color }}>
                            {NEXT_LABELS[order.status]}
                          </button>
                        )}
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
      {selectedOrder && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-lg font-bold">Order {selectedOrder.orderNumber}</h3>
              <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <IoClose size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">Customer:</span> <span className="font-medium">{selectedOrder.customer?.name}</span></div>
                <div><span className="text-gray-500">Entity:</span> <span>{selectedOrder.entity?.name}</span></div>
                <div><span className="text-gray-500">Type:</span> <span>{selectedOrder.orderType}</span></div>
                <div><span className="text-gray-500">Payment:</span> <span>{selectedOrder.paymentMethod || '—'}</span></div>
              </div>
              <div className="space-y-2">
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} className="flex justify-between py-1 border-b border-gray-50 text-sm">
                    <span>{item.quantity}× {item.name}</span>
                    <span className="font-medium">₹{item.subtotal}</span>
                  </div>
                ))}
              </div>
              {selectedOrder.specialInstructions && (
                <div className="p-3 bg-amber-50 rounded-lg text-sm">
                  <p className="text-xs font-medium text-amber-700 mb-1">Special Instructions</p>
                  <p className="text-amber-800">{selectedOrder.specialInstructions}</p>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-3 border-t">
                <span>Total</span>
                <span className="text-[#20B08E]">₹{selectedOrder.finalAmount}</span>
              </div>
              {NEXT_STATUS[selectedOrder.status] && (
                <button onClick={() => handleStatusUpdate(selectedOrder._id, NEXT_STATUS[selectedOrder.status])}
                  disabled={isUpdating}
                  className="w-full py-2.5 text-white font-semibold rounded-xl"
                  style={{ backgroundColor: STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color }}>
                  {isUpdating ? 'Updating...' : NEXT_LABELS[selectedOrder.status]}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFoodOrders;
