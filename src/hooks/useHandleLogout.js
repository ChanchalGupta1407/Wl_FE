import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useLogoutMutation } from "../services/EntityManager/auth/authApiSlice";
import { resetState as resetEntityData } from "../services/EntityManager/Entity/entitySlice";
import { resetState as resetCurrentUserData } from "../services/Current User/currentUserSlice";
import { resetState as resetAuthSlice, clearAuthDataFromStorage } from "../services/EntityManager/auth/authSlice";
import {
  clearAllAmenities,
  clearAllSpaceTypes,
  clearUserData,
} from "../services/EntityManager/Entity/entitySlice";
import { currentUserApi } from '../services/Current User/apiCurrentUser';
import { bookingApi } from '../services/EntityManager/Bookings/apiBooking';
import { tableApi } from '../services/EntityManager/Tables/apiTables';
import { amenityApi } from '../services/EntityManager/amenity/apiAmenity';
import { spaceTypeApi } from '../services/EntityManager/spaceTypes/apiSpaceTypes';
import { feedbackApi } from '../services/EntityManager/Feedbacks/apiFeedback';
import { entityApi } from '../services/EntityManager/Entity/apiEntity';
import { tableManagementApi } from '../services/EntityManager/Tables/apiTableManagement';
import { entityAuditApi } from '../services/AdminPortal/Audit/apiEntityAudit';
import { adminEntityApi } from '../services/AdminPortal/Entity/apiAdminEntity';
import { userManagementApi } from '../services/AdminPortal/UserManagement/apiUserManagement';

const useHandleLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      // Dispatch logout action
      await logout();

      // Clear user data from Redux
      clearUserDataFromRedux();

      // Remove user data from local storage
      localStorage.removeItem("User_Data");
      localStorage.removeItem("auth");
      localStorage.removeItem("role");

      // Reset API states
      dispatch(currentUserApi.util.resetApiState());
      dispatch(bookingApi.util.resetApiState());
      dispatch(tableApi.util.resetApiState());
      dispatch(amenityApi.util.resetApiState());
      dispatch(spaceTypeApi.util.resetApiState());
      dispatch(feedbackApi.util.resetApiState());
      dispatch(entityApi.util.resetApiState());
      dispatch(tableManagementApi.util.resetApiState());
      dispatch(entityAuditApi.util.resetApiState());
      dispatch(adminEntityApi.util.resetApiState());
      dispatch(userManagementApi.util.resetApiState());

      // Reset slices
      dispatch(resetEntityData());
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
  };

  return handleLogout;
};

export default useHandleLogout;