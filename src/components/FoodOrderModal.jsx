import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  IoClose,
  IoAdd,
  IoRemove,
  IoCart,
  IoChevronBack,
  IoCalendar,
  IoTime,
} from 'react-icons/io5';
import { MdRestaurantMenu, MdEventAvailable } from 'react-icons/md';
import toastService from '../utils/toastService';
import {
  creditsToInrDisplay,
} from '../utils/creditConfig';
import { useCreditRedemptionPreview } from '../store/services/creditConfigApi';
import {
  closeFoodModal,
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  setOrderType,
  setSpecialInstructions,
  setSelectedBooking,
  selectCartTotal,
  selectCartItemCount,
  resetFoodOrder,
} from '@/store/slices/foodOrderSlice';
import {
  useGetEntityMenuQuery,
  usePlaceOrderMutation,
  useVerifyFoodOrderPaymentMutation,
} from '@/store/services/foodOrderApi';
import {
  useGetConfirmedBookingsForEntityQuery,
  useGetUserCreditBalanceQuery,
} from '@/store/services/bookingApi';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import Icon from './Icon/Icon';
import Loading from './Loading';

const FOOD_TYPE_COLORS = {
  veg: '#22c55e',
  'non-veg': '#ef4444',
  egg: '#f59e0b',
  vegan: '#10b981',
};

const FoodOrderModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    isModalOpen,
    selectedBookingId,
    selectedEntityId,
    selectedEntityName,
    cartItems,
    orderType,
    specialInstructions,
  } = useSelector((s) => s.foodOrder);
  const userId = useSelector((s) => s?.auth?.user?.id);
  const cartTotal = useSelector(selectCartTotal);
  const cartCount = useSelector(selectCartItemCount);
  const isAuthenticated = useSelector((store) => store.auth.isAuthenticated);
  const { data: userDetailsData } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const currentUser = userDetailsData?.data?.user || userDetailsData?.user || null;

  const [step, setStep] = useState('booking-select'); // 'booking-select' | 'menu' | 'cart'
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [creditsToUse, setCreditsToUse] = useState(0);

  const [customizingItem, setCustomizingItem] = useState(null);
  const [tempCustomizations, setTempCustomizations] = useState([]);

  const { data: menuData, isLoading: menuLoading } = useGetEntityMenuQuery(
    { entityId: selectedEntityId, ...(foodTypeFilter !== 'all' && { foodType: foodTypeFilter }) },
    { skip: !selectedEntityId || !isModalOpen },
  );

  const { data: confirmedBookingsData, isLoading: bookingsLoading } =
    useGetConfirmedBookingsForEntityQuery(selectedEntityId, {
      skip: !selectedEntityId || !isModalOpen || !isAuthenticated,
    });

  const confirmedBookings = confirmedBookingsData?.bookings || [];

  const { data: creditBalance } = useGetUserCreditBalanceQuery(userId, {
    skip: !userId || !isModalOpen,
  });

  const availableCredits = creditBalance?.creditBalance || 0;
  const availableCreditsInInr =
    creditBalance?.creditBalanceInINR ??
    creditsToInrDisplay(availableCredits, creditBalance?.creditValueInINR);

  const { preview } = useCreditRedemptionPreview({
    payableAmountInr: cartTotal,
    creditsRequested: creditsToUse,
    availableCredits,
    enabled: isModalOpen && cartTotal > 0,
  });

  useEffect(() => {
    if (!preview) return;
    if (creditsToUse > preview.maxCreditsRedeemable) {
      setCreditsToUse(preview.maxCreditsRedeemable);
    }
  }, [preview, creditsToUse]);

  const maxCreditsUsable = preview?.maxCreditsRedeemable ?? 0;
  const creditsDiscountInr = preview?.redeemPointsValueInINR ?? 0;
  const finalAmount = preview?.payableAmount ?? cartTotal;

  // Auto-select booking if only one exists, or skip selection step if bookingId is pre-set
  useEffect(() => {
    if (selectedBookingId) {
      setStep('menu');
    } else if (confirmedBookings.length === 1) {
      dispatch(
        setSelectedBooking({
          bookingId: confirmedBookings[0]._id,
          entityId: selectedEntityId,
          entityName: selectedEntityName,
        }),
      );
      setStep('menu');
    } else if (confirmedBookings.length > 1 && !selectedBookingId) {
      setStep('booking-select');
    }
  }, [confirmedBookings, selectedBookingId, selectedEntityId, selectedEntityName, dispatch]);

  // Find the selected booking object for scheduling info
  const selectedBookingObj = useMemo(() => {
    return confirmedBookings.find((b) => b._id === selectedBookingId) || null;
  }, [confirmedBookings, selectedBookingId]);

  const isScheduledOrder = selectedBookingObj?.isUpcoming || false;

  const [placeOrder, { isLoading: isPlacing }] = usePlaceOrderMutation();
  const [verifyPayment] = useVerifyFoodOrderPaymentMutation();

  const loadRazorpayScript = (src) => {
    // If Razorpay was loaded globally from index.html, skip dynamic injection
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      try { document.body.appendChild(script); } catch (e) { console.warn('Script injection blocked by privacy settings', e); }
    });
  };

  const categories = useMemo(() => {
    if (!menuData?.categories) return [];
    return menuData.categories;
  }, [menuData]);

  const allItems = useMemo(() => {
    return categories.flatMap((cat) => cat.items || []);
  }, [categories]);

  const filteredItems = useMemo(() => {
    let items =
      activeCategory === 'All'
        ? allItems
        : categories.find((c) => c.category === activeCategory)?.items || [];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (i) =>
          i.name?.toLowerCase().includes(q) ||
          i.description?.toLowerCase().includes(q) ||
          i.tags?.some((t) => t.toLowerCase().includes(q)),
      );
    }
    return items;
  }, [allItems, categories, activeCategory, searchQuery]);

  const categoryNames = useMemo(() => {
    return ['All', ...categories.map((c) => c.category)];
  }, [categories]);

  const handleAddToCart = useCallback(
    (menuItem) => {
      if (menuItem.customizations?.length > 0) {
        setCustomizingItem(menuItem);
        // Initialize temp customizations with defaults from schema
        setTempCustomizations(
          menuItem.customizations.map((g) => ({
            name: g.name,
            isRequired: g.isRequired,
            minSelections: g.minSelections || 0,
            maxSelections: g.maxSelections || 1,
            options: g.options,
            selected: [],
          })),
        );
        return;
      }
      dispatch(addToCart({ menuItem, quantity: 1, customizations: [] }));
      toastService.success(`${menuItem.name} added to cart`, { autoClose: 1000 });
    },
    [dispatch],
  );

  const handleToggleOption = (groupName, option) => {
    setTempCustomizations((prev) =>
      prev.map((g) => {
        if (g.name !== groupName) return g;
        const isSelected = g.selected.some((s) => s.label === option.label);
        let newSelected = [...g.selected];

        if (isSelected) {
          newSelected = newSelected.filter((s) => s.label !== option.label);
        } else {
          if (g.maxSelections === 1) {
            newSelected = [option];
          } else if (g.selected.length < g.maxSelections) {
            newSelected.push(option);
          } else {
            toastService.error(`Maximum ${g.maxSelections} selections allowed for ${g.name}`);
            return g;
          }
        }
        return { ...g, selected: newSelected };
      }),
    );
  };

  const handleConfirmCustomization = () => {
    // Validate rules
    for (const group of tempCustomizations) {
      if (group.selected.length < group.minSelections) {
        toastService.error(`Please select at least ${group.minSelections} for ${group.name}`);
        return;
      }
    }

    dispatch(
      addToCart({
        menuItem: customizingItem,
        quantity: 1,
        customizations: tempCustomizations.map((c) => ({
          name: c.name,
          selected: c.selected,
        })),
      }),
    );
    toastService.success(`${customizingItem.name} added to cart`, { autoClose: 1000 });
    setCustomizingItem(null);
    setTempCustomizations([]);
  };

  const getItemCartQty = useCallback(
    (itemId) => {
      return cartItems
        .filter((ci) => ci.menuItemId === itemId)
        .reduce((sum, ci) => sum + ci.quantity, 0);
    },
    [cartItems],
  );

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toastService.error('Your cart is empty');
      return;
    }
    if (!selectedBookingId) {
      toastService.error('Please select a booking first');
      return;
    }
    try {
      const orderItems = cartItems.map((ci) => ({
        menuItemId: ci.menuItemId,
        quantity: ci.quantity,
        customizations: ci.customizations,
      }));

      let paymentMethod = 'razorpay';
      if (creditsToUse > 0 && finalAmount <= 0) paymentMethod = 'credits';
      else if (creditsToUse > 0) paymentMethod = 'partial';

      const res = await placeOrder({
        entityId: selectedEntityId,
        bookingId: selectedBookingId,
        items: orderItems,
        orderType,
        specialInstructions,
        paymentMethod,
        creditsToUse,
      }).unwrap();

      if (res.data?.razorpayOrder) {
        const rpOrder = res.data.razorpayOrder;
        const foodOrderId = res.data.order._id;

        const scriptLoaded = await loadRazorpayScript(
          'https://checkout.razorpay.com/v1/checkout.js',
        );
        if (!scriptLoaded) {
          return toastService.error('Payment gateway blocked by browser privacy settings. Please disable Advanced Tracking Protection or your ad-blocker temporarily to pay.');
        }

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: rpOrder.amount,
          currency: rpOrder.currency,
          name: selectedEntityName || 'WorkLeisure Restaurant',
          description: `Food Order ${res.data.order.orderNumber}`,
          order_id: rpOrder.id,
          prefill: {
            name: currentUser?.name || '',
            email: currentUser?.email || '',
            contact: currentUser?.contact_no || '',
          },
          theme: { color: '#20B08E' },
          handler: async function (response) {
            try {
              await verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                foodOrderId: foodOrderId,
              }).unwrap();

              toastService.success(
                isScheduledOrder ? 'Scheduled order placed & payment verified! 📅🎉' : 'Order placed successfully! 🎉',
              );
              dispatch(resetFoodOrder());
              navigate('/booking/food-orders');
            } catch (verifyErr) {
              console.error('Food order payment verification error:', verifyErr);
              toastService.error(verifyErr?.data?.message || 'Payment verification failed. Check My Orders.');
              dispatch(resetFoodOrder());
              navigate('/booking/food-orders');
            }
          },
          modal: {
            ondismiss: () => {
              toastService.info('Payment cancelled. You can retry from your orders.');
              dispatch(resetFoodOrder());
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        toastService.success(
          isScheduledOrder ? 'Scheduled order placed! 📅🎉' : 'Order placed successfully! 🎉',
        );
        dispatch(resetFoodOrder());
        navigate('/booking/food-orders');
      }
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to place order');
    }
  };

  const handleClose = () => {
    dispatch(closeFoodModal());
    setStep('booking-select');
    setSearchQuery('');
    setActiveCategory('All');
    setFoodTypeFilter('all');
    setCreditsToUse(0);
  };

  const handleSelectBooking = (booking) => {
    dispatch(
      setSelectedBooking({
        bookingId: booking._id,
        entityId: selectedEntityId,
        entityName: selectedEntityName,
      }),
    );
    setStep('menu');
  };

  const formatBookingTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatBookingDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col transform animate-scaleIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {step !== 'menu' && (
              <button
                onClick={() => setStep(step === 'cart' ? 'menu' : 'menu')}
                className="p-1 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
              >
                <IoChevronBack size={22} />
              </button>
            )}
            <MdRestaurantMenu className="text-2xl text-[#20B08E]" />
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                {step === 'cart' ? 'Your Cart' : 'Order Food'}
              </h3>
              <p className="text-xs text-gray-500">{selectedEntityName || 'Menu'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {step === 'menu' && cartCount > 0 && (
              <button
                onClick={() => setStep('cart')}
                className="relative flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#20B08E] rounded-lg hover:bg-[#1a9a7d] transition"
              >
                <IoCart size={18} />
                Cart
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              </button>
            )}
            <button
              onClick={handleClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
            >
              <IoClose size={22} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Booking Selection Step */}
          {step === 'booking-select' && (
            <div className="p-6">
              {bookingsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loading />
                </div>
              ) : !isAuthenticated ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <MdEventAvailable className="text-6xl mb-4 opacity-30" />
                  <p className="font-semibold text-gray-600 text-lg mb-2">Login Required</p>
                  <p className="text-sm text-gray-400 text-center">Please log in to order food.</p>
                </div>
              ) : confirmedBookings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <MdEventAvailable className="text-6xl mb-4 opacity-30" />
                  <p className="font-semibold text-gray-600 text-lg mb-2">No Confirmed Booking</p>
                  <p className="text-sm text-gray-400 text-center max-w-xs">
                    You need a confirmed booking at this restaurant to order food. Book a table
                    first!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-gray-600 mb-4">
                    Select a booking to order for:
                  </p>
                  {confirmedBookings.map((booking) => (
                    <button
                      key={booking._id}
                      onClick={() => handleSelectBooking(booking)}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-[#20B08E]/40 hover:bg-[#20B08E]/5 transition-all text-left"
                    >
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg ${
                          booking.isActive
                            ? 'bg-[#20B08E]'
                            : 'bg-gradient-to-br from-blue-400 to-blue-600'
                        }`}
                      >
                        {booking.isActive ? <IoTime size={22} /> : <IoCalendar size={22} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-800 text-sm">
                            {formatBookingDate(booking.starts_at)}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              booking.isActive
                                ? 'bg-[#20B08E]/10 text-[#20B08E]'
                                : 'bg-blue-50 text-blue-600'
                            }`}
                          >
                            {booking.isActive ? '✅ Now' : '📅 Upcoming'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatBookingTime(booking.starts_at)} –{' '}
                          {formatBookingTime(booking.ends_at)}
                          {' · '}
                          {booking.no_of_guests} guest{booking.no_of_guests > 1 ? 's' : ''}
                        </p>
                      </div>
                      <IoChevronBack className="text-gray-300 rotate-180" size={18} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 'menu' && (
            <div>
              {/* Scheduled Order Banner */}
              {isScheduledOrder && selectedBookingObj && (
                <div className="mx-4 mt-3 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-2">
                  <IoCalendar className="text-blue-500 flex-shrink-0" size={18} />
                  <p className="text-xs text-blue-700">
                    <span className="font-semibold">Scheduled order</span> — Food will be ready for
                    your booking on {formatBookingDate(selectedBookingObj.starts_at)} at{' '}
                    {formatBookingTime(selectedBookingObj.starts_at)}
                  </p>
                </div>
              )}
              {/* Filters Bar */}
              <div className="sticky top-0 z-10 bg-white border-b px-6 py-3 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Icon name="Search" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30"
                      placeholder="Search menu..."
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {['all', 'veg', 'non-veg'].map((ft) => (
                      <button
                        key={ft}
                        onClick={() => setFoodTypeFilter(ft)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                          foodTypeFilter === ft
                            ? ft === 'all'
                              ? 'bg-gray-800 text-white border-gray-800'
                              : 'text-white border-transparent'
                            : 'bg-white text-gray-600 border-gray-200'
                        }`}
                        style={
                          foodTypeFilter === ft && ft !== 'all'
                            ? { backgroundColor: FOOD_TYPE_COLORS[ft] }
                            : {}
                        }
                      >
                        {ft === 'all' ? 'All' : ft === 'veg' ? '🟢 Veg' : '🔴 Non-Veg'}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Category Scroll */}
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {categoryNames.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition ${
                        activeCategory === cat
                          ? 'bg-[#20B08E] text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menu Items */}
              {menuLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loading />
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <MdRestaurantMenu className="text-5xl mb-3 opacity-30" />
                  <p className="font-medium">No items found</p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {filteredItems.map((item) => {
                    const qty = getItemCartQty(item._id);
                    return (
                      <div
                        key={item._id}
                        className="flex items-center gap-4 p-3 rounded-2xl border border-white/40 shadow-sm hover:shadow-md hover:border-[#20B08E]/30 transition bg-white/60 backdrop-blur-sm hover:bg-white/80"
                      >
                        {/* Image */}
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <MdRestaurantMenu className="text-2xl text-gray-300" />
                            </div>
                          )}
                          <span
                            className="absolute top-1 left-1 w-3 h-3 rounded-sm border border-white"
                            style={{
                              backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#22c55e',
                            }}
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-800 text-sm leading-tight">
                            {item.name}
                          </h4>
                          {item.description && (
                            <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                              {item.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-bold text-[#20B08E]">₹{item.price}</span>
                            {item.preparationTime && (
                              <span className="text-xs text-gray-400">
                                ⏱ {item.preparationTime}min
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Add/Qty Controls */}
                        <div className="flex-shrink-0">
                          {qty === 0 ? (
                            <button
                              onClick={() => handleAddToCart(item)}
                              className="px-4 py-1.5 text-sm font-medium text-[#20B08E] border border-[#20B08E] rounded-lg hover:bg-[#20B08E]/5 transition"
                            >
                              ADD
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 bg-[#20B08E] rounded-lg px-1 py-0.5">
                              <button
                                onClick={() => {
                                  // Find specific item index in cart to decrement
                                  const idx = cartItems.findIndex(
                                    (ci) =>
                                      ci.menuItemId === item._id &&
                                      JSON.stringify(ci.customizations) === '[]',
                                  );
                                  if (idx >= 0)
                                    dispatch(
                                      updateQuantity({
                                        index: idx,
                                        quantity: cartItems[idx].quantity - 1,
                                      }),
                                    );
                                }}
                                className="p-1 text-white hover:bg-white/20 rounded"
                              >
                                <IoRemove size={16} />
                              </button>
                              <span className="text-white font-bold text-sm min-w-[20px] text-center">
                                {qty}
                              </span>
                              <button
                                onClick={() => handleAddToCart(item)}
                                className="p-1 text-white hover:bg-white/20 rounded"
                              >
                                <IoAdd size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 'cart' && (
            <div className="p-6 space-y-6">
              {/* Cart Items */}
              {cartItems.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <IoCart className="mx-auto text-5xl mb-3 opacity-30" />
                  <p className="font-medium">Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {cartItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-4 p-4 rounded-2xl border border-white/40 bg-white/60 backdrop-blur-sm shadow-sm transition-all hover:bg-white/80"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 text-sm">{item.name}</h4>
                          <p className="text-xs text-gray-500">
                            ₹{item.unitPrice} × {item.quantity}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-1 py-0.5">
                          <button
                            onClick={() =>
                              dispatch(updateQuantity({ index: idx, quantity: item.quantity - 1 }))
                            }
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <IoRemove size={14} />
                          </button>
                          <span className="font-bold text-sm min-w-[20px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              dispatch(updateQuantity({ index: idx, quantity: item.quantity + 1 }))
                            }
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <IoAdd size={14} />
                          </button>
                        </div>
                        <span className="font-bold text-[#20B08E] w-16 text-right">
                          ₹{item.subtotal}
                        </span>
                        <button
                          onClick={() => dispatch(removeFromCart(idx))}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <IoClose size={18} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Order Type */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Order Type
                    </label>
                    <div className="flex gap-3">
                      {['dine-in', 'takeaway'].map((t) => (
                        <button
                          key={t}
                          onClick={() => dispatch(setOrderType(t))}
                          className={`flex-1 py-2 text-sm font-medium rounded-lg border transition ${
                            orderType === t
                              ? 'bg-[#20B08E] text-white border-[#20B08E]'
                              : 'bg-white text-gray-600 border-gray-200'
                          }`}
                        >
                          {t === 'dine-in' ? '🍽️ Dine-in' : '📦 Takeaway'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Special Instructions */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      Special Instructions
                    </label>
                    <textarea
                      value={specialInstructions}
                      onChange={(e) => dispatch(setSpecialInstructions(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30"
                      rows={2}
                      placeholder="Any special requests?"
                      maxLength={500}
                    />
                  </div>

                  {/* Credits */}
                  {availableCredits > 0 && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-amber-800">Use Credits</span>
                        <span className="text-xs text-amber-600">
                          Balance: {availableCredits} pts (₹{Number(availableCreditsInInr).toFixed(2)})
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={maxCreditsUsable}
                        value={creditsToUse}
                        onChange={(e) => setCreditsToUse(parseInt(e.target.value) || 0)}
                        className="w-full accent-amber-500"
                      />
                      <div className="flex justify-between text-xs text-amber-700 mt-1">
                        <span>0 pts</span>
                        <span className="font-bold">
                          Using {creditsToUse} pts (₹{creditsDiscountInr.toFixed(2)})
                        </span>
                        <span>{maxCreditsUsable} pts</span>
                      </div>
                    </div>
                  )}

                  {/* Total */}
                  <div className="space-y-2 pt-4 border-t">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{cartTotal}</span>
                    </div>
                    {creditsToUse > 0 && (
                      <div className="flex justify-between text-sm text-amber-600">
                        <span>Credits Applied</span>
                        <span>- ₹{creditsDiscountInr.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold text-gray-800">
                      <span>Total</span>
                      <span className="text-[#20B08E]">₹{finalAmount}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Bottom Bar */}
        {step === 'menu' && cartCount > 0 && (
          <div className="px-6 py-4 border-t bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
            <button
              onClick={() => setStep('cart')}
              className="w-full flex items-center justify-between px-6 py-3 bg-[#20B08E] text-white font-semibold rounded-xl hover:bg-[#1a9a7d] transition"
            >
              <span>
                {cartCount} item{cartCount > 1 ? 's' : ''} in cart
              </span>
              <span className="flex items-center gap-2">
                ₹{cartTotal} <IoCart size={20} />
              </span>
            </button>
          </div>
        )}
        {step === 'cart' && cartItems.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-white/80 backdrop-blur-md shadow-[0_-4px_12px_rgba(0,0,0,0.05)] flex justify-center items-center">
            <button
              onClick={handlePlaceOrder}
              disabled={isPlacing}
              className="w-72 py-3 bg-gradient-to-r from-[#20B08E] to-[#128a6d] text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-lg"
            >
              {isPlacing ? 'Processing...' : `Pay ₹${finalAmount} & Place Order`}
            </button>
          </div>
        )}

        {/* Customization Overlay */}
        {customizingItem && (
          <div className="absolute inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] overflow-hidden flex flex-col max-h-[85vh] shadow-2xl animate-slideUp">
              {/* Header */}
              <div className="p-6 border-b flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-gray-800 tracking-tight">Customize Item</h4>
                  <p className="text-xs text-gray-400 font-medium">{customizingItem.name}</p>
                </div>
                <button
                  onClick={() => setCustomizingItem(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition"
                >
                  <IoClose size={20} />
                </button>
              </div>

              {/* Options Scrollable */}
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {tempCustomizations.map((group) => (
                  <div key={group.name} className="space-y-4">
                    <div className="flex justify-between items-end">
                      <div>
                        <h5 className="font-bold text-gray-800 text-sm">{group.name}</h5>
                        {group.isRequired && (
                          <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">
                            Required • Min {group.minSelections}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-2 py-0.5 rounded">
                        Max {group.maxSelections}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {group.options.map((opt) => {
                        const isSelected = group.selected.some((s) => s.label === opt.label);
                        return (
                          <button
                            key={opt.label}
                            onClick={() => handleToggleOption(group.name, opt)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                              isSelected
                                ? 'border-[#20B08E] bg-[#20B08E]/5 ring-1 ring-[#20B08E]'
                                : 'border-gray-100 hover:border-gray-200 bg-gray-50/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                  isSelected
                                    ? 'border-[#20B08E] bg-[#20B08E]'
                                    : 'border-gray-300 bg-white'
                                }`}
                              >
                                {isSelected && <IoAdd className="text-white" size={12} />}
                              </div>
                              <span
                                className={`text-sm font-semibold ${
                                  isSelected ? 'text-gray-800' : 'text-gray-600'
                                }`}
                              >
                                {opt.label}
                              </span>
                            </div>
                            {opt.extraPrice > 0 && (
                              <span className="text-xs font-bold text-[#20B08E]">
                                + ₹{opt.extraPrice}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="p-6 bg-gray-50 border-t">
                <button
                  onClick={handleConfirmCustomization}
                  className="w-full py-4 bg-[#20B08E] text-white font-bold rounded-2xl shadow-lg shadow-[#20B08E]/20 hover:shadow-xl transition-all"
                >
                  Confirm & Add to Cart
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodOrderModal;
