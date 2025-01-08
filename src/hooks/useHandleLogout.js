import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearAuthDataFromStorage, logoutAsync } from "../services/Restaurant Manager/auth/authSlice";
import { resetState as resetRestaurantData } from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { resetState as resetCurrentUserData } from "../services/Current User/currentUserSlice";
import { resetState as resetAuthSlice } from "../services/Restaurant Manager/auth/authSlice";
import {
  clearAllAmenities,
  clearAllSpaceTypes,
  clearUserData,
} from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { currentUserApi } from '../services/Current User/apiCurrentUser';
import { reservationApi } from '../services/Restaurant Manager/Reservations/apiReservation';
import { tableApi } from '../services/Restaurant Manager/Tables/apiTables';
import { amenityApi } from '../services/Restaurant Manager/amenity/apiAmenity';
import { spaceTypeApi } from '../services/Restaurant Manager/spaceTypes/apiSpaceTypes';
import { feedbackApi } from '../services/Restaurant Manager/Feedbacks/apiFeedback';
import { restaurantApi } from '../services/Restaurant Manager/Restaurants/apiRestaurant';
import { tableManagementApi } from '../services/Restaurant Manager/Tables/apiTableManagement';
import { restaurantAuditApi } from '../services/AdminPortal/Audit/apiRestaurantAudit';
import { adminRestaurantApi } from '../services/AdminPortal/Restaurant/apiAdminRestaurant';
import { userManagementApi } from '../services/AdminPortal/UserManagement/apiUserManagement';

const useHandleLogout = () => {
  const dispatch = useDispatch();
   const navigate = useNavigate();

   const handleLogout = async () => {
    try {
      // Clear user data from Redux
      clearUserDataFromRedux();

      // Remove user data from local storage
      localStorage.removeItem("User_Data");
      localStorage.removeItem("auth");
      localStorage.removeItem("role");

      // Dispatch logout action
      await dispatch(logoutAsync()).unwrap();

      // Reset API states
      dispatch(currentUserApi.util.resetApiState());
      dispatch(reservationApi.util.resetApiState());
      dispatch(tableApi.util.resetApiState());
      dispatch(amenityApi.util.resetApiState());
      dispatch(spaceTypeApi.util.resetApiState());
      dispatch(feedbackApi.util.resetApiState());
      dispatch(restaurantApi.util.resetApiState());
      dispatch(tableManagementApi.util.resetApiState());
      dispatch(restaurantAuditApi.util.resetApiState());
      dispatch(adminRestaurantApi.util.resetApiState());
      dispatch(userManagementApi.util.resetApiState());

      // Reset slices
      dispatch(resetRestaurantData());
      dispatch(resetCurrentUserData());
      dispatch(resetAuthSlice());

      // Redirect to home page
      navigate("/");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

        const clearUserDataFromRedux = () => {
            dispatch(clearUserData());
            dispatch(clearAllAmenities());
            dispatch(clearAllSpaceTypes());
            dispatch(clearAuthDataFromStorage());
      navigate("/");

          };

          return handleLogout;
}

export default useHandleLogout;