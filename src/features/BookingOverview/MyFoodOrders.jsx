import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  useGetMyFoodOrdersQuery,
  useCancelFoodOrderMutation,
  useClaimFoodOrderRefundMutation,
} from '@/store/services/foodOrderApi';
import { useGetUserCreditBalanceQuery } from '@/store/services/bookingApi';
import { openFoodModal, addToCart } from '@/store/slices/foodOrderSlice';
import DashboardHeader from '@/components/DashboardHeader';
import Loading from '@/components/Loading';
import Icon from '@/components/Icon/Icon';
import Button from '@/components/common/Button';
import { Card, CardContent } from '../BookingOverview/ui/card';
import toastService from '@/utils/toastService';

const STATUS_CONFIG = {
  PLACED: { label: 'Placed', color: '#f59e0b', bg: '#fef3c7', step: 1, icon: 'Notification' },
  CONFIRMED: { label: 'Confirmed', color: '#3b82f6', bg: '#dbeafe', step: 2, icon: 'Checkmark' },
  PREPARING: { label: 'Preparing', color: '#8b5cf6', bg: '#ede9fe', step: 3, icon: 'InProgress' },
  READY: { label: 'Ready', color: '#22c55e', bg: '#dcfce7', step: 4, icon: 'StarFilled' },
  DELIVERED: { label: 'Delivered', color: '#6b7280', bg: '#f3f4f6', step: 5, icon: 'CheckCircle' },
  CANCELLED: { label: 'Cancelled', color: '#ef4444', bg: '#fee2e2', step: 0, icon: 'BookingCancelled' },
  REJECTED: { label: 'Rejected', color: '#ef4444', bg: '#fee2e2', step: 0, icon: 'BookingCancelled' },
  REFUNDED: { label: 'Refunded', color: '#0ea5e9', bg: '#e0f2fe', step: 0, icon: 'Audit' },
};

