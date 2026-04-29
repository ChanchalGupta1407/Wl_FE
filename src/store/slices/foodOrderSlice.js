import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isModalOpen: false,
  selectedBookingId: null,
  selectedEntityId: null,
  selectedEntityName: '',
  cartItems: [],
  orderType: 'dine-in',
  specialInstructions: '',
};

const foodOrderSlice = createSlice({
  name: 'foodOrder',
  initialState,
  reducers: {
    openFoodModal: (state, action) => {
      state.isModalOpen = true;
      state.selectedBookingId = action.payload.bookingId || null;
      state.selectedEntityId = action.payload.entityId || state.selectedEntityId;
      state.selectedEntityName = action.payload.entityName || state.selectedEntityName;
    },
    closeFoodModal: (state) => {
      state.isModalOpen = false;
    },
    setSelectedBooking: (state, action) => {
      state.selectedBookingId = action.payload.bookingId;
      state.selectedEntityId = action.payload.entityId;
      state.selectedEntityName = action.payload.entityName || '';
    },
    addToCart: (state, action) => {
      const { menuItem, quantity = 1, customizations = [] } = action.payload;
      const existingIndex = state.cartItems.findIndex(
        (item) =>
          item.menuItemId === menuItem._id &&
          JSON.stringify(item.customizations) === JSON.stringify(customizations),
      );

      if (existingIndex >= 0) {
        state.cartItems[existingIndex].quantity += quantity;
        state.cartItems[existingIndex].subtotal =
          state.cartItems[existingIndex].unitPrice * state.cartItems[existingIndex].quantity;
      } else {
        // Calculate unit price including customization extras
        let unitPrice = menuItem.price;
        customizations.forEach((cust) => {
          cust.selected?.forEach((sel) => {
            unitPrice += sel.extraPrice || 0;
          });
        });

        state.cartItems.push({
          menuItemId: menuItem._id,
          name: menuItem.name,
          image: menuItem.image,
          price: menuItem.price,
          unitPrice,
          quantity,
          customizations,
          subtotal: unitPrice * quantity,
        });
      }
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((_, index) => index !== action.payload);
    },
    updateQuantity: (state, action) => {
      const { index, quantity } = action.payload;
      if (quantity <= 0) {
        state.cartItems = state.cartItems.filter((_, i) => i !== index);
      } else {
        state.cartItems[index].quantity = quantity;
        state.cartItems[index].subtotal = state.cartItems[index].unitPrice * quantity;
      }
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.specialInstructions = '';
    },
    setOrderType: (state, action) => {
      state.orderType = action.payload;
    },
    setSpecialInstructions: (state, action) => {
      state.specialInstructions = action.payload;
    },
    resetFoodOrder: (state) => {
      return {
        ...initialState,
        cartItems: [],
        selectedEntityId: null,
        selectedEntityName: '',
      };
    },
  },
});

export const {
  openFoodModal,
  closeFoodModal,
  setSelectedBooking,
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  setOrderType,
  setSpecialInstructions,
  resetFoodOrder,
} = foodOrderSlice.actions;

// Selectors
export const selectCartTotal = (state) =>
  state.foodOrder.cartItems.reduce((sum, item) => sum + item.subtotal, 0);

export const selectCartItemCount = (state) =>
  state.foodOrder.cartItems.reduce((sum, item) => sum + item.quantity, 0);

export default foodOrderSlice.reducer;
