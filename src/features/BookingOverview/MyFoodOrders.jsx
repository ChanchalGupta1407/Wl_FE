import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMyFoodOrdersQuery } from '@/store/services/foodOrderApi';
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
  REFUNDED: { label: 'Refunded', color: '#0ea5e9', bg: '#e0f2fe', step: 0, icon: 'Audit' },
};

const MyFoodOrders = () => {
  const dispatch = useDispatch();
  
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch, isFetching } = useGetMyFoodOrdersQuery({ page, limit: 10 });
  const [allOrders, setAllOrders] = useState([]);

  useEffect(() => {
    if (data?.orders) {
      setAllOrders(prev => {
        if (page === 1) return data.orders;
        const existingIds = new Set(prev.map(o => o._id));
        const newOrders = data.orders.filter(o => !existingIds.has(o._id));
        return [...prev, ...newOrders];
      });
    }
  }, [data, page]);

  const isToday = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const activeOrders = useMemo(() => 
    allOrders.filter(o => !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status) && isToday(o.createdAt)), 
  [allOrders]);

  const pastOrders = useMemo(() => 
    allOrders.filter(o => ['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status) || !isToday(o.createdAt)), 
  [allOrders]);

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
            _id: item.menuItem._id || item.menuItem,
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
        entityId: order.entity._id || order.entity,
        entityName: order.entity.name || 'Restaurant',
        bookingId: order.booking,
      }),
    );

    toastService.success('Items added to cart!');
  };

  const getStepProgress = (status) => {
    const step = STATUS_CONFIG[status]?.step || 0;
    if (status === 'CANCELLED') return 0;
    return (step / 5) * 100;
  };

  if (isLoading && page === 1) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <DashboardHeader title="My Food Orders" />
      
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-12">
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
                <p className="text-xs text-slate-500 mt-1 font-medium">Order something delicious while you work!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {activeOrders.map((order) => (
                <Card key={order._id} className="rounded-2xl p-8 shadow-sm border border-slate-100 bg-white hover:shadow-xl transition-all duration-500">
                  <CardContent className="p-0">
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Order #{order.orderNumber?.split('-').pop()}</p>
                        <h3 className="text-lg font-extrabold text-slate-800 mt-1 tracking-tight">{order.entity?.name}</h3>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ backgroundColor: STATUS_CONFIG[order.status]?.bg }}>
                        <Icon name={STATUS_CONFIG[order.status]?.icon} className="w-4 h-4" style={{ color: STATUS_CONFIG[order.status]?.color }} />
                        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: STATUS_CONFIG[order.status]?.color }}>
                          {STATUS_CONFIG[order.status]?.label}
                        </span>
                      </div>
                    </div>

                    {/* Visual Progress Bar */}
                    <div className="relative h-2 bg-slate-50 rounded-full mb-10 overflow-hidden border border-slate-100 shadow-inner">
                      <div 
                        className="absolute left-0 top-0 h-full bg-gradient-to-r from-[#20B08E] to-[#0d9488] transition-all duration-1000 ease-out"
                        style={{ width: `${getStepProgress(order.status)}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="space-y-3 flex-1 min-w-0 mr-6">
                        {order.items.slice(0, 2).map((item, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <div className="mt-1.5 w-1 h-1 rounded-full bg-slate-200" />
                            <div>
                              <p className="text-sm font-bold text-slate-700">
                                {item.quantity}× {item.name}
                              </p>
                              {item.customizations?.length > 0 && (
                                <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5 max-w-[200px]">
                                  {item.customizations
                                    .map((c) => `${c.groupName}: ${(c.selected?.map((s) => s.label) || []).join(', ')}`)
                                    .join(' • ')}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <p className="text-[10px] font-extrabold text-[#20B08E] tracking-widest uppercase ml-4">
                            +{order.items.length - 2} more items
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Amount Paid
                        </p>
                        <p className="text-2xl font-extrabold text-slate-800 tracking-tighter">₹{order.finalAmount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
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
            {pastOrders.map((order) => (
              <Card key={order._id} className="rounded-2xl p-5 flex items-center gap-5 border border-slate-100 bg-white hover:shadow-md transition-all duration-300">
                <CardContent className="p-0 flex items-center w-full gap-5">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 border border-slate-100 shadow-inner group-hover:bg-slate-100 transition-colors">
                    <Icon name="Restaurant" className="w-7 h-7 opacity-30" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-extrabold text-slate-800 text-base truncate tracking-tight">{order.entity?.name}</h4>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} • ₹{order.finalAmount}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border ${order.status === 'CANCELLED' ? 'bg-red-50 text-red-500 border-red-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                      {order.status}
                    </span>
                    <button 
                      onClick={() => handleOrderAgain(order)}
                      className="p-3 text-[#20B08E] bg-[#20B08E]/5 hover:bg-[#20B08E]/10 rounded-2xl transition-all duration-300 active:scale-90"
                      title="Order Again"
                    >
                      <Icon name="RefreshIcon" className="w-5 h-5" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {pastOrders.length === 0 && (
              <p className="text-slate-500 text-center py-4 text-sm font-medium">No past orders found.</p>
            )}

            {data?.pagination && data.pagination.page < data.pagination.totalPages && (
              <div className="flex justify-center mt-6 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setPage(p => p + 1)}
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
    </div>
  );
};

export default MyFoodOrders;

