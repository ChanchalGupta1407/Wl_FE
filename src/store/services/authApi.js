import { api } from '@/store/services/api';
import { baseUrl } from '@/utils/Constant';
import {
  resetState as resetEntityData,
  clearAllAmenities,
  clearAllSpaceTypes,
  clearUserData,
} from '@/store/slices/entityDataSlice';
import { resetState as resetCurrentUserData } from '@/store/slices/currentUserSlice';
import { resetState as resetAuthSlice } from '@/store/slices/authSlice';
import { userApi as currentUserApi } from '@/store/services/userApi';
import { entityManagerApi as bookingApi } from '@/store/services/entityManagerApi';
import { entityManagerApi as tableApi } from '@/store/services/entityManagerApi';
import { entityManagerApi as amenityApi } from '@/store/services/entityManagerApi';
import { entityManagerApi as spaceTypeApi } from '@/store/services/entityManagerApi';
import { entityManagerApi as feedbackApi } from '@/store/services/entityManagerApi';
import { entityManagerApi as entityApi } from '@/store/services/entityManagerApi';
import { entityManagerApi as tableManagementApi } from '@/store/services/entityManagerApi';
import { adminApi as entityAuditApi } from '@/store/services/adminApi';
import { adminApi as adminEntityApi } from '@/store/services/adminApi';
import { adminApi as userManagementApi } from '@/store/services/adminApi';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    verifyAndSignIn: builder.mutation({
      query: (body) => ({
        url: `${baseUrl}/verify_user_and_login`,
        method: 'POST',
        body,
      }),
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: 'login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation({
      query: (registrationData) => ({
        url: 'register',
        method: 'POST',
        body: registrationData,
      }),
    }),
    logout: builder.mutation({
      query: () => ({
        url: 'logout',
        method: 'POST',
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          // Clear user data from Redux
          dispatch(clearUserData());
          dispatch(clearAllAmenities());
          dispatch(clearAllSpaceTypes());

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

          // Redirect to home page (this part might need to be handled in the component that calls logout)
          // navigate('/'); // Cannot use navigate here directly, needs to be in a component
        } catch (error) {
          console.error('Error during logout cleanup:', error);
        }
      },
    }),
    verifyEmail: builder.mutation({
      query: (token) => ({
        url: `verify-email/${token}`,
        method: 'GET',
      }),
    }),
  }),
});

export const {
  useVerifyAndSignInMutation,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useVerifyEmailMutation,
} = authApi;
