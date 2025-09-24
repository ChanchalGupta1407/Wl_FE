import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import OtpLogin from './pages/OtpLogin.jsx';
import SignIn from './pages/SignIn';
import AboutUs from './pages/AboutUs';
import CreateMenuItem from './features/EntityManager/Menu/CreateMenuItem';
import MenuItemsDetails from './features/EntityManager/Menu/MenuItemsDetails';
import MenuManagement from './features/EntityManager/Menu/MenuManagement';
import AmenitiesManagement from './features/EntityManager/Amenities/AmenitiesManagement';
import SpacesManagement from './features/EntityManager/Spacetype/SpacesManagement';
import Dashboard_UI from './pages/Dashboard_UI';
import Profile from './features/EntityManager/Profile/Profile';
import Tables from './pages/Tables';
import FeedbackSuggestion from './pages/FeedbackSuggestion';
import Audit from './pages/Audit';
import AdminPortalDashboard from './features/AdminPortal/Dashboard/AdminPortalDashBoard';
import AdminPortalLayout from './pages/AdminPortalAppLayout';
import EntityAudits from './features/AdminPortal/Audit/EntitiesAudits.jsx';
import UserManagement from './features/AdminPortal/Users/UserManagement';
import AdminPortalEntity from './features/AdminPortal/Entity/AdminPortalEntity.jsx';
import ErrorPage from './pages/Error';
import ComingSoon from './pages/ComingSoon';
import './styles/_main.scss';
import './styles/_theme.scss';
import RPLayout from './pages/ReferralPartnerLayout';
import RefDashboard from './pages/referral_partner/RPDashboard';
// import CurrentUserProfile from "./pages/CurrentUserProfile";
import Referrals from './pages/referral_partner/Referrals';
import EntityManagerLayout from './pages/EntityManagerLayout.jsx';
import RefWallet from './pages/referral_partner/RPWallet';
import EntityRegistration from './pages/referral_partner/EntityRegisteration.jsx';
import RefSubscription from './pages/referral_partner/RefSubscription';
import AdminMasterData from './features/AdminPortal/MasterData/AdminMasterData';
import ChangeProfilePassword from './pages/ChangeProfilePassword';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import RefHome from './pages/referral_partner/RPHome';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import AdminVisitors from './features/AdminPortal/Visitors/AdminVisitorsStats.jsx';
import AdminReservations from './features/AdminPortal/Reservations/AdminReservations.jsx';
import PaymentSuccess from './pages/PaymentSuccess.jsx';
import ContactUs from './pages/ContactUs.jsx';
import Bookings from './pages/Bookings.jsx';
import EmailVerificationPage from './pages/EmailVerificationPage.jsx';
import SubscriptionDashboard from './pages/SubscriptionDashboard.jsx';
import SubscriptionLanding from './pages/SubscriptionLanding.jsx';
import AdminReferralManageData from './features/AdminPortal/ReferralManage/AdminReferralManageData.jsx';
import ReferralEntityDetail from './features/AdminPortal/ReferralManage/ReferralEntityDetail.jsx';
import AuditDetail from './features/AdminPortal/Audit/AuditDetail.jsx';
import BookingOverview from './features/AdminPortal/Reservations/BookingOverview.jsx';
import Feedback from './pages/Feedback.jsx';
import StartUpLayout from './pages/StartUpLayout.jsx';
import StartUpDashboard from './features/StartUp/Dashboard/StartUpDashboard.jsx';
import StartUpProfile from './features/StartUp/Profile/StartUpProfile.jsx';
import StartUpSubscription from './features/StartUp/Subscription/StartUpSubscription.jsx';
import StartupEmployee from './features/StartUp/EmployeeManagement/StartUpEmployee.jsx';
import EmployeeDetails from './features/StartUp/EmployeeManagement/EmployeeDetails.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import Unauthorized from './pages/Unauthorized.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/contact',
    element: <ContactUs />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/error',
    element: <ErrorPage />,
  },
  {
    path: '/about',
    element: <AboutUs />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/register',
    element: <Register />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/otp-login',
    element: <OtpLogin />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/subscription-plans',
    element: <SubscriptionLanding />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/forgotPassword',
    element: <ForgotPassword />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/resetPassword',
    element: <ResetPassword />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/signin',
    element: <SignIn />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/verify-email/:token', // Add this route
    element: <EmailVerificationPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/change-profile-password',
    element: <ChangeProfilePassword />,
    errorElement: <ErrorPage />,
  },

  {
    path: '/underConstruction',
    element: <ComingSoon />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/referralPartnerHome',
    element: <RefHome />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/privacy_policy',
    element: <PrivacyPolicy />,
  },
  {
    path: '/terms_conditions',
    element: <TermsConditions />,
  },
  {
    path: '/payment_success',
    element: <PaymentSuccess />,
  },
  {
    path: '/unauthorized',
    element: <Unauthorized />,
  },
  {
    path: '/entity_manager',
    element: <EntityManagerLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <ProtectedRoute allowedRoles={['entity_manager']} />,
        children: [
          {
            path: '',
            element: <Dashboard_UI />,
          },
          {
            path: 'profile',
            element: <Profile />,
          },
          {
            path: 'menu',
            element: <MenuManagement />,
          },
          {
            path: 'CreateMenuItem',
            element: <CreateMenuItem />,
          },
          {
            path: 'menuItemsDetails/:id',
            element: <MenuItemsDetails />,
          },
          {
            path: 'amenity',
            element: <AmenitiesManagement />,
          },

          {
            path: 'Space',
            element: <SpacesManagement />,
          },
          {
            path: 'bookings',
            element: <Bookings />,
          },
          {
            path: 'subscriptions',
            element: <SubscriptionDashboard />,
          },
          {
            path: 'tableManagement',
            element: <Tables />,
          },
          {
            path: 'FeedbackSuggestion',
            element: <FeedbackSuggestion />,
          },
          {
            path: 'Audit',
            element: <Audit />,
          },
          {
            path: 'feedbacks',
            element: <Feedback />,
          },
        ],
      },
    ],
  },

  {
    path: '/admin',
    element: <AdminPortalLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <ProtectedRoute allowedRoles={['admin']} />,
        children: [
          { path: '', element: <Navigate to="/admin/dashboard" /> },
          { path: 'dashboard', element: <AdminPortalDashboard /> },
          { path: 'entityAudits', element: <EntityAudits /> },
          { path: 'usersManagement', element: <UserManagement /> },
          { path: 'entities', element: <AdminPortalEntity /> },
          { path: 'masterData', element: <AdminMasterData /> },
          { path: 'visitors', element: <AdminVisitors /> },
          { path: 'reservations', element: <AdminReservations /> },
          { path: 'referralManagement', element: <AdminReferralManageData /> },
          {
            path: 'referralManagementDetail',
            element: <ReferralEntityDetail />,
          },
          { path: 'AuditDetail', element: <AuditDetail /> },
          { path: 'BookingsOverview', element: <BookingOverview /> },
        ],
      },
    ],
  },
  {
    path: '/referral_partner',
    element: <RPLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <ProtectedRoute allowedRoles={['referral_partner']} />,
        children: [
          { path: '', element: <Navigate to="/referral_partner/dashboard" /> },
          { path: 'dashboard', element: <RefDashboard /> },
          // { path: "profile", element: <RefProfile /> },
          { path: 'referrals', element: <Referrals /> },
          { path: 'addEntity', element: <EntityRegistration /> },
          { path: 'subscriptions', element: <RefSubscription /> },
          { path: 'wallet', element: <RefWallet /> },
        ],
      },
    ],
  },
  {
    path: '/startup',
    element: <StartUpLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <ProtectedRoute allowedRoles={['startup']} />,
        children: [
          { path: '', element: <Navigate to="/startup/dashboard" /> },
          { path: 'dashboard', element: <StartUpDashboard /> },
          { path: 'profile', element: <StartUpProfile /> },
          { path: 'employee', element: <StartupEmployee /> },
          { path: '/startup/employee/Details', element: <EmployeeDetails /> },
          { path: 'subscription', element: <StartUpSubscription /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}
