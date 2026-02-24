import React, { useState, useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { IoClose, IoAdd, IoRemove, IoCart, IoSearch, IoChevronBack } from 'react-icons/io5';
import { MdRestaurantMenu } from 'react-icons/md';
import { toast } from 'react-toastify';
import {
  closeFoodModal, addToCart, removeFromCart, updateQuantity,
  clearCart, setOrderType, setSpecialInstructions, setSelectedBooking,
  selectCartTotal, selectCartItemCount, resetFoodOrder,
} from '@/store/slices/foodOrderSlice';
import { useGetEntityMenuQuery, usePlaceOrderMutation } from '@/store/services/foodOrderApi';
import { useGetUserBookingsQuery, useGetUserCreditBalanceQuery } from '@/store/services/bookingApi';
import Loading from './Loading';

const FOOD_TYPE_COLORS = {
  veg: '#22c55e', 'non-veg': '#ef4444', egg: '#f59e0b', vegan: '#10b981',
};

const FoodOrderModal = () => {
  const dispatch = useDispatch();
  const {
    isModalOpen, selectedBookingId, selectedEntityId,
    selectedEntityName, cartItems, orderType, specialInstructions,
  } = useSelector((s) => s.foodOrder);
  const userId = useSelector((s) => s?.auth?.user?.id);
  const cartTotal = useSelector(selectCartTotal);
  const cartCount = useSelector(selectCartItemCount);

  const [step, setStep] = useState('menu'); // 'booking-select' | 'menu' | 'cart'
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [foodTypeFilter, setFoodTypeFilter] = useState('all');
  const [creditsToUse, setCreditsToUse] = useState(0);

  const { data: menuData, isLoading: menuLoading } = useGetEntityMenuQuery(
    { entityId: selectedEntityId, ...(foodTypeFilter !== 'all' && { foodType: foodTypeFilter }) },
    { skip: !selectedEntityId || !isModalOpen },
  );

  const { data: userBookings = [] } = useGetUserBookingsQuery(
    { userId, status: 'CONFIRMED' },
    { skip: !userId || !isModalOpen },
  );

  const { data: creditBalance } = useGetUserCreditBalanceQuery(userId, {
    skip: !userId || !isModalOpen,
  });

  const [placeOrder, { isLoading: isPlacing }] = usePlaceOrderMutation();

  const categories = useMemo(() => {
    if (!menuData?.categories) return [];
    return menuData.categories;
  }, [menuData]);

  const allItems = useMemo(() => {
    return categories.flatMap((cat) => cat.items || []);
  }, [categories]);

  const filteredItems = useMemo(() => {
    let items = activeCategory === 'All'
      ? allItems
      : categories.find((c) => c.category === activeCategory)?.items || [];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter((i) =>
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

  const activeBookings = useMemo(() => {
    return userBookings.filter((b) =>
      b.entity_id?._id === selectedEntityId || b.entity_id === selectedEntityId,
    );
  }, [userBookings, selectedEntityId]);

  const handleAddToCart = useCallback((menuItem) => {
    dispatch(addToCart({ menuItem, quantity: 1, customizations: [] }));
    toast.success(`${menuItem.name} added to cart`, { autoClose: 1000 });
  }, [dispatch]);

  const getItemCartQty = useCallback((itemId) => {
    return cartItems.filter((ci) => ci.menuItemId === itemId).reduce((sum, ci) => sum + ci.quantity, 0);
  }, [cartItems]);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    try {
      const orderItems = cartItems.map((ci) => ({
        menuItemId: ci.menuItemId,
        quantity: ci.quantity,
        customizations: ci.customizations,
      }));

      let paymentMethod = 'razorpay';
      if (creditsToUse >= cartTotal) paymentMethod = 'credits';
      else if (creditsToUse > 0) paymentMethod = 'partial';

      await placeOrder({
        entityId: selectedEntityId,
        bookingId: selectedBookingId,
        items: orderItems,
        orderType,
        specialInstructions,
        paymentMethod,
        creditsToUse,
      }).unwrap();

      toast.success('Order placed successfully! 🎉');
      dispatch(resetFoodOrder());
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to place order');
    }
  };

  const handleClose = () => {
    dispatch(closeFoodModal());
    setStep('menu');
    setSearchQuery('');
    setActiveCategory('All');
    setFoodTypeFilter('all');
    setCreditsToUse(0);
  };

  if (!isModalOpen) return null;

  const availableCredits = creditBalance?.balance || creditBalance?.data?.balance || 0;
  const finalAmount = Math.max(0, cartTotal - creditsToUse);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-[#20B08E]/10 to-white">
          <div className="flex items-center gap-3">
            {step !== 'menu' && (
              <button onClick={() => setStep(step === 'cart' ? 'menu' : 'menu')}
                className="p-1 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100">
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
              <button onClick={() => setStep('cart')}
                className="relative flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#20B08E] rounded-lg hover:bg-[#1a9a7d] transition">
                <IoCart size={18} />
                Cart
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              </button>
            )}
            <button onClick={handleClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
              <IoClose size={22} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {step === 'menu' && (
            <div>
              {/* Filters Bar */}
              <div className="sticky top-0 z-10 bg-white border-b px-6 py-3 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30"
                      placeholder="Search menu..." />
                  </div>
                  <div className="flex gap-1.5">
                    {['all', 'veg', 'non-veg'].map((ft) => (
                      <button key={ft} onClick={() => setFoodTypeFilter(ft)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                          foodTypeFilter === ft
                            ? ft === 'all' ? 'bg-gray-800 text-white border-gray-800' : 'text-white border-transparent'
                            : 'bg-white text-gray-600 border-gray-200'
                        }`}
                        style={foodTypeFilter === ft && ft !== 'all' ? { backgroundColor: FOOD_TYPE_COLORS[ft] } : {}}>
                        {ft === 'all' ? 'All' : ft === 'veg' ? '🟢 Veg' : '🔴 Non-Veg'}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Category Scroll */}
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {categoryNames.map((cat) => (
                    <button key={cat} onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition ${
                        activeCategory === cat
                          ? 'bg-[#20B08E] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menu Items */}
              {menuLoading ? (
                <div className="flex items-center justify-center py-20"><Loading /></div>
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
                      <div key={item._id}
                        className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 hover:border-[#20B08E]/30 transition bg-white">
                        {/* Image */}
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <MdRestaurantMenu className="text-2xl text-gray-300" />
                            </div>
                          )}
                          <span className="absolute top-1 left-1 w-3 h-3 rounded-sm border border-white"
                            style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#22c55e' }} />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-800 text-sm leading-tight">{item.name}</h4>
                          {item.description && (
                            <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{item.description}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-bold text-[#20B08E]">₹{item.price}</span>
                            {item.preparationTime && (
                              <span className="text-xs text-gray-400">⏱ {item.preparationTime}min</span>
                            )}
                          </div>
                        </div>

                        {/* Add/Qty Controls */}
                        <div className="flex-shrink-0">
                          {qty === 0 ? (
                            <button onClick={() => handleAddToCart(item)}
                              className="px-4 py-1.5 text-sm font-medium text-[#20B08E] border border-[#20B08E] rounded-lg hover:bg-[#20B08E]/5 transition">
                              ADD
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 bg-[#20B08E] rounded-lg px-1 py-0.5">
                              <button onClick={() => {
                                const idx = cartItems.findIndex((ci) => ci.menuItemId === item._id);
                                if (idx >= 0) dispatch(updateQuantity({ index: idx, quantity: cartItems[idx].quantity - 1 }));
                              }} className="p-1 text-white hover:bg-white/20 rounded">
                                <IoRemove size={16} />
                              </button>
                              <span className="text-white font-bold text-sm min-w-[20px] text-center">{qty}</span>
                              <button onClick={() => handleAddToCart(item)}
                                className="p-1 text-white hover:bg-white/20 rounded">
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
                      <div key={idx} className="flex items-center gap-4 p-3 rounded-xl border border-gray-100">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 text-sm">{item.name}</h4>
                          <p className="text-xs text-gray-500">₹{item.unitPrice} × {item.quantity}</p>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-1 py-0.5">
                          <button onClick={() => dispatch(updateQuantity({ index: idx, quantity: item.quantity - 1 }))}
                            className="p-1 hover:bg-gray-200 rounded"><IoRemove size={14} /></button>
                          <span className="font-bold text-sm min-w-[20px] text-center">{item.quantity}</span>
                          <button onClick={() => dispatch(updateQuantity({ index: idx, quantity: item.quantity + 1 }))}
                            className="p-1 hover:bg-gray-200 rounded"><IoAdd size={14} /></button>
                        </div>
                        <span className="font-bold text-[#20B08E] w-16 text-right">₹{item.subtotal}</span>
                        <button onClick={() => dispatch(removeFromCart(idx))}
                          className="text-gray-400 hover:text-red-500"><IoClose size={18} /></button>
                      </div>
                    ))}
                  </div>

                  {/* Order Type */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Order Type</label>
                    <div className="flex gap-3">
                      {['dine-in', 'takeaway'].map((t) => (
                        <button key={t} onClick={() => dispatch(setOrderType(t))}
                          className={`flex-1 py-2 text-sm font-medium rounded-lg border transition ${
                            orderType === t ? 'bg-[#20B08E] text-white border-[#20B08E]' : 'bg-white text-gray-600 border-gray-200'
                          }`}>
                          {t === 'dine-in' ? '🍽️ Dine-in' : '📦 Takeaway'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Special Instructions */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Special Instructions</label>
                    <textarea value={specialInstructions}
                      onChange={(e) => dispatch(setSpecialInstructions(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#20B08E]/30"
                      rows={2} placeholder="Any special requests?" maxLength={500} />
                  </div>

                  {/* Credits */}
                  {availableCredits > 0 && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-amber-800">Use Credits</span>
                        <span className="text-xs text-amber-600">Balance: ₹{availableCredits}</span>
                      </div>
                      <input type="range" min="0" max={Math.min(availableCredits, cartTotal)}
                        value={creditsToUse}
                        onChange={(e) => setCreditsToUse(parseInt(e.target.value))}
                        className="w-full accent-amber-500" />
                      <div className="flex justify-between text-xs text-amber-700 mt-1">
                        <span>₹0</span>
                        <span className="font-bold">Using ₹{creditsToUse}</span>
                        <span>₹{Math.min(availableCredits, cartTotal)}</span>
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
                        <span>- ₹{creditsToUse}</span>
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
            <button onClick={() => setStep('cart')}
              className="w-full flex items-center justify-between px-6 py-3 bg-[#20B08E] text-white font-semibold rounded-xl hover:bg-[#1a9a7d] transition">
              <span>{cartCount} item{cartCount > 1 ? 's' : ''} in cart</span>
              <span className="flex items-center gap-2">
                ₹{cartTotal} <IoCart size={20} />
              </span>
            </button>
          </div>
        )}
        {step === 'cart' && cartItems.length > 0 && (
          <div className="px-6 py-4 border-t bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
            <button onClick={handlePlaceOrder} disabled={isPlacing}
              className="w-full py-3 bg-[#20B08E] text-white font-semibold rounded-xl hover:bg-[#1a9a7d] transition disabled:opacity-50">
              {isPlacing ? 'Placing Order...' : `Place Order — ₹${finalAmount}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodOrderModal;
