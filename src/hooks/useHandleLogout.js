import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useLogoutMutation } from '@/services/authApi';
import { resetState as resetEntityData } from '@/services/EntityManager/Entity/entitySlice';
import { resetState as resetCurrentUserData } from '@/services/Current User/currentUserSlice';
import {
  resetState as resetAuthSlice,
  clearAuthDataFromStorage,
} from '@/services/EntityManager/auth/authSlice';
import {
  clearAllAmenities,
  clearAllSpaceTypes,
  clearUserData,
} from '@/services/EntityManager/Entity/entitySlice';
import { userApi as currentUserApi } from '@/services/userApi';
import { entityManagerApi as bookingApi } from '@/services/entityManagerApi';
import { entityManagerApi as tableApi } from '@/services/entityManagerApi';
import { entityManagerApi as amenityApi } from '@/services/entityManagerApi';
import { entityManagerApi as spaceTypeApi } from '@/services/entityManagerApi';
import { entityManagerApi as feedbackApi } from '@/services/entityManagerApi';
import { entityManagerApi as entityApi } from '@/services/entityManagerApi';
import { entityManagerApi as tableManagementApi } from '@/services/entityManagerApi';
import { adminApi as entityAuditApi } from '@/services/adminApi';
import { adminApi as adminEntityApi } from '@/services/adminApi';
import { adminApi as userManagementApi } from '@/services/adminApi';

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
      localStorage.removeItem('User_Data');
      localStorage.removeItem('auth');
      localStorage.removeItem('role');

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
      navigate('/');
    } catch (error) {
      console.error('Error during logout:', error);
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
