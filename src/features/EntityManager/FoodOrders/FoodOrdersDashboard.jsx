import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { MdRestaurantMenu, MdDeliveryDining } from 'react-icons/md';
import { IoCheckmarkCircle, IoTime, IoClose } from 'react-icons/io5';
import { toast } from 'react-toastify';
import Loading from '../../../components/Loading';
import {
  useGetEntityFoodOrdersQuery,
  useUpdateFoodOrderStatusMutation,
} from '@/store/services/foodOrderApi';

const STATUS_CONFIG = {
  PLACED: { label: 'New Orders', color: '#f59e0b', bg: '#fef3c7', icon: '🔔' },
  CONFIRMED: { label: 'Confirmed', color: '#3b82f6', bg: '#dbeafe', icon: '✅' },
  PREPARING: { label: 'Preparing', color: '#8b5cf6', bg: '#ede9fe', icon: '👨‍🍳' },
  READY: { label: 'Ready', color: '#22c55e', bg: '#dcfce7', icon: '✨' },
  DELIVERED: { label: 'Delivered', color: '#6b7280', bg: '#f3f4f6', icon: '📦' },
  CANCELLED: { label: 'Cancelled', color: '#ef4444', bg: '#fee2e2', icon: '❌' },
};

const NEXT_STATUS = {
  PLACED: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'DELIVERED',
};

const NEXT_LABELS = {
  PLACED: 'Accept Order',
  CONFIRMED: 'Start Preparing',
  PREPARING: 'Mark Ready',
  READY: 'Mark Delivered',
};

const FoodOrdersDashboard = () => {
  const entityId = useSelector((s) => s?.entities?.currentEntityId || s?.auth?.user?.entityId);
  const [activeTab, setActiveTab] = useState('PLACED');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { data, isLoading, error } = useGetEntityFoodOrdersQuery(
    { entityId, status: activeTab === 'ALL' ? undefined : activeTab },
    { skip: !entityId, pollingInterval: 15000 },
  );

  const [updateStatus, { isLoading: isUpdating }] = useUpdateFoodOrderStatusMutation();

  const orders = data?.orders || [];
  const statusCounts = data?.statusCounts || {};

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateStatus({ id: orderId, status: newStatus }).unwrap();
      toast.success(`Order updated to ${newStatus}`);
      setSelectedOrder(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update order');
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
            <h2 className="text-2xl font-bold text-gray-800">Food Orders</h2>
          </div>

          {/* Status Tabs */}
          <div className="flex gap-2 overflow-x-auto">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition ${
                  activeTab === key
                    ? 'text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
                style={activeTab === key ? { backgroundColor: cfg.color } : {}}>
                <span>{cfg.icon}</span>
                {cfg.label}
                {statusCounts[key] > 0 && (
                  <span className={`ml-1 px-1.5 py-0.5 text-xs rounded-full font-bold ${
                    activeTab === key ? 'bg-white/30 text-white' : 'bg-gray-100 text-gray-600'}`}>
                    {statusCounts[key]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <MdDeliveryDining className="text-6xl mb-3 opacity-30" />
            <p className="font-medium">No {STATUS_CONFIG[activeTab]?.label.toLowerCase()} orders</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders.map((order) => {
              const cfg = STATUS_CONFIG[order.status];
              return (
                <div key={order._id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition overflow-hidden cursor-pointer"
                  onClick={() => setSelectedOrder(order)}>
                  {/* Status Strip */}
                  <div className="h-1" style={{ backgroundColor: cfg?.color }} />

                  <div className="p-4">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="text-sm font-bold text-gray-800">#{order.orderNumber?.split('-').pop()}</span>
                        <span className="text-xs text-gray-400 ml-2">{formatTime(order.createdAt)}</span>
                      </div>
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full"
                        style={{ backgroundColor: cfg?.bg, color: cfg?.color }}>
                        {cfg?.label}
                      </span>
                    </div>

                    {/* Customer */}
                    <div className="text-sm text-gray-600 mb-3">
                      <span className="font-medium">{order.customer?.name || 'Customer'}</span>
                      <span className="text-gray-400 ml-2">• {order.orderType}</span>
                    </div>

                    {/* Items Preview */}
                    <div className="space-y-1 mb-3">
                      {order.items?.slice(0, 3).map((item, i) => (
                        <div key={i} className="flex justify-between text-xs text-gray-500">
                          <span>{item.quantity}× {item.name}</span>
                          <span>₹{item.subtotal}</span>
                        </div>
                      ))}
                      {order.items?.length > 3 && (
                        <span className="text-xs text-gray-400">+{order.items.length - 3} more items</span>
                      )}
                    </div>

                    {/* Total & Action */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="font-bold text-[#20B08E]">₹{order.finalAmount}</span>
                      {NEXT_STATUS[order.status] && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order._id, NEXT_STATUS[order.status]); }}
                          disabled={isUpdating}
                          className="px-3 py-1 text-xs font-medium text-white rounded-lg transition"
                          style={{ backgroundColor: STATUS_CONFIG[NEXT_STATUS[order.status]]?.color }}>
                          {NEXT_LABELS[order.status]}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Order #{selectedOrder.orderNumber}</h3>
                <p className="text-xs text-gray-500">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <IoClose size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Status */}
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 text-sm font-medium rounded-full"
                  style={{ backgroundColor: STATUS_CONFIG[selectedOrder.status]?.bg, color: STATUS_CONFIG[selectedOrder.status]?.color }}>
                  {STATUS_CONFIG[selectedOrder.status]?.icon} {STATUS_CONFIG[selectedOrder.status]?.label}
                </span>
                <span className="text-sm text-gray-500">{selectedOrder.orderType}</span>
              </div>

              {/* Customer */}
              <div>
                <p className="text-sm font-medium text-gray-700">{selectedOrder.customer?.name}</p>
                <p className="text-xs text-gray-500">{selectedOrder.customer?.email}</p>
                {selectedOrder.customer?.contact_no && (
                  <p className="text-xs text-gray-500">📞 {selectedOrder.customer.contact_no}</p>
                )}
              </div>

              {/* Items */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700">Items</h4>
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50">
                    <div>
                      <span className="text-sm font-medium">{item.quantity}× {item.name}</span>
                      {item.customizations?.length > 0 && (
                        <p className="text-xs text-gray-400">
                          {item.customizations.map((c) => c.selected?.map((s) => s.label).join(', ')).join(' • ')}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-medium">₹{item.subtotal}</span>
                  </div>
                ))}
              </div>

              {/* Special Instructions */}
              {selectedOrder.specialInstructions && (
                <div className="p-3 bg-amber-50 rounded-lg">
                  <p className="text-xs font-medium text-amber-700">Special Instructions</p>
                  <p className="text-sm text-amber-800">{selectedOrder.specialInstructions}</p>
                </div>
              )}

              {/* Total */}
              <div className="space-y-1 pt-3 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>₹{selectedOrder.totalAmount}</span>
                </div>
                {selectedOrder.creditsUsed > 0 && (
                  <div className="flex justify-between text-sm text-amber-600">
                    <span>Credits Used</span>
                    <span>-₹{selectedOrder.creditsUsed}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-[#20B08E]">₹{selectedOrder.finalAmount}</span>
                </div>
              </div>

              {/* Action Button */}
              {NEXT_STATUS[selectedOrder.status] && (
                <button
                  onClick={() => handleStatusUpdate(selectedOrder._id, NEXT_STATUS[selectedOrder.status])}
                  disabled={isUpdating}
                  className="w-full py-3 text-white font-semibold rounded-xl transition"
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

export default FoodOrdersDashboard;
