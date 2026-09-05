import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import toastService from '../../../utils/toastService';
import DashboardHeader from '../../../components/DashboardHeader';
import Loading from '../../../components/Loading';
import Icon from '../../../components/Icon/Icon';
import Button from '../../../components/common/Button';
import ConfirmationModal from '../../../components/common/ConfirmationModal';
import { Card, CardContent } from '../../BookingOverview/ui/card';
import {
  useGetEntityFoodOrdersQuery,
  useUpdateFoodOrderStatusMutation,
  useCancelFoodOrderMutation,
  useToggleMenuItemAvailabilityMutation,
  useUpdateKitchenStatusMutation,
} from '@/store/services/foodOrderApi';

const STATUS_CONFIG = {
  ALL: { label: 'All Orders', color: '#111827', bg: '#f3f4f6', icon: 'Restaurant' },
  PLACED: { label: 'New Orders', color: '#b45309', bg: '#fef3c7', icon: 'Notification' },
  CONFIRMED: { label: 'Confirmed', color: '#1d4ed8', bg: '#dbeafe', icon: 'Checkmark' },
  PREPARING: { label: 'Preparing', color: '#6d28d9', bg: '#ede9fe', icon: 'InProgress' },
  READY: { label: 'Ready', color: '#15803d', bg: '#dcfce7', icon: 'StarFilled' },
  DELIVERED: { label: 'Delivered', color: '#374151', bg: '#f3f4f6', icon: 'CheckCircle' },
  CANCELLED: { label: 'Cancelled', color: '#dc2626', bg: '#fee2e2', icon: 'BookingCancelled' },
  REFUNDED: { label: 'Refunded', color: '#0284c7', bg: '#e0f2fe', icon: 'Audit' },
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
  const entityId = useSelector((s) => s?.entities?.currentEntityId || s?.auth?.user?.entity_id);
  const [activeTab, setActiveTab] = useState('PLACED');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingOrderId, setRejectingOrderId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const prevPlacedCount = useRef(0);
  const audioRef = useRef(null);

  const { data, isLoading, error } = useGetEntityFoodOrdersQuery(
    { entityId, status: activeTab === 'ALL' ? undefined : activeTab },
    { skip: !entityId, pollingInterval: 15000 },
  );

  const [updateStatus, { isLoading: isUpdating }] = useUpdateFoodOrderStatusMutation();
  const [cancelOrder, { isLoading: isCancelling }] = useCancelFoodOrderMutation();
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();
  const [updateKitchenStatus, { isLoading: isSettingBusy }] = useUpdateKitchenStatusMutation();

  const orders = data?.orders || [];
  const statusCounts = data?.statusCounts || {};
  const kitchenStatus = data?.kitchenStatus || 'normal';

  // Audio Notification Logic
  useEffect(() => {
    const currentPlaced = statusCounts['PLACED'] || 0;
    if (currentPlaced > prevPlacedCount.current && audioEnabled) {
      if (audioRef.current) {
        audioRef.current.play().catch((e) => console.log('Audio play blocked', e));
        toastService.info('New order received! 🔔', { autoClose: 5000 });
      }
    }
    prevPlacedCount.current = currentPlaced;
  }, [statusCounts, audioEnabled]);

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

  const handleToggleKitchenStatus = async () => {
    try {
      const newStatus = kitchenStatus === 'normal' ? 'busy' : 'normal';
      await updateKitchenStatus({ entityId, status: newStatus }).unwrap();
      toastService.success(`Kitchen marked as ${newStatus}`);
    } catch (err) {
      toastService.error('Failed to update kitchen status');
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
    <>
      <DashboardHeader title="Food Orders" />
      {/* Audio element - POS Chime fallback */}
      <audio ref={audioRef} src="https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3" preload="auto" />

      <div className="w-full min-h-screen bg-gray-100 p-3 lg:p-5">
        {/* Rejection Modal */}
        <ConfirmationModal
          isOpen={isRejectModalOpen}
          onClose={() => setIsRejectModalOpen(false)}
          onConfirm={confirmRejectOrder}
          title="Reject Order"
          message="Are you sure you want to reject this order? The customer will receive a notification to choose their preferred refund method (Original Payment or Wallet Credits). This action cannot be undone."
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

        <div className="max-w-[1400px] mx-auto mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-5 md:pt-0 mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-[#20B08E]/10 rounded-xl">
                <Icon name="LiveBookingTrack" className="w-8 h-8 text-[#20B08E]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Active Orders</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  MANAGE YOUR ENTITY'S FOOD FLOW
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Audio Toggle */}
              <button 
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`p-3 rounded-xl border-2 transition-all duration-300 ${
                  audioEnabled 
                    ? 'bg-[#20B08E]/10 border-[#20B08E]/20 text-[#20B08E]' 
                    : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
                title={audioEnabled ? 'Mute Chime' : 'Unmute Chime'}
              >
                <Icon name={audioEnabled ? "Notification" : "BellGrey"} className="w-5 h-5" />
              </button>

              {/* Busy Mode Toggle Bar */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                <div className="px-3 text-[9px] font-black uppercase tracking-[0.15em] text-slate-400">
                  Kitchen
                </div>
                <div className="flex items-center">
                  <button
                    onClick={() => kitchenStatus === 'busy' && handleToggleKitchenStatus()}
                    disabled={isSettingBusy}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                      kitchenStatus === 'normal'
                        ? 'bg-white text-green-600 shadow-sm'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full ${kitchenStatus === 'normal' ? 'bg-green-500' : 'bg-slate-300'}`} />
                    Normal
                  </button>
                  <button
                    onClick={() => kitchenStatus === 'normal' && handleToggleKitchenStatus()}
                    disabled={isSettingBusy}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                      kitchenStatus === 'busy'
                        ? 'bg-white text-amber-600 shadow-sm'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full ${kitchenStatus === 'busy' ? 'bg-amber-500 animate-pulse' : 'bg-slate-300'}`} />
                    Busy
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide border-b border-slate-100">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-3 px-6 py-3 text-[11px] font-extrabold uppercase tracking-[0.1em] rounded-xl whitespace-nowrap transition-all duration-500 relative group ${
                  activeTab === key
                    ? 'text-slate-800 shadow-md ring-1 ring-slate-200'
                    : 'bg-white text-slate-400 border border-slate-100 hover:border-slate-200 hover:text-slate-500'
                }`}
                style={
                  activeTab === key
                    ? { backgroundColor: `${cfg.color}15`, borderBottom: `3px solid ${cfg.color}` }
                    : {}
                }
              >
                <div 
                  className={`p-1.5 rounded-lg transition-colors ${activeTab === key ? '' : 'bg-slate-50'}`}
                  style={activeTab === key ? { backgroundColor: `${cfg.color}25` } : {}}
                >
                  <Icon 
                    name={cfg.icon} 
                    className="w-5 h-5" 
                    style={{ color: cfg.color }}
                  />
                </div>
                {cfg.label}
                {statusCounts[key] > 0 && (
                  <span
                    className={`ml-1 px-2.5 py-0.5 text-[9px] rounded-full font-black ${
                      activeTab === key ? 'bg-white text-slate-800 shadow-sm' : 'bg-slate-100 text-slate-400'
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
        <div className="max-w-[1400px] mx-auto px-0 py-4">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-300">
              <div className="p-8 bg-slate-50 rounded-full mb-6">
                <Icon name="LiveBookingTrack" className="w-16 h-16 opacity-20" />
              </div>
              <p className="font-bold text-sm uppercase tracking-widest">
                No {STATUS_CONFIG[activeTab]?.label.toLowerCase()} orders
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {orders.map((order) => {
                const cfg = STATUS_CONFIG[order.status];
                
                // Urgency Calculation for Scheduled Orders
                let isUrgent = false;
                if (order.isScheduled && order.scheduledFor && order.status === 'PLACED') {
                  const scheduledTime = new Date(order.scheduledFor).getTime();
                  const now = new Date().getTime();
                  const diffMin = (scheduledTime - now) / 60000;
                  if (diffMin <= 30) isUrgent = true; // Urgent if due within 30 mins
                }

                return (
                  <Card
                    key={order._id}
                    className={`group transition-all duration-300 overflow-hidden cursor-pointer border-0 shadow-sm hover:shadow-xl hover:-translate-y-2 ${
                      isUrgent 
                        ? 'ring-2 ring-amber-400' 
                        : 'hover:ring-2 hover:ring-[#20B08E]/20'
                    }`}
                    onClick={() => setSelectedOrder(order)}
                    style={{ borderRadius: '20px' }}
                  >
                    <CardContent className="p-0">
                      <div className="p-6">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-lg transition-transform group-hover:scale-110 ${isUrgent ? 'bg-amber-500 animate-pulse' : 'bg-slate-900'}`}>
                              #{order.orderNumber?.split('-').pop()}
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                {formatTime(order.createdAt)}
                              </p>
                              {order.isScheduled && order.scheduledFor && (
                                <p className={`text-[9px] font-bold mt-1 flex items-center gap-1.5 ${isUrgent ? 'text-amber-600' : 'text-blue-500'}`}>
                                  <Icon name="Clock" className="w-3 h-3" />
                                  {isUrgent ? 'ACTION REQUIRED:' : 'PREPARE BY'} {formatScheduledFor(order.scheduledFor)}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {order.isScheduled && (
                              <span className="px-2.5 py-1 text-[8px] font-bold uppercase tracking-widest bg-blue-50 text-blue-600 border border-blue-100 rounded-full">
                                Scheduled
                              </span>
                            )}
                            <span
                              className="px-3 py-1 text-[9px] font-bold uppercase tracking-[0.1em] rounded-full"
                              style={{
                                backgroundColor: cfg?.bg,
                                color: cfg?.color,
                                border: `1px solid ${cfg?.color}22`,
                              }}
                            >
                              {cfg?.label}
                            </span>
                          </div>
                        </div>

                        {/* Customer */}
                        <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50">
                          <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-xs font-bold text-[#20B08E] border border-slate-100">
                            {order.customer?.name?.charAt(0) || 'C'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">
                              {order.customer?.name || 'Customer'}
                            </p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                              {order.orderType}
                            </p>
                          </div>
                        </div>

                        {/* Items Preview */}
                        <div className="space-y-4 mb-8">
                          {order.items?.slice(0, 3).map((item, i) => (
                            <div key={i} className="flex justify-between items-start">
                              <div className="flex-1 min-w-0 pr-4">
                                <p className="text-sm font-bold text-slate-700 truncate">
                                  {item.quantity}× {item.name}
                                </p>
                                {item.customizations?.length > 0 && (
                                  <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                                    {item.customizations.map(c => {
                                      const group = String(c.groupName || '');
                                      const options = (c.selected || []).map(s => String(s.label || '')).join(', ');
                                      return group ? `${group}: ${options}` : options;
                                    }).join(' • ')}
                                  </p>
                                )}
                              </div>
                              <span className="text-sm font-bold text-slate-400">
                                ₹{item.subtotal}
                              </span>
                            </div>
                          ))}
                          {order.items?.length > 3 && (
                            <div className="pt-2 border-t border-slate-100">
                              <p className="text-[10px] font-bold uppercase text-[#20B08E] tracking-widest">
                                +{order.items.length - 3} more items
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Total & Action */}
                        <div className="flex items-center justify-between pt-6 border-t border-slate-100 gap-3">
                          <div className="min-w-fit">
                            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                              Final Total
                            </p>
                            <span className="text-xl font-bold text-slate-800 tracking-tight">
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
                                className="p-3 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-all border border-red-100"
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
                                className="px-6 py-3 text-[11px] font-black uppercase tracking-[0.15em] text-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                                style={{
                                  background: `linear-gradient(135deg, ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}, ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}dd)`,
                                  boxShadow: `0 8px 20px -6px ${STATUS_CONFIG[NEXT_STATUS[order.status]]?.color}88`,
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
            className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fadeIn p-4 cursor-pointer"
            onClick={() => setSelectedOrder(null)}
          >
            <div 
              className="bg-white rounded-[24px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transform animate-scaleIn flex flex-col border border-slate-100 cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 py-6 border-b border-slate-100">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-bold shadow-xl">
                    #{selectedOrder.orderNumber?.split('-').pop()}
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">
                      Order Receipt
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {new Date(selectedOrder.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-3 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition-all duration-300"
                >
                  <Icon name="Close" className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 space-y-10">
                {/* Status Bar */}
                <div className="flex items-center justify-between p-1 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl shadow-sm border border-slate-100">
                    <Icon name={STATUS_CONFIG[selectedOrder.status]?.icon} className="w-5 h-5" style={{ color: STATUS_CONFIG[selectedOrder.status]?.color }} />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-700">
                      {STATUS_CONFIG[selectedOrder.status]?.label}
                    </span>
                  </div>
                  <span className="px-6 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {selectedOrder.orderType}
                  </span>
                </div>

                {/* Customer Info Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-3xl">
                    <p className="text-[9px] font-bold uppercase text-slate-400 tracking-[0.2em] mb-4">
                      Customer Details
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-sm font-bold text-[#20B08E] border border-slate-100">
                        {selectedOrder.customer?.name?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-800">
                          {selectedOrder.customer?.name || 'Customer'}
                        </p>
                        <p className="text-[11px] font-medium text-slate-400 lowercase truncate max-w-[150px]">
                          {selectedOrder.customer?.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-3xl flex flex-col justify-center">
                    <p className="text-[9px] font-bold uppercase text-slate-400 tracking-[0.2em] mb-3">
                      Contact Info
                    </p>
                    <div className="flex items-center gap-3 text-slate-700">
                      <div className="p-2 bg-white rounded-lg border border-slate-100">
                        <Icon name="PhoneNumber" className="w-4 h-4 text-slate-400" />
                      </div>
                      <span className="text-sm font-bold">
                        {selectedOrder.customer?.contact_no || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Items Section */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-slate-400">
                      Kitchen Slip / Breakdown
                    </h4>
                    <span className="px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest bg-slate-900 text-white rounded-full shadow-lg">
                      {selectedOrder.orderType}
                    </span>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden">
                    {selectedOrder.items?.map((item, i) => (
                      <div key={i} className={`p-6 ${i !== 0 ? 'border-t border-slate-50' : ''} hover:bg-slate-50/30 transition-colors`}>
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-5">
                            <span className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-sm font-bold text-slate-800 shadow-inner">
                              {item.quantity}
                            </span>
                            <div>
                              <span className="text-base font-bold text-slate-800">
                                {item.name}
                              </span>
                              {item.customizations?.length > 0 && (
                                <div className="mt-3 space-y-2">
                                  {item.customizations.map((c, ci) => (
                                    <div key={ci} className="flex items-start gap-3">
                                      <div className="mt-1.5 w-1 h-1 rounded-full bg-[#20B08E]" />
                                      <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                          {c.groupName}
                                        </p>
                                        <p className="text-[11px] text-slate-600 font-semibold">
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
                            <span className="text-base font-bold text-slate-800">
                              ₹{item.subtotal}
                            </span>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                              ₹{item.price} ea.
                            </p>
                          </div>
                        </div>

                        <div className="ml-14 mt-6">
                          <button 
                            onClick={(e) => handleToggleItem(e, item.menuItem._id || item.menuItem)}
                            className="flex items-center gap-2 px-4 py-2 text-[9px] font-bold uppercase tracking-widest bg-white border border-slate-200 hover:border-amber-200 hover:text-amber-600 text-slate-400 rounded-xl transition-all shadow-sm active:scale-95 group"
                          >
                            <Icon name="Warning" className="w-3.5 h-3.5 text-amber-500 group-hover:scale-110 transition-transform" />
                            Snooze Item
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Special Instructions */}
                {selectedOrder.specialInstructions && (
                  <div className="p-6 bg-amber-50 border border-amber-100 rounded-3xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Icon name="Warning" className="w-12 h-12 text-amber-500" />
                    </div>
                    <p className="text-[9px] font-bold uppercase text-amber-600 tracking-[0.2em] mb-2 leading-none relative z-10">
                      Special Instructions
                    </p>
                    <p className="text-sm font-bold text-amber-900 italic relative z-10">
                      "{selectedOrder.specialInstructions}"
                    </p>
                  </div>
                )}

                {/* Bill Summary */}
                <div className="p-8 bg-slate-900 rounded-3xl text-white shadow-2xl relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
                  <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#20B08E]/10 rounded-full blur-2xl" />
                  
                  <div className="relative space-y-4">
                    <div className="flex justify-between text-[11px] font-bold text-white/40 uppercase tracking-widest">
                      <span>Subtotal</span>
                      <span>₹{selectedOrder.totalAmount}</span>
                    </div>
                    {selectedOrder.creditsUsed > 0 && (
                      <div className="flex justify-between text-[11px] font-bold text-amber-400 uppercase tracking-widest">
                        <span>Credits Redeemed ({selectedOrder.creditsUsed} pts)</span>
                        <span>-₹{Math.max(0, (selectedOrder.totalAmount || 0) - (selectedOrder.finalAmount || 0)).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                      <div>
                        <p className="text-[9px] font-bold uppercase text-white/30 tracking-[0.3em] mb-2 leading-none">
                          Grand Total
                        </p>
                        <span className="text-4xl font-extrabold tracking-tighter">
                          ₹{selectedOrder.finalAmount}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                         <span className="px-4 py-1.5 bg-[#20B08E]/20 border border-[#20B08E]/30 rounded-full text-[9px] font-bold uppercase tracking-widest text-[#20B08E]">
                          Paid & Settled
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex gap-4">
                  {['PLACED', 'CONFIRMED'].includes(selectedOrder.status) && (
                    <Button
                      variant="outline"
                      onClick={() => handleRejectOrder(selectedOrder._id)}
                      disabled={isCancelling || isUpdating}
                      className="flex-1 py-6 border-red-200 text-red-500 hover:bg-red-50 font-extrabold tracking-[0.2em] uppercase rounded-2xl transition-all duration-300 active:scale-95"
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
                      className="flex-[2] py-6 text-white font-black tracking-[0.2em] uppercase rounded-2xl transition-all duration-300 shadow-2xl active:scale-95 hover:-translate-y-1"
                      style={{
                        background: `linear-gradient(135deg, ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}, ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}dd)`,
                        boxShadow: `0 20px 40px -10px ${STATUS_CONFIG[NEXT_STATUS[selectedOrder.status]]?.color}88`,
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
    </>
  );
};

export default FoodOrdersDashboard;
