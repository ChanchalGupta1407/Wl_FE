import { otpSignInApi } from "./services/Auth/otp-signIn";
import { configureStore } from "@reduxjs/toolkit";
import entitysReducer from './features/Admin Portal/Audit/EntityAdminSlice';
 
import { bookingApi } from "./services/Entity Manager/Bookings/apiBooking";
import { tableApi } from "./services/Entity Manager/Tables/apiTables";
import { feedbackApi } from "./services/Entity Manager/Feedbacks/apiFeedback";
import entityReducer from "./../src/services/Entity Manager/Entity/entitySlice"
import { entityApi } from "./services/Entity Manager/Entity/apiEntity";
import authReducer from "../src/services/Entity Manager/auth/authSlice";
import { amenityApi } from "./services/Entity Manager/amenity/apiAmenity";
import { spaceTypeApi } from "./services/Entity Manager/spaceTypes/apiSpaceTypes";
import { tableManagementApi } from "./services/Entity Manager/Tables/apiTableManagement";
import { currentUserApi } from "./services/Current User/apiCurrentUser";
import currentUserReducer from "./services/Current User/currentUserSlice"
import { entityAuditApi } from "./services/AdminPortal/Audit/apiEntityAudit";
import { adminEntityApi } from "./services/AdminPortal/Entity/apiAdminEntity";
import { userManagementApi } from "./services/AdminPortal/UserManagement/apiUserManagement";
import { adminDashBoardApi } from "./services/AdminPortal/Dashboard/apiDashBoard";
import { referralDashBoardApi } from "./services/ReferralPartner/Dashboard/apiReferraldashboard";
import { entityDashBoardApi } from "./services/Entity Manager/Dashboard/apiRMDashboard";
import { referralTableApi } from "./services/ReferralPartner/Referral Table/apiReferralTable";
import { masterDataApi } from "./services/AdminPortal/MasterData/apiMasterData";
import { userApi } from "./services/Password/apiPassword";
import { subscriptionApi } from "./services/ReferralPartner/Subscriptions/apiSubscription";
import { forgetPasswordApi } from "./services/Password/apiForgetPassowrd";
import { auditApi } from "./services/Audit/apiAudit";

import { authApiSlice } from './services/Entity Manager/auth/authApiSlice';

const store = configureStore({
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(otpSignInApi.middleware)
            .concat(bookingApi.middleware)
            .concat(feedbackApi.middleware)
            .concat(entityApi.middleware)
            .concat(tableApi.middleware)
            .concat(amenityApi.middleware)
            .concat(spaceTypeApi.middleware)
            .concat(tableManagementApi.middleware)
            .concat(currentUserApi.middleware)
            .concat(entityAuditApi.middleware)
            .concat(adminEntityApi.middleware)
            .concat(userManagementApi.middleware)
            .concat(adminDashBoardApi.middleware)
            .concat(referralDashBoardApi.middleware)
            .concat(entityDashBoardApi.middleware)
            .concat(referralTableApi.middleware)
            .concat(masterDataApi.middleware)
            .concat(userApi.middleware)
            .concat(subscriptionApi.middleware)
            .concat(forgetPasswordApi.middleware)
            .concat(auditApi.middleware)
            .concat(authApiSlice.middleware),

    reducer: {
        entities: entitysReducer,
        auth: authReducer,
        [bookingApi.reducerPath]: bookingApi.reducer,
        [tableApi.reducerPath]: tableApi.reducer,
        [amenityApi.reducerPath]: amenityApi.reducer,
        [spaceTypeApi.reducerPath] :spaceTypeApi.reducer,
        [feedbackApi.reducerPath]: feedbackApi.reducer,
        [entityApi.reducerPath]: entityApi.reducer,
        [tableManagementApi.reducerPath]: tableManagementApi.reducer,
        [currentUserApi.reducerPath]:currentUserApi.reducer,
        entityData: entityReducer,
        currentUserData: currentUserReducer,
        [entityAuditApi.reducerPath]:entityAuditApi.reducer,
        [adminEntityApi.reducerPath]:adminEntityApi.reducer,
        [userManagementApi.reducerPath]:userManagementApi.reducer,
        [adminDashBoardApi.reducerPath]:adminDashBoardApi.reducer,
        [referralDashBoardApi.reducerPath]:referralDashBoardApi.reducer,
        [entityDashBoardApi.reducerPath]:entityDashBoardApi.reducer,
        [referralTableApi.reducerPath]:referralTableApi.reducer,
        [masterDataApi.reducerPath]:masterDataApi.reducer,
        [userApi.reducerPath]:userApi.reducer,
        [subscriptionApi.reducerPath]:subscriptionApi.reducer,
        [forgetPasswordApi.reducerPath]:forgetPasswordApi.reducer,
        [auditApi.reducerPath]:auditApi.reducer,
        [authApiSlice.reducerPath]: authApiSlice.reducer,
        [otpSignInApi.reducerPath]: otpSignInApi.reducer,
    },
});

export default store;
