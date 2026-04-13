import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { MdRestaurantMenu, MdDeliveryDining } from 'react-icons/md';
import { IoCheckmarkCircle, IoTime, IoClose } from 'react-icons/io5';
import toastService from '../../../utils/toastService';
import DashboardHeader from '../../../components/DashboardHeader';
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

const formatScheduledFor = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const date = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return `${time}, ${date}`;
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
      toastService.success(`Order updated to ${newStatus}`);
      setSelectedOrder(null);
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update order');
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

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loading />
      </div>
    );

  return (
    <>
      <DashboardHeader title="Food Orders" />
      <div className="w-full min-h-screen bg-gray-100 p-3 lg:p-6">
        <div className="max-w-[1400px] mx-auto mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-5 md:pt-0 mb-6">
            <div className="flex items-center gap-3">
              <MdDeliveryDining className="md:text-3xl text-xl text-[#0d9488]" />
              <div>
                <h2 className="md:text-2xl text-lg font-bold text-gray-800 tracking-tight">Active Orders</h2>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Manage your entity's food flow
                </p>
              </div>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2.5 px-5 md:py-2.5 py-2 text-xs font-semibold uppercase tracking-widest rounded-xl whitespace-nowrap transition-all duration-300 ${
                  activeTab === key
                    ? 'text-white shadow-xl translate-y-[-2px]'
                    : 'bg-white/40 backdrop-blur-md text-gray-500 border border-white/60 hover:bg-white/60'
                }`}
                style={
                  activeTab === key
                    ? { backgroundColor: cfg.color, boxShadow: `0 10px 20px -5px ${cfg.color}66` }
                    : {}
                }
              >
                <span>{cfg.icon}</span>
                {cfg.label}
                {statusCounts[key] > 0 && (
                  <span
                    className={`ml-1 px-2 py-0.5 text-[10px] rounded-lg font-black ${
                      activeTab === key ? 'bg-white/20 text-white' : 'bg-gray-100/80 text-gray-500'
                    }`}
                  >
                    {statusCounts[key]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Grid */}
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <MdDeliveryDining className="text-6xl mb-3 opacity-30" />
              <p className="font-medium">
                No {STATUS_CONFIG[activeTab]?.label.toLowerCase()} orders
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orders.map((order) => {
                const cfg = STATUS_CONFIG[order.status];
                return (
                  <div
                    key={order._id}
                    className="bg-white/70 backdrop-blur-xl rounded-[32px] border border-white/60 shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] hover:-translate-y-1.5 transition-all duration-300 overflow-hidden cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div className="p-6">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-white text-xs font-black shadow-lg">
                            #{order.orderNumber?.split('-').pop()}
                          </div>
                          <div>
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">
                              {formatTime(order.createdAt)}
                            </p>
                            {order.isScheduled && order.scheduledFor && (
                              <p className="text-[10px] font-bold text-blue-500 mt-0.5 flex items-center gap-1">
                                🕐 Prepare by {formatScheduledFor(order.scheduledFor)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {order.isScheduled && (
                            <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-blue-50 text-blue-600 border border-blue-200 rounded-full">
                              📅 Scheduled
                            </span>
                          )}
                          <span
                            className="px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm"
                            style={{
                              backgroundColor: cfg?.bg,
                              color: cfg?.color,
                              border: `1px solid ${cfg?.color}33`,
                            }}
                          >
                            {cfg?.label}
                          </span>
                        </div>
                      </div>

                      {/* Customer */}
                      <div className="bg-slate-50/50 rounded-xl p-4 mb-5 border border-slate-100/50">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-6 h-6 rounded-full bg-[#20B08E]/10 flex items-center justify-center text-[10px] font-bold text-[#20B08E]">
                            {order.customer?.name?.charAt(0) || 'C'}
                          </div>
                          <span className="text-sm font-semibold text-gray-700">
                            {order.customer?.name || 'Customer'}
                          </span>
                        </div>
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest ml-8">
                          {order.orderType}
                        </p>
                      </div>

                      {/* Items Preview */}
                      <div className="space-y-3 mb-6 bg-white/30 rounded-xl p-4">
                        {order.items?.slice(0, 2).map((item, i) => (
                          <div key={i} className="flex justify-between items-center text-xs">
                            <span className="font-bold text-gray-600 block max-w-[150px] truncate">
                              {item.quantity}× {item.name}
                            </span>
                            <span className="font-bold text-slate-400 tracking-wider">
                              ₹{item.subtotal}
                            </span>
                          </div>
                        ))}
                        {order.items?.length > 2 && (
                          <p className="text-[10px] font-bold uppercase text-[#20B08E] tracking-widest">
                            +{order.items.length - 2} more items
                          </p>
                        )}
                      </div>

                      {/* Total & Action */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-0.5">
                            Final Total
                          </p>
                          <span className="text-xl font-bold text-slate-800 tracking-tight">
                            ₹{order.finalAmount}
                          </span>
                        </div>
                        {NEXT_STATUS[order.status] && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusUpdate(order._id, NEXT_STATUS[order.status]);
                            }}
                            disabled={isUpdating}
                            className="px-5 py-3 text-xs font-bold uppercase tracking-widest text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                            style={{
                              background: `linear-gradient(135deg, ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}, ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}ee)`,
                              boxShadow: `0 10px 20px -5px ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}44`,
                            }}
                          >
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
          <div
            className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-md animate-fadeIn"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="bg-white/80 backdrop-blur-3xl border border-white/60 rounded-[40px] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto transform animate-scaleIn flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-8 py-6 border-b border-black/5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-semibold shadow-xl">
                    #{selectedOrder.orderNumber?.split('-').pop()}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight">
                      Order Receipt
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {new Date(selectedOrder.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-xl transition-colors"
                >
                  <IoClose size={20} />
                </button>
              </div>
              <div className="p-8 space-y-8">
                {/* Status */}
                <div className="flex items-center gap-2">
                  <span
                    className="px-3 py-1 text-sm font-medium rounded-full"
                    style={{
                      backgroundColor: STATUS_CONFIG[selectedOrder.status]?.bg,
                      color: STATUS_CONFIG[selectedOrder.status]?.color,
                    }}
                  >
                    {STATUS_CONFIG[selectedOrder.status]?.icon}{' '}
                    {STATUS_CONFIG[selectedOrder.status]?.label}
                  </span>
                  <span className="text-sm text-gray-500">{selectedOrder.orderType}</span>
                </div>

                {/* Customer */}
                <div className="bg-white/40 border border-white/60 p-5 rounded-3xl shadow-sm">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">
                    Customer Details
                  </p>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-[#20B08E]/10 flex items-center justify-center text-sm font-bold text-[#20B08E]">
                      {selectedOrder.customer?.name?.charAt(0) || 'C'}
                    </div>
                    <div>
                      <p className="text-md font-bold text-slate-800">
                        {selectedOrder.customer?.name}
                      </p>
                      <p className="text-xs font-bold text-slate-500 lowercase">
                        {selectedOrder.customer?.email}
                      </p>
                    </div>
                  </div>
                  {selectedOrder.customer?.contact_no && (
                    <p className="text-xs font-bold text-slate-400 mt-2 flex items-center gap-2">
                      <span className="p-1 px-2 bg-slate-100 rounded-md text-[10px] font-bold uppercase">
                        Phone
                      </span>
                      {selectedOrder.customer.contact_no}
                    </p>
                  )}
                </div>

                {/* Items */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] uppercase tracking-widest font-medium text-gray-700">
                      Order Breakdown
                    </h4>
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-slate-800 text-white rounded-md">
                      {selectedOrder.orderType}
                    </span>
                  </div>
                  <div className="bg-white/40 border border-white/60 p-2 rounded-3xl divide-y divide-white/40">
                    {selectedOrder.items?.map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-4">
                        <div>
                          <span className="text-sm font-semibold text-slate-700">
                            {item.quantity}× {item.name}
                          </span>
                          {item.customizations?.length > 0 && (
                            <p className="text-[10px] font-bold text-slate-400 mt-1 lowercase italic">
                              {item.customizations
                                .map((c) => c.selected?.map((s) => s.label).join(', '))
                                .join(' • ')}
                            </p>
                          )}
                        </div>
                        <span className="text-sm font-semibold text-slate-800 tracking-wider">
                          ₹{item.subtotal}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Special Instructions */}
                {selectedOrder.specialInstructions && (
                  <div className="p-5 bg-amber-50/50 backdrop-blur-md border border-amber-100/50 rounded-3xl">
                    <p className="text-[10px] font-bold uppercase text-amber-600 tracking-widest mb-1 leading-none">
                      Note from customer
                    </p>
                    <p className="text-sm font-bold text-amber-900 italic">
                      "{selectedOrder.specialInstructions}"
                    </p>
                  </div>
                )}

                {/* Total */}
                <div className="p-6 bg-slate-900 rounded-[32px] text-white shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10" />
                  <div className="relative space-y-3">
                    <div className="flex justify-between text-xs font-bold text-white/50 lowercase tracking-wider">
                      <span>Subtotal</span>
                      <span>₹{selectedOrder.totalAmount}</span>
                    </div>
                    {selectedOrder.creditsUsed > 0 && (
                      <div className="flex justify-between text-xs font-bold text-amber-400 lowercase tracking-wider">
                        <span>Credits (Redeemed)</span>
                        <span>-₹{selectedOrder.creditsUsed}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-end pt-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-white/30 tracking-[0.2em] mb-1 leading-none">
                          Grand Total
                        </p>
                        <span className="text-3xl font-bold tracking-tight">
                          ₹{selectedOrder.finalAmount}
                        </span>
                      </div>
                      <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#20B08E]">
                        Settled
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                {NEXT_STATUS[selectedOrder.status] && (
                  <button
                    onClick={() =>
                      handleStatusUpdate(selectedOrder._id, NEXT_STATUS[selectedOrder.status])
                    }
                    disabled={isUpdating}
                    className="w-full py-5 text-white font-bold tracking-[0.2em] uppercase rounded-2xl transition-all duration-300 shadow-lg active:scale-95"
                    style={{
                      background: `linear-gradient(135deg, ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}, ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}cc)`,
                      boxShadow: `0 15px 30px -5px ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}66`,
                    }}
                  >
                    {isUpdating ? 'Updating...' : NEXT_LABELS[selectedOrder.status]}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FoodOrdersDashboard;
