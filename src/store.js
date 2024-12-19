import { configureStore } from "@reduxjs/toolkit";
import restaurantsReducer from './features/Admin Portal/Audit/RestaurantAdminSlice';
 
import { reservationApi } from "./services/Restaurant Manager/Reservations/apiReservation";
import { tableApi } from "./services/Restaurant Manager/Tables/apiTables";
import { feedbackApi } from "./services/Restaurant Manager/Feedbacks/apiFeedback";
import restaurantReducer from "./../src/services/Restaurant Manager/Restaurants/restaurantSlice"
import { restaurantApi } from "./services/Restaurant Manager/Restaurants/apiRestaurant";
import authReducer from "../src/services/Restaurant Manager/auth/authSlice";
import { amenityApi } from "./services/Restaurant Manager/amenity/apiAmenity";
import { spaceTypeApi } from "./services/Restaurant Manager/spaceTypes/apiSpaceTypes";
import { tableManagementApi } from "./services/Restaurant Manager/Tables/apiTableManagement";
import { currentUserApi } from "./services/Current User/apiCurrentUser";
import currentUserReducer from "./services/Current User/currentUserSlice"
import { restaurantAuditApi } from "./services/AdminPortal/Audit/apiRestaurantAudit";
import { adminRestaurantApi } from "./services/AdminPortal/Restaurant/apiAdminRestaurant";
import { userManagementApi } from "./services/AdminPortal/UserManagement/apiUserManagement";
import { adminDashBoardApi } from "./services/AdminPortal/Dashboard/apiDashBoard";
import { referralDashBoardApi } from "./services/ReferralPartner/Dashboard/apiReferraldashboard";
import { restaurantDashBoardApi } from "./services/Restaurant Manager/Dashboard/apiRMDashboard";
import { referralTableApi } from "./services/ReferralPartner/Referral Table/apiReferralTable";
import { masterDataApi } from "./services/AdminPortal/MasterData/apiMasterData";
import { userApi } from "./services/Password/apiPassword";
import { subscriptionApi } from "./services/ReferralPartner/Subscriptions/apiSubscription";
import { forgetPasswordApi } from "./services/Password/apiForgetPassowrd";
import { verifyTokenApi } from "./services/Password/apiVerifyToken";


const store = configureStore({
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(reservationApi.middleware)
            .concat(feedbackApi.middleware)
            .concat(restaurantApi.middleware)
            .concat(tableApi.middleware)
            .concat(amenityApi.middleware)
            .concat(spaceTypeApi.middleware)
            .concat(tableManagementApi.middleware)
            .concat(currentUserApi.middleware)
            .concat(restaurantAuditApi.middleware)
            .concat(adminRestaurantApi.middleware)
            .concat(userManagementApi.middleware)
            .concat(adminDashBoardApi.middleware)
            .concat(referralDashBoardApi.middleware)
            .concat(restaurantDashBoardApi.middleware)
            .concat(referralTableApi.middleware)
            .concat(masterDataApi.middleware)
            .concat(userApi.middleware)
            .concat(subscriptionApi.middleware)
            .concat(forgetPasswordApi.middleware)
            .concat(verifyTokenApi.middleware),







    reducer: {
        restaurants: restaurantsReducer,
        auth: authReducer,
        [reservationApi.reducerPath]: reservationApi.reducer,
        [tableApi.reducerPath]: tableApi.reducer,
        [amenityApi.reducerPath]: amenityApi.reducer,
        [spaceTypeApi.reducerPath] :spaceTypeApi.reducer,
        [feedbackApi.reducerPath]: feedbackApi.reducer,
        [restaurantApi.reducerPath]: restaurantApi.reducer,
        [tableManagementApi.reducerPath]: tableManagementApi.reducer,
        [currentUserApi.reducerPath]:currentUserApi.reducer,
        restaurantData: restaurantReducer,
        currentUserData: currentUserReducer,
        [restaurantAuditApi.reducerPath]:restaurantAuditApi.reducer,
        [adminRestaurantApi.reducerPath]:adminRestaurantApi.reducer,
        [userManagementApi.reducerPath]:userManagementApi.reducer,
        [adminDashBoardApi.reducerPath]:adminDashBoardApi.reducer,
        [referralDashBoardApi.reducerPath]:referralDashBoardApi.reducer,
        [restaurantDashBoardApi.reducerPath]:restaurantDashBoardApi.reducer,
        [referralTableApi.reducerPath]:referralTableApi.reducer,
        [masterDataApi.reducerPath]:masterDataApi.reducer,
        [userApi.reducerPath]:userApi.reducer,
        [subscriptionApi.reducerPath]:subscriptionApi.reducer,
        [forgetPasswordApi.reducerPath]:forgetPasswordApi.reducer,
        [verifyTokenApi.reducerPath]:verifyTokenApi.reducer,





    },
});

export default store;