const MyFoodOrders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userId = useSelector((s) => s?.auth?.user?.id || s?.auth?.user?._id);

  const [page, setPage] = useState(1);
  const { data, isLoading, refetch, isFetching } = useGetMyFoodOrdersQuery({ page, limit: 10 });
  const { data: creditData } = useGetUserCreditBalanceQuery(userId, { skip: !userId });

  const [allOrders, setAllOrders] = useState([]);

  // Interactive state
  const [expandedOrders, setExpandedOrders] = useState({});
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('Ordered by mistake');
  const [customReason, setCustomReason] = useState('');
  // Customer cancellation forces credits. Refund mode is used only for claim refund choice
  const [refundMode, setRefundMode] = useState('original');
  const [viewingRefundOrder, setViewingRefundOrder] = useState(null);
  const [claimRefundOrder, setClaimRefundOrder] = useState(null);

  const [cancelFoodOrder, { isLoading: isCancelling }] = useCancelFoodOrderMutation();
  const [claimFoodOrderRefund, { isLoading: isClaimingRefund }] = useClaimFoodOrderRefundMutation();

  useEffect(() => {
    if (data?.orders) {
      setAllOrders((prev) => {
        if (page === 1) return data.orders;
        const existingIds = new Set(prev.map((o) => o._id));
        const newOrders = data.orders.filter((o) => !existingIds.has(o._id));
        return [...prev, ...newOrders];
      });
    }
  }, [data, page]);

  const isToday = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const activeOrders = useMemo(
    () =>
      allOrders.filter((o) => {
        // Keep REJECTED orders in active if refund is still pending user choice
        const isRejectedPendingRefund =
          o.status === 'REJECTED' && o.refundStatus === 'pending_user_choice';
        return (
          (!['DELIVERED', 'CANCELLED', 'REJECTED', 'REFUNDED'].includes(o.status) ||
            isRejectedPendingRefund) &&
          isToday(o.createdAt)
        );
      }),
    [allOrders],
  );

  const pastOrders = useMemo(
    () =>
      allOrders.filter((o) => {
        const isRejectedPendingRefund =
          o.status === 'REJECTED' && o.refundStatus === 'pending_user_choice';
        return (
          (['DELIVERED', 'CANCELLED', 'REJECTED', 'REFUNDED'].includes(o.status) &&
            !isRejectedPendingRefund) ||
          !isToday(o.createdAt)
        );
      }),
    [allOrders],
  );

  const toggleExpandOrder = (orderId) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleAddMoreItems = (order) => {
    dispatch(
      openFoodModal({
        entityId: order.entity?._id || order.entity,
        entityName: order.entity?.name || 'Restaurant',
        bookingId: order.booking?._id || order.booking,
      }),
    );
  };

  const handleConfirmCancel = async () => {
    if (!cancellingOrder) return;
    const finalReason =
      cancelReason === 'Other' ? customReason.trim() || 'Cancelled by user' : cancelReason;

    try {
      const res = await cancelFoodOrder({
        id: cancellingOrder._id,
        reason: finalReason,
        refundMode: 'credits', // Backend enforces this anyway
      }).unwrap();

      toastService.success(res.message || 'Order cancelled successfully!');
      setCancellingOrder(null);
      setCustomReason('');
      refetch();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to cancel order.');
    }
  };

  const handleClaimRefundSubmit = async () => {
    if (!claimRefundOrder) return;

    try {
      const res = await claimFoodOrderRefund({
        id: claimRefundOrder._id,
        refundMode,
      }).unwrap();

      toastService.success(res.message || 'Refund processed successfully!');
      setClaimRefundOrder(null);
      // Reset page to 1 to force a fresh fetch and show updated refundStatus
      setPage(1);
      setAllOrders([]);
      refetch();
    } catch (err) {
      const errMsg = err?.data?.message || 'Failed to process refund. Please try again or contact support.';
      toastService.error(errMsg);
    }
  };


  const handleOrderAgain = (order) => {
    order.items.forEach((item) => {
      const extra = (item.customizations || []).reduce(
        (acc, g) =>
          acc + (g.selected || []).reduce((sacc, s) => sacc + (s.extraPrice || 0), 0),
        0,
      );

      dispatch(
        addToCart({
          menuItem: {
            _id: item.menuItem?._id || item.menuItem,
            name: item.name,
            price: Math.max(0, (item.price || 0) - extra),
            image: item.image,
          },
          quantity: item.quantity,
          customizations: (item.customizations || []).map((c) => ({
            name: c.groupName,
            selected: c.selected,
          })),
        }),
      );
    });

    dispatch(
      openFoodModal({
        entityId: order.entity?._id || order.entity,
        entityName: order.entity?.name || 'Restaurant',
        bookingId: order.booking?._id || order.booking,
      }),
    );

    toastService.success('Items added to cart!');
  };

  const getStepProgress = (status) => {
    const step = STATUS_CONFIG[status]?.step || 0;
    if (status === 'CANCELLED') return 0;
    return (step / 5) * 100;
  };

  const renderPaymentMethodBadge = (order) => {
    if (order.paymentMethod === 'credits' || (order.creditsUsed > 0 && order.finalAmount === 0)) {
      return (
        <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-2.5 py-1 rounded-lg border border-purple-200 inline-flex items-center gap-1">
          <span>👛</span> Wallet Credits
        </span>
      );
    }
    if (order.creditsUsed > 0 && order.finalAmount > 0) {
      return (
        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg border border-indigo-200 inline-flex items-center gap-1">
          <span>💳</span> Credits + Online
        </span>
      );
    }
    return (
      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
        <span>💳</span> Online Payment
      </span>
    );
  };

  const renderRefundCard = (order) => {
    if (!['CANCELLED', 'REFUNDED', 'REJECTED'].includes(order.status)) return null;

    const isPendingChoice = order.status === 'REJECTED' && order.refundStatus === 'pending_user_choice';

    // For pending_user_choice, show a prominent action banner
    if (isPendingChoice) {
      return (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-300 rounded-2xl space-y-3 text-xs animate-pulse-slow">
          <div className="flex items-center gap-2 font-bold text-amber-800">
            <span>⚠️</span>
            <span>Your order was rejected — Refund Pending Your Choice</span>
          </div>
          <p className="text-amber-700 text-[11px] leading-relaxed">
            You are entitled to a full refund of <strong>₹{order.finalAmount}</strong>.
            Choose your preferred refund method to receive it.
          </p>
          <button
            type="button"
            onClick={() => {
              setClaimRefundOrder(order);
              setRefundMode('original');
            }}
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <span>💸</span> Claim Your Refund Now
          </button>
          {order.cancellationReason && (
            <div className="pt-1 text-[11px] text-amber-700">
              <span className="font-medium">Rejection reason: </span>
              <span className="italic">"{order.cancellationReason}"</span>
            </div>
          )}
        </div>
      );
    }

    const isWalletRefund =
      order.refundMode === 'credits' ||
      order.paymentMethod === 'credits' ||
      (order.creditsUsed > 0 && order.finalAmount === 0);

    const refundAmt = order.refundAmount > 0 ? order.refundAmount : order.finalAmount;

    return (
      <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
        <div className="flex items-center justify-between font-bold text-slate-800">
          <span className="flex items-center gap-1.5">
            <span>🔄</span> Refund Summary
          </span>
          <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 text-[10px] font-extrabold uppercase">
            {order.refundStatus === 'processed'
              ? 'Refunded'
              : order.refundStatus === 'pending'
              ? 'Initiated'
              : order.refundStatus === 'failed'
              ? 'Failed'
              : order.refundStatus === 'none'
              ? 'No Refund Due'
              : 'Completed'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
          <div>
            <span className="text-slate-400 block font-medium">Refund Amount</span>
            <span className="font-extrabold text-slate-800 text-sm">₹{refundAmt || 0}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Refund Destination</span>
            <span className="font-bold text-slate-700 leading-tight block mt-0.5">
              {isWalletRefund
                ? '👛 WorkLeisure Wallet Credits (Instant Credit)'
                : '💳 Original Payment Method (Razorpay • 5-7 days)'}
            </span>
          </div>
        </div>

        {order.cancellationReason && (
          <div className="pt-1 text-[11px]">
            <span className="text-slate-400 font-medium">Reason: </span>
            <span className="text-slate-700 italic">"{order.cancellationReason}"</span>
          </div>
        )}

        {order.refundId && (
          <div className="pt-1 text-[10px] text-slate-400 font-mono">
            Ref ID: {order.refundId}
          </div>
        )}
      </div>
    );
  };


  if (isLoading && page === 1) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <DashboardHeader title="My Food Orders" />

      <div className="max-w-6xl mx-auto px-4 py-4 space-y-6">
        {/* Wallet Credits & Refund Info Bar */}
        <div className="bg-gradient-to-r from-teal-700 to-[#0d9488] rounded-xl p-6 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {/* <span className="text-xl">👛</span> */}
              <h3 className="font-bold text-sm text-teal-100 uppercase tracking-wider">
                WorkLeisure Wallet Credits
              </h3>
            </div>
            <div className="text-3xl font-extrabold tracking-tight">
              {creditData?.creditBalance ?? 0}{' '}
              <span className="text-xs font-semibold text-teal-200">credits</span>
              <span className="text-base font-medium text-white ml-2">
                (≈ ₹{creditData?.creditBalanceInINR ?? Math.round((creditData?.creditBalance || 0) * 1)})
              </span>
            </div>
            <p className="text-[12px] text-teal-100/80 leading-relaxed max-w-lg">
              Cancelled orders refunded to Wallet Credits are added instantly here and can be used for future bookings and food orders.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/booking/credits')}
            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer"
          >
            <Icon name="Audit" className="w-4 h-4" />
            View Wallet History
          </button>
        </div>

        {/* Active Orders Section */}
        <section>
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-[#20B08E]/10 rounded-xl">
              <Icon name="LiveBookingTrack" className="w-6 h-6 text-[#20B08E]" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Active Orders</h2>
          </div>

          {activeOrders.length === 0 ? (
            <Card className="rounded-2xl p-12 text-center border-dashed border-2 border-slate-200 bg-white/50">
              <CardContent className="p-0">
                <Icon name="Restaurant" className="mx-auto w-16 h-16 text-slate-200 mb-4" />
                <p className="text-slate-800 font-bold text-lg mb-1 tracking-tight">Craving something?</p>
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  Order something delicious while you work!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {activeOrders.map((order) => {
                const isExpanded = Boolean(expandedOrders[order._id]);
                const displayedItems = isExpanded ? order.items : order.items.slice(0, 2);
                const canCancel = ['PLACED', 'CONFIRMED', 'PREPARING'].includes(order.status);

                return (
                  <Card
                    key={order._id}
                    className="rounded-2xl p-6 shadow-sm border border-slate-100 bg-white hover:shadow-xl transition-all duration-500"
                  >
                    <CardContent className="p-0">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                              Order #{order.orderNumber?.split('-').pop()}
                            </p>
                            {renderPaymentMethodBadge(order)}
                          </div>
                          <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">
                            {order.entity?.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1">
                              <Icon name="Calendar" className="w-3.5 h-3.5" />
                              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Icon name="Clock" className="w-3.5 h-3.5" />
                              {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                        <div
                          className="flex items-center gap-2 px-4 py-2 rounded-xl"
                          style={{ backgroundColor: STATUS_CONFIG[order.status]?.bg }}
                        >
                          <Icon
                            name={STATUS_CONFIG[order.status]?.icon}
                            className="w-4 h-4"
                            style={{ color: STATUS_CONFIG[order.status]?.color }}
                          />
                          <span
                            className="text-[10px] font-bold uppercase tracking-widest"
                            style={{ color: STATUS_CONFIG[order.status]?.color }}
                          >
                            {STATUS_CONFIG[order.status]?.label}
                          </span>
                        </div>
                      </div>

                      {/* Visual Progress Bar */}
                      <div className="relative h-2 bg-slate-50 rounded-full mb-6 overflow-hidden border border-slate-100 shadow-inner">
                        <div
                          className="absolute left-0 top-0 h-full bg-gradient-to-r from-[#20B08E] to-[#0d9488] transition-all duration-1000 ease-out"
                          style={{ width: `${getStepProgress(order.status)}%` }}
                        />
                      </div>

                      {/* Food Items List */}
                      <div className="flex justify-between items-start mb-6">
                        <div className="space-y-3 flex-1 min-w-0 mr-6">
                          {displayedItems.map((item, i) => (
                            <div key={i} className="flex items-start gap-3">
                              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#20B08E]" />
                              <div>
                                <p className="text-sm font-bold text-slate-700">
                                  {item.quantity}× {item.name}
                                </p>
                                {item.customizations?.length > 0 && (
                                  <p className="text-[11px] text-slate-400 font-medium mt-0.5 max-w-[260px]">
                                    {item.customizations
                                      .map(
                                        (c) =>
                                          `${c.groupName}: ${(c.selected?.map((s) => s.label) || []).join(', ')}`,
                                      )
                                      .join(' • ')}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                          {order.items.length > 2 && (
                            <button
                              type="button"
                              onClick={() => toggleExpandOrder(order._id)}
                              className="text-xs font-bold text-[#20B08E] hover:underline cursor-pointer flex items-center gap-1 mt-1 transition-all"
                            >
                              {isExpanded
                                ? 'Show less ▲'
                                : `+${order.items.length - 2} more items ▼`}
                            </button>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                            Amount Paid
                          </p>
                          <p className="text-2xl font-extrabold text-slate-800 tracking-tighter">
                            ₹{order.finalAmount}
                          </p>
                        </div>
                      </div>

                      {/* Refund Card if applicable */}
                      {renderRefundCard(order)}

                      {/* Order Action Buttons: Add Items / Cancel Order */}
                      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleAddMoreItems(order)}
                          className="px-4 py-2 bg-[#20B08E]/10 hover:bg-[#20B08E]/20 text-[#20B08E] text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all"
                        >
                          <Icon name="Plus" className="w-3.5 h-3.5" />
                          Add Items
                        </button>
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => {
                              setCancellingOrder(order);
                              setCancelReason('Ordered by mistake');
                            }}
                            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all"
                          >
                            <Icon name="BookingCancelled" className="w-3.5 h-3.5" />
                            Cancel Order
                          </button>
                        )}
                        {order.status === 'REJECTED' && order.refundStatus === 'pending_user_choice' && (
                          <button
                            type="button"
                            onClick={() => {
                              setClaimRefundOrder(order);
                              setRefundMode('original');
                            }}
                            className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-600 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all animate-pulse"
                          >
                            <span>💸</span>
                            Claim Refund
                          </button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Order History Section */}
        <section>
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-slate-100 rounded-xl">
              <Icon name="Books" className="w-6 h-6 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Order History</h2>
          </div>

          <div className="space-y-4">
            {pastOrders.map((order) => {
              const isExpanded = Boolean(expandedOrders[order._id]);
              const displayedItems = isExpanded ? order.items : order.items.slice(0, 2);

              return (
                <Card
                  key={order._id}
                  className="rounded-2xl p-5 flex flex-col gap-3 border border-slate-100 bg-white hover:shadow-md transition-all duration-300"
                >
                  <CardContent className="p-0 space-y-3">
                    <div className="flex items-center w-full gap-5">
                      <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 border border-slate-100 shadow-inner group-hover:bg-slate-100 transition-colors">
                        <Icon name="Restaurant" className="w-7 h-7 opacity-30" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-slate-800 text-base truncate tracking-tight">
                            {order.entity?.name}
                          </h4>
                          {renderPaymentMethodBadge(order)}
                        </div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                          #{order.orderNumber?.split('-').pop()} • {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })} {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} • ₹{order.finalAmount}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border ${
                            order.status === 'CANCELLED'
                              ? 'bg-red-50 text-red-500 border-red-100'
                              : order.status === 'REJECTED'
                              ? 'bg-orange-50 text-orange-600 border-orange-100'
                              : 'bg-slate-50 text-slate-500 border-slate-100'
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.status === 'REJECTED' && order.refundStatus === 'pending_user_choice' && (
                          <button
                            type="button"
                            onClick={() => {
                              setClaimRefundOrder(order);
                              setRefundMode('original');
                            }}
                            className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-600 text-[10px] font-bold rounded-xl flex items-center gap-1.5 transition-all animate-pulse"
                          >
                            <span>💸</span>
                            Claim Refund
                          </button>
                        )}
                        <button
                          onClick={() => handleOrderAgain(order)}
                          className="p-3 text-[#20B08E] bg-[#20B08E]/5 hover:bg-[#20B08E]/10 rounded-2xl transition-all duration-300 active:scale-90"
                          title="Order Again"
                        >
                          <Icon name="RefreshIcon" className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Past Order Items */}
                    <div className="pl-19 pt-1 border-t border-slate-50 text-xs text-slate-600">
                      {displayedItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between py-0.5">
                          <span>
                            {item.quantity}× {item.name}
                          </span>
                          <span className="text-slate-400">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <button
                          type="button"
                          onClick={() => toggleExpandOrder(order._id)}
                          className="text-[11px] font-bold text-[#20B08E] hover:underline cursor-pointer flex items-center gap-1 mt-1"
                        >
                          {isExpanded
                            ? 'Show less ▲'
                            : `+${order.items.length - 2} more items ▼`}
                        </button>
                      )}
                    </div>

                    {/* Refund details on past orders */}
                    {renderRefundCard(order)}
                  </CardContent>
                </Card>
              );
            })}

            {pastOrders.length === 0 && (
              <p className="text-slate-500 text-center py-4 text-sm font-medium">
                No past orders found.
              </p>
            )}

            {data?.pagination && data.pagination.page < data.pagination.totalPages && (
              <div className="flex justify-center mt-6 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={isFetching}
                  className="w-full sm:w-auto font-semibold px-8 py-2 border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  {isFetching ? 'Loading...' : 'Load More Orders'}
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Cancellation & Refund Options Modal */}
      {cancellingOrder && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-gray-100 space-y-5 animate-scaleIn">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-800">Cancel Food Order</h3>
              <button
                type="button"
                onClick={() => setCancellingOrder(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-600 bg-amber-50 border border-amber-200 rounded-xl p-3 leading-relaxed">
              Order <strong>#{cancellingOrder.orderNumber?.split('-').pop()}</strong> at{' '}
              <strong>{cancellingOrder.entity?.name}</strong> (₹{cancellingOrder.finalAmount})
            </div>

            {/* Cancellation Reason */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                Reason for Cancellation
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full text-xs font-medium border border-slate-200 rounded-xl p-3 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
              >
                <option value="Ordered by mistake">Ordered by mistake</option>
                <option value="Food preparation taking too long">Food preparation taking too long</option>
                <option value="Change of plans / Leaving venue">Change of plans / Leaving venue</option>
                <option value="Other">Other</option>
              </select>
              {cancelReason === 'Other' && (
                <input
                  type="text"
                  placeholder="Please specify cancellation reason..."
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-3 mt-2 focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
                />
              )}
            </div>

            {/* 50% Penalty Notice */}
            <div className="space-y-2">
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-3">
                <span className="text-red-500 text-lg">⚠️</span>
                <p className="text-xs text-red-700 leading-relaxed font-medium">
                  <strong>Cancellation Policy:</strong> If you cancel this order, you will receive only <strong>50%</strong> of the amount paid as a refund. The refund will be credited instantly to your WorkLeisure Credits.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCancellingOrder(null)}
                className="flex-1 py-3 text-xs font-bold text-slate-600 rounded-xl border-slate-200"
              >
                Keep Order
              </Button>
              <Button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="flex-1 py-3 text-xs font-bold bg-red-500 hover:bg-red-600 text-white rounded-xl shadow-md"
              >
                {isCancelling ? 'Cancelling...' : 'Confirm Cancel & Refund'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Claim Refund Modal */}
      {claimRefundOrder && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-gray-100 space-y-5 animate-scaleIn">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-800">Claim Your Refund</h3>
              <button
                type="button"
                onClick={() => setClaimRefundOrder(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-600 bg-red-50 border border-red-200 rounded-xl p-3 leading-relaxed flex gap-2">
              <span className="text-red-500">❌</span>
              <span>
                Your order <strong>#{claimRefundOrder.orderNumber?.split('-').pop()}</strong> at <strong>{claimRefundOrder.entity?.name}</strong> was rejected because the item or order is unavailable.
              </span>
            </div>
            
            <p className="text-xs font-medium text-slate-600">
              You are entitled to a full refund of <strong>₹{claimRefundOrder.finalAmount}</strong>. Please choose how you would like to receive it:
            </p>

            {/* Refund Method */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRefundMode('original')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    refundMode === 'original'
                      ? 'border-[#20B08E] bg-[#20B08E]/10 text-slate-800 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5 mb-1">
                    <span>💳</span> Original Payment
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Refund back to bank/card (4-7 business days)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setRefundMode('credits')}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    refundMode === 'credits'
                      ? 'border-[#20B08E] bg-[#20B08E]/10 text-slate-800 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5 mb-1">
                    <span>👛</span> Wallet Credits
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Instant credit to WorkLeisure balance
                  </p>
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setClaimRefundOrder(null)}
                className="flex-1 py-3 text-xs font-bold text-slate-600 rounded-xl border-slate-200"
              >
                Decide Later
              </Button>
              <Button
                type="button"
                onClick={handleClaimRefundSubmit}
                disabled={isClaimingRefund}
                className="flex-1 py-3 text-xs font-bold bg-[#20B08E] hover:bg-[#1a8e72] text-white rounded-xl shadow-md"
              >
                {isClaimingRefund ? 'Processing...' : 'Claim Refund'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyFoodOrders;
