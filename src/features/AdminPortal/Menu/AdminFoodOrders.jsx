import React, { useState, useMemo, useEffect, useRef } from 'react';
import toastService from '../../../utils/toastService';
import Loading from '../../../components/Loading';
import Icon from '../../../components/Icon/Icon';
import Button from '../../../components/common/Button';
import ConfirmationModal from '../../../components/common/ConfirmationModal';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import { Card, CardContent } from '../../BookingOverview/ui/card';
import {
  useGetEntityFoodOrdersQuery,
  useUpdateFoodOrderStatusMutation,
  useCancelFoodOrderMutation,
  useToggleMenuItemAvailabilityMutation,
} from '@/store/services/foodOrderApi';
import { MdDeliveryDining } from 'react-icons/md';

const STATUS_CONFIG = {
  ALL: { label: 'All Orders', color: '#111827', bg: '#f3f4f6', icon: 'Restaurant' },
  PLACED: { label: 'New Orders', color: '#b45309', bg: '#fef3c7', icon: 'Notification' },
  CONFIRMED: { label: 'Confirmed', color: '#1d4ed8', bg: '#dbeafe', icon: 'Checkmark' },
  PREPARING: { label: 'Preparing', color: '#6d28d9', bg: '#ede9fe', icon: 'InProgress' },
  READY: { label: 'Ready', color: '#15803d', bg: '#dcfce7', icon: 'StarFilled' },
  DELIVERED: { label: 'Delivered', color: '#374151', bg: '#f3f4f6', icon: 'CheckCircle' },
  CANCELLED: { label: 'Cancelled', color: '#dc2626', bg: '#fee2e2', icon: 'BookingCancelled' },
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

const AdminFoodOrders = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingOrderId, setRejectingOrderId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const { data, isLoading, refetch } = useGetEntityFoodOrdersQuery(
    { entityId: 'all', status: activeTab === 'ALL' ? undefined : activeTab },
    { pollingInterval: 30000 },
  );

  const [updateStatus, { isLoading: isUpdating }] = useUpdateFoodOrderStatusMutation();
  const [cancelOrder, { isLoading: isCancelling }] = useCancelFoodOrderMutation();
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();

  const orders = useMemo(() => {
    let raw = data?.orders || [];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      raw = raw.filter(o => 
        o.orderNumber?.toLowerCase().includes(q) ||
        o.customer?.name?.toLowerCase().includes(q) ||
        o.entity?.name?.toLowerCase().includes(q)
      );
    }
    return raw;
  }, [data, searchQuery]);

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

  const handleRejectOrder = (orderId) => {
    setRejectingOrderId(orderId);
    setRejectionReason('');
    setIsRejectModalOpen(true);
  };

  const confirmRejectOrder = async () => {
    try {
      await cancelOrder({ id: rejectingOrderId, reason: rejectionReason }).unwrap();
      toastService.success('Order rejected successfully');
      setIsRejectModalOpen(false);
      setRejectingOrderId(null);
      setSelectedOrder(null);
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to reject order');
    }
  };

  const handleToggleItem = async (e, itemId) => {
    e.stopPropagation();
    try {
      await toggleAvailability(itemId).unwrap();
      toastService.success('Item availability updated');
    } catch (err) {
      toastService.error('Failed to update item availability');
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
    <div>
      <AdminPortalHeader title="Food Orders" />
      <div className="w-full min-h-screen bg-gray-50/50 p-6 lg:p-8">
      {/* Rejection Modal */}
      <ConfirmationModal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        onConfirm={confirmRejectOrder}
        title="Reject Order"
        message="Are you sure you want to reject this order? This action cannot be undone."
        confirmButtonText={isCancelling ? 'Rejecting...' : 'Reject Order'}
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      >
        <div className="mt-4">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
            Reason for Rejection (Optional)
          </label>
          <textarea
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all resize-none"
            placeholder="e.g. Kitchen too busy, item out of stock..."
            rows={3}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
        </div>
      </ConfirmationModal>

      <div className="max-w-[1600px] mx-auto">
        {/* Header Section */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 mb-10">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-gradient-to-br from-[#20B08E] to-[#128a6d] rounded-2xl shadow-xl shadow-[#20B08E]/20">
              <MdDeliveryDining className="text-4xl text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Global Food Orders</h2>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">
                Admin Monitoring & Management
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
            {/* Search */}
            <div className="relative group">
              <Icon name="Search" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors group-focus-within:text-[#20B08E]" />
              <input
                type="text"
                placeholder="Order #, Customer, or Entity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all min-w-[320px] shadow-sm"
              />
            </div>
            <button 
              onClick={() => refetch()}
              className="p-3.5 bg-white border border-slate-200 rounded-2xl text-slate-500 hover:text-[#20B08E] hover:border-[#20B08E] transition-all shadow-sm"
              title="Refresh"
            >
              <Icon name="RefreshIcon" className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex gap-3 overflow-x-auto pb-6 mb-8 scrollbar-hide">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-3 px-6 py-3.5 text-[11px] font-black uppercase tracking-[0.15em] rounded-2xl whitespace-nowrap transition-all duration-300 ${
                activeTab === key
                  ? 'text-slate-900 bg-white shadow-lg ring-1 ring-slate-200 scale-105 z-10'
                  : 'bg-white/50 text-slate-400 border border-slate-100 hover:border-slate-300 hover:text-slate-600'
              }`}
              style={
                activeTab === key
                  ? { borderBottom: `4px solid ${cfg.color}` }
                  : {}
              }
            >
              <div 
                className={`p-1.5 rounded-lg transition-colors ${activeTab === key ? '' : 'bg-slate-100'}`}
                style={activeTab === key ? { backgroundColor: `${cfg.color}20` } : {}}
              >
                <Icon 
                  name={cfg.icon} 
                  className="w-5 h-5" 
                  style={{ color: activeTab === key ? cfg.color : '#94a3b8' }}
                />
              </div>
              {cfg.label}
              {statusCounts[key] > 0 && (
                <span
                  className={`ml-1 px-2.5 py-0.5 text-[10px] rounded-full font-black ${
                    activeTab === key ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {statusCounts[key]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Orders Grid */}
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-slate-300">
            <div className="p-10 bg-slate-50 rounded-full mb-8 shadow-inner">
              <Icon name="LiveBookingTrack" className="w-20 h-20 opacity-10" />
            </div>
            <p className="font-black text-lg uppercase tracking-[0.2em]">
              No {STATUS_CONFIG[activeTab]?.label.toLowerCase()} Found
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
            {orders.map((order) => {
              const cfg = STATUS_CONFIG[order.status];
              return (
                <Card
                  key={order._id}
                  className="group transition-all duration-500 overflow-hidden cursor-pointer border-0 shadow-sm hover:shadow-2xl hover:-translate-y-2 relative"
                  onClick={() => setSelectedOrder(order)}
                  style={{ borderRadius: '24px' }}
                >
                  <CardContent className="p-0">
                    <div className="p-7">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-xs font-black shadow-lg transition-transform group-hover:rotate-12">
                            #{order.orderNumber?.split('-').pop()}
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                              {formatTime(order.createdAt)}
                            </p>
                            <p className="text-[11px] font-bold text-[#20B08E] mt-0.5 truncate max-w-[120px]">
                              {order.entity?.name}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span
                            className="px-3.5 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full shadow-sm"
                            style={{
                              backgroundColor: cfg?.bg,
                              color: cfg?.color,
                              border: `1px solid ${cfg?.color}15`,
                            }}
                          >
                            {cfg?.label}
                          </span>
                        </div>
                      </div>

                      {/* Customer & Type */}
                      <div className="flex items-center justify-between mb-8 p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center text-[11px] font-black text-[#20B08E] border border-slate-100">
                            {order.customer?.name?.charAt(0) || 'C'}
                          </div>
                          <span className="text-sm font-black text-slate-800 truncate max-w-[100px]">
                            {order.customer?.name || 'Customer'}
                          </span>
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 bg-white px-2.5 py-1 rounded-lg border border-slate-100">
                          {order.orderType}
                        </span>
                      </div>

                      {/* Items Preview */}
                      <div className="space-y-4 mb-8">
                        {order.items?.slice(0, 2).map((item, i) => (
                          <div key={i} className="flex justify-between items-start group/item">
                            <div className="flex-1 min-w-0 pr-4">
                              <p className="text-sm font-bold text-slate-700 truncate group-hover/item:text-[#20B08E] transition-colors">
                                {item.quantity}× {item.name}
                              </p>
                              {item.customizations?.length > 0 && (
                                <p className="text-[10px] text-slate-400 font-medium truncate mt-1">
                                  {item.customizations.map(c => {
                                    const group = String(c.groupName || '');
                                    const options = (c.selected || []).map(s => String(s.label || '')).join(', ');
                                    return group ? `${group}: ${options}` : options;
                                  }).join(' • ')}
                                </p>
                              )}
                            </div>
                            <span className="text-sm font-black text-slate-400">
                              ₹{item.subtotal}
                            </span>
                          </div>
                        ))}
                        {order.items?.length > 2 && (
                          <div className="pt-2 border-t border-slate-100">
                            <p className="text-[10px] font-black uppercase text-[#20B08E] tracking-[0.2em]">
                              +{order.items.length - 2} more items
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Total & Action */}
                      <div className="flex items-center justify-between pt-6 border-t border-slate-100 gap-4">
                        <div className="min-w-fit">
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1 leading-none">
                            Revenue
                          </p>
                          <span className="text-2xl font-black text-slate-900 tracking-tighter">
                            ₹{order.finalAmount}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {['PLACED', 'CONFIRMED'].includes(order.status) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRejectOrder(order._id);
                              }}
                              disabled={isCancelling}
                              className="p-3.5 text-red-500 bg-red-50 hover:bg-red-500 hover:text-white rounded-2xl transition-all duration-300 border border-red-100 hover:border-red-500 shadow-sm"
                              title="Reject Order"
                            >
                              <Icon name="Close" className="w-4 h-4" />
                            </button>
                          )}

                          {NEXT_STATUS[order.status] && (
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(order._id, NEXT_STATUS[order.status]);
                              }}
                              disabled={isUpdating}
                              className="px-5 py-3.5 text-[10px] font-black uppercase tracking-[0.15em] text-white rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                              style={{
                                background: `linear-gradient(135deg, ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}, ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}dd)`,
                                boxShadow: `0 10px 25px -8px ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}88`,
                              }}
                            >
                              {NEXT_LABELS[order.status]}
                            </Button>
                          )}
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

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div 
          className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/80 backdrop-blur-md animate-fadeIn p-4 cursor-pointer"
          onClick={() => setSelectedOrder(null)}
        >
          <div 
            className="bg-white rounded-[40px] shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto transform animate-scaleIn flex flex-col border border-slate-100 cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl flex items-center justify-between px-10 py-8 border-b border-slate-50">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-slate-900 rounded-[20px] flex items-center justify-center text-white text-xl font-black shadow-2xl">
                  #{selectedOrder.orderNumber?.split('-').pop()}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    Order Receipt
                  </h3>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <Icon name="Clock" className="w-3.5 h-3.5" />
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-4 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-2xl transition-all duration-300 shadow-sm"
              >
                <Icon name="Close" className="w-6 h-6" />
              </button>
            </div>

            <div className="p-10 space-y-12">
              {/* Entity Info */}
              <div className="p-6 bg-[#20B08E]/5 border border-[#20B08E]/10 rounded-[28px] flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100">
                    <Icon name="Restaurant" className="w-6 h-6 text-[#20B08E]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Entity</p>
                    <p className="text-lg font-black text-slate-800">{selectedOrder.entity?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Order Type</p>
                   <p className="text-lg font-black text-[#20B08E]">{selectedOrder.orderType}</p>
                </div>
              </div>

              {/* Status Bar */}
              <div className="flex items-center justify-between p-1.5 bg-slate-100 rounded-3xl">
                <div className="flex items-center gap-3 px-6 py-3 bg-white rounded-[20px] shadow-sm border border-slate-100">
                  <Icon name={STATUS_CONFIG[selectedOrder.status]?.icon} className="w-6 h-6" style={{ color: STATUS_CONFIG[selectedOrder.status]?.color }} />
                  <span className="text-xs font-black uppercase tracking-[0.15em] text-slate-700">
                    {STATUS_CONFIG[selectedOrder.status]?.label}
                  </span>
                </div>
                <div className="px-8 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                  ID: {selectedOrder._id.slice(-8).toUpperCase()}
                </div>
              </div>

              {/* Customer Info Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 bg-slate-50 border border-slate-100 rounded-[32px] hover:bg-white transition-colors duration-500">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mb-5 leading-none">
                    Customer Details
                  </p>
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-[20px] bg-[#20B08E] shadow-xl flex items-center justify-center text-lg font-black text-white">
                      {selectedOrder.customer?.name?.charAt(0) || 'C'}
                    </div>
                    <div>
                      <p className="text-lg font-black text-slate-900 leading-tight">
                        {selectedOrder.customer?.name || 'Customer'}
                      </p>
                      <p className="text-xs font-bold text-slate-400 lowercase truncate mt-1">
                        {selectedOrder.customer?.email}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-slate-50 border border-slate-100 rounded-[32px] flex flex-col justify-center hover:bg-white transition-colors duration-500">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mb-4 leading-none">
                    Contact Info
                  </p>
                  <div className="flex items-center gap-4 text-slate-800">
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <Icon name="PhoneNumber" className="w-5 h-5 text-slate-400" />
                    </div>
                    <span className="text-base font-black tracking-wider">
                      {selectedOrder.customer?.contact_no || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-8">
                <div className="flex items-center justify-between px-2">
                  <h4 className="text-xs uppercase tracking-[0.4em] font-black text-slate-400">
                    Kitchen Breakdown
                  </h4>
                  <div className="h-[2px] flex-1 bg-slate-100 mx-6 opacity-50" />
                  <span className="px-5 py-2 text-[10px] font-black uppercase tracking-[0.2em] bg-slate-900 text-white rounded-xl shadow-lg">
                    {selectedOrder.items?.length} Items
                  </span>
                </div>

                <div className="bg-white border-x border-t border-slate-100 rounded-[32px] overflow-hidden shadow-sm">
                  {selectedOrder.items?.map((item, i) => (
                    <div key={i} className={`p-8 ${i !== 0 ? 'border-t border-slate-50' : ''} hover:bg-slate-50/50 transition-colors duration-300`}>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-6">
                          <span className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-base font-black text-slate-900 shadow-inner">
                            {item.quantity}
                          </span>
                          <div>
                            <span className="text-lg font-black text-slate-900 tracking-tight">
                              {item.name}
                            </span>
                            {item.customizations?.length > 0 && (
                              <div className="mt-4 space-y-3">
                                {item.customizations.map((c, ci) => (
                                  <div key={ci} className="flex items-start gap-4">
                                    <div className="mt-2 w-1.5 h-1.5 rounded-full bg-[#20B08E] shadow-[0_0_10px_#20B08E88]" />
                                    <div>
                                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">
                                        {c.groupName}
                                      </p>
                                      <p className="text-sm font-bold text-slate-700">
                                        {(c.selected?.map(s => String(s.label || '')) || []).join(', ')}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-black text-slate-900 tracking-tighter">
                            ₹{item.subtotal}
                          </span>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1.5">
                            ₹{item.price} EA
                          </p>
                        </div>
                      </div>

                      <div className="ml-18 mt-8">
                        <button 
                          onClick={(e) => handleToggleItem(e, item.menuItem._id || item.menuItem)}
                          className="flex items-center gap-2.5 px-5 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-600 text-slate-400 rounded-2xl transition-all duration-300 shadow-sm active:scale-95 group"
                        >
                          <Icon name="Warning" className="w-4 h-4 text-amber-500 group-hover:rotate-12 transition-transform" />
                          Mark Out of Stock
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Special Instructions */}
              {selectedOrder.specialInstructions && (
                <div className="p-8 bg-amber-50/50 border border-amber-200 rounded-[32px] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-125 transition-transform duration-700">
                    <Icon name="Warning" className="w-20 h-20 text-amber-500" />
                  </div>
                  <p className="text-[10px] font-black uppercase text-amber-600 tracking-[0.4em] mb-4 leading-none relative z-10">
                    Note from Customer
                  </p>
                  <p className="text-lg font-bold text-amber-950 italic relative z-10 leading-relaxed">
                    "{selectedOrder.specialInstructions}"
                  </p>
                </div>
              )}

              {/* Bill Summary */}
              <div className="p-10 bg-slate-900 rounded-[40px] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-[80px]" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#20B08E]/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-[80px]" />
                
                <div className="relative space-y-5">
                  <div className="flex justify-between text-[12px] font-black text-white/30 uppercase tracking-[0.3em]">
                    <span>Order Subtotal</span>
                    <span>₹{selectedOrder.totalAmount}</span>
                  </div>
                  {selectedOrder.creditsUsed > 0 && (
                    <div className="flex justify-between text-[12px] font-black text-amber-400 uppercase tracking-[0.3em]">
                      <span>Credits Applied</span>
                      <span>-₹{selectedOrder.creditsUsed}</span>
                    </div>
                  )}
                  <div className="pt-8 mt-4 border-t border-white/10 flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase text-white/20 tracking-[0.4em] mb-3 leading-none">
                        Total Settlement
                      </p>
                      <span className="text-5xl font-black tracking-tighter">
                        ₹{selectedOrder.finalAmount}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                       <div className="px-6 py-2.5 bg-[#20B08E]/20 border border-[#20B08E]/30 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-[#20B08E] shadow-[0_0_20px_#20B08E33]">
                        Verified Payment
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex gap-6 pt-4">
                {['PLACED', 'CONFIRMED'].includes(selectedOrder.status) && (
                  <Button
                    variant="outline"
                    onClick={() => handleRejectOrder(selectedOrder._id)}
                    disabled={isCancelling || isUpdating}
                    className="flex-1 py-7 border-2 border-red-100 text-red-500 hover:bg-red-50 font-black tracking-[0.3em] uppercase rounded-[24px] transition-all duration-500 active:scale-95 shadow-sm"
                  >
                    {isCancelling ? 'Rejecting...' : 'Reject Order'}
                  </Button>
                )}
                {NEXT_STATUS[selectedOrder.status] && (
                  <Button
                    onClick={() =>
                      handleStatusUpdate(selectedOrder._id, NEXT_STATUS[selectedOrder.status])
                    }
                    disabled={isUpdating || isCancelling}
                    className="flex-[2] py-7 text-white font-black tracking-[0.3em] uppercase rounded-[24px] transition-all duration-500 shadow-2xl active:scale-95 hover:-translate-y-1.5"
                    style={{
                      background: `linear-gradient(135deg, ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}, ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}bb)`,
                      boxShadow: `0 25px 50px -12px ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}99`,
                    }}
                  >
                    {isUpdating ? 'Updating...' : NEXT_LABELS[selectedOrder.status]}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminFoodOrders;
