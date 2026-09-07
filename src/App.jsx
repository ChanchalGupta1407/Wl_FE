import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// Styles loaded via src/index.css → src/styles/globals.css
import Loading from './components/Loading';
const WorkspaceListingPage = lazy(
  () => import('./features/BookingOverview/WorkspaceListingPage.jsx'),
);
const WorkspaceDetailPage = lazy(
  () => import('./features/BookingOverview/WorkspaceDetailPage.jsx'),
);
const BookingDashboard = lazy(() => import('./features/BookingOverview/BookingDashboard.jsx'));
const BookingLayout = lazy(() => import('./features/BookingOverview/BookingLayout.jsx'));
const MyBooking = lazy(() => import('./features/BookingOverview/MyBooking.jsx'));
const BookingCredits = lazy(() => import('./features/BookingOverview/BookingCredits.jsx'));
const BookingSubscription = lazy(
  () => import('./features/BookingOverview/BookingSubscription.jsx'),
);
const WPHome = lazy(() => import('./components/common/WPHome.jsx'));
const Gift = lazy(() => import('./components/common/Gift.jsx'));
const EntityHome = lazy(() => import('./components/common/EntityHome.jsx'));
const OrganisationHome = lazy(() => import('./components/common/OrganisationHome.jsx'));
const ChatWidget = lazy(() => import('./components/ChatWidget')); // Import ChatWidget
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { useGetCurrentUserDetailsQuery } from './store/services/userApi';
import { addCurrentUser } from './store/slices/currentUserSlice';
// Socket service load deferred until authenticated
const PromoCode = lazy(() => import('./components/Admin/PromoCodes/index.jsx'));

import {
  addMessage,
  setConversations,
  setMessages,
  resetChatState,
} from './store/slices/chatSlice';
import { addNotification } from './store/slices/notificationSlice'; // Import addNotification
import toastService from './utils/toastService'; // Corrected import for toastService
// import NotificationMenu from './components/common/NotificationMenu'; // Import NotificationMenu
const Support = lazy(() => import('./features/AdminPortal/Entity/Support.jsx'));
import ShadowWrapper from './dev-tools/ShadowWrapper';

const NOTIFICATION_TYPES = {
  INVITATION: 'INVITATION',
  // Add other types as needed if they are handled differently
};

import Home from './pages/Home';
const CitySelection = lazy(() => import('./pages/CitySelection'));
const Register = lazy(() => import('./pages/Register'));
const OtpLogin = lazy(() => import('./pages/OtpLogin.jsx'));
const SignIn = lazy(() => import('./pages/SignIn'));
const MagicLogin = lazy(() => import('./pages/MagicLogin'));
const OnboardingPaymentPage = lazy(() => import('./pages/OnboardingPaymentPage'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const MenuItemsDetails = lazy(() => import('./features/EntityManager/Menu/MenuItemsDetails'));
const MenuManagement = lazy(() => import('./features/EntityManager/Menu/MenuManagement'));
const AmenitiesManagement = lazy(
  () => import('./features/EntityManager/Amenities/AmenitiesManagement'),
);
const SpacesManagement = lazy(() => import('./features/EntityManager/Spacetype/SpacesManagement'));
const Dashboard_UI = lazy(() => import('./pages/Dashboard_UI'));
const Profile = lazy(() => import('./features/EntityManager/Profile/Profile'));
const OperatingHours = lazy(() => import('./features/EntityManager/OperatingHours/OperatingHours'));
const Tables = lazy(() => import('./pages/Tables'));
const Audit = lazy(() => import('./pages/Audit'));
const AdminPortalDashboard = lazy(
  () => import('./features/AdminPortal/Dashboard/AdminPortalDashBoard'),
);
const AdminPortalLayout = lazy(() => import('./pages/AdminPortalAppLayout'));
const EntityAudits = lazy(() => import('./features/AdminPortal/Audit/EntitiesAudits.jsx'));
const CommunityModeration = lazy(
  () => import('./features/AdminPortal/Community/CommunityModeration'),
);
const UserManagement = lazy(() => import('./features/AdminPortal/Users/UserManagement'));
const AdminPortalEntity = lazy(() => import('./features/AdminPortal/Entity/AdminPortalEntity.jsx'));
const AdminEntityDetail = lazy(() => import('./features/AdminPortal/Entity/AdminEntityDetail.jsx'));
const AdminSubscription = lazy(
  () => import('./features/AdminPortal/Subscription/AdminSubscriptionManagement.jsx'),
);
const AdminSubscriptionDetail = lazy(
  () => import('./features/AdminPortal/Subscription/AdminSubscriptionDetail.jsx'),
);
import ErrorPage from './pages/Error';
const ComingSoon = lazy(() => import('./pages/ComingSoon'));
const RPLayout = lazy(() => import('./pages/ReferralPartnerLayout'));
const RefDashboard = lazy(() => import('./pages/referral_partner/RPDashboard'));
const Referrals = lazy(() => import('./pages/referral_partner/Referrals'));
const EntityManagerLayout = lazy(() => import('./pages/EntityManagerLayout.jsx'));
const RefWallet = lazy(() => import('./pages/referral_partner/RPWallet'));
const EntityRegistration = lazy(() => import('./pages/referral_partner/EntityRegisteration.jsx'));
const RefSubscription = lazy(() => import('./pages/referral_partner/RefSubscription'));
const AdminMasterData = lazy(() => import('./features/AdminPortal/MasterData/AdminMasterData'));
const ChangeProfilePassword = lazy(() => import('./pages/ChangeProfilePassword'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const RefHome = lazy(() => import('./pages/referral_partner/RPHome'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsConditions = lazy(() => import('./pages/TermsConditions'));
const AdminVisitors = lazy(() => import('./features/AdminPortal/Visitors/AdminVisitorsStats.jsx'));
const AdminReservations = lazy(
  () => import('./features/AdminPortal/Reservations/AdminReservations.jsx'),
);
const ContactUs = lazy(() => import('./pages/ContactUs.jsx'));
const AllBookings = lazy(() => import('./features/EntityManager/Bookings/AllBookings'));
const EmailVerificationPage = lazy(() => import('./pages/EmailVerificationPage.jsx'));
const SubscriptionDashboard = lazy(() => import('./pages/SubscriptionDashboard.jsx'));
const SubscriptionLanding = lazy(() => import('./pages/SubscriptionLanding.jsx'));
const AdminReferralManageData = lazy(
  () => import('./features/AdminPortal/ReferralManage/AdminReferralManageData.jsx'),
);
const ReferralEntityDetail = lazy(
  () => import('./features/AdminPortal/ReferralManage/ReferralEntityDetail.jsx'),
);
const AuditDetail = lazy(() => import('./features/AdminPortal/Audit/AuditDetail.jsx'));
const AdminAuditPage = lazy(() => import('./pages/AdminAuditPage.jsx')); // New Admin Audit Page
const AdminPerformanceDashboard = lazy(() => import('./features/AdminPortal/Audit/PerformanceDashboard.jsx'));
const BookingOverview = lazy(
  () => import('./features/AdminPortal/Reservations/BookingOverview.jsx'),
);
const AdminSupportTickets = lazy(
  () => import('./features/AdminPortal/SupportTickets/AdminSupportTickets.jsx'),
);
const AdminCashoutRequests = lazy(
  () => import('./features/AdminPortal/Wallet/AdminCashoutRequests.jsx'),
);
const AdminTransactions = lazy(
  () => import('./features/AdminPortal/Transactions/AdminTransactions.jsx'),
);
const AdminCommission = lazy(
  () => import('./features/AdminPortal/Commission/AdminCommission.jsx'),
);
const MyTickets = lazy(() => import('./features/BookingOverview/MyTickets.jsx'));
const AgendaManagement = lazy(() => import('./features/AdminPortal/Agenda/AgendaManagement.jsx'));
const AdminMenuManagement = lazy(
  () => import('./features/AdminPortal/Menu/AdminMenuManagement.jsx'),
);
const AdminFoodOrders = lazy(() => import('./features/AdminPortal/Menu/AdminFoodOrders.jsx'));
const AdminNetworkingHub = lazy(() => import('./features/AdminPortal/Networking'));

const AdminLeadsManagement = lazy(
  () => import('./features/AdminPortal/Leads/AdminLeadsManagement.jsx'),
);
const AdminLeadDetail = lazy(() => import('./features/AdminPortal/Leads/AdminLeadDetail.jsx'));

const AdminCampaignHistory = lazy(
  () => import('./features/AdminPortal/EmailCampaigns/AdminCampaignHistory.jsx'),
);
const AdminCampaignCreate = lazy(
  () => import('./features/AdminPortal/EmailCampaigns/AdminCampaignCreate.jsx'),
);

const ProfessionalProfile = lazy(() => import('./features/BookingOverview/Profile.jsx'));
const MyFoodOrders = lazy(() => import('./features/BookingOverview/MyFoodOrders.jsx'));
const NetworkingDashboard = lazy(() => import('./features/Community/NetworkingDashboard.jsx'));
const Feedback = lazy(() => import('./pages/Feedback.jsx'));
const GlobalFeedbackModal = lazy(() => import('./components/GlobalFeedbackModal.jsx'));
const FoodOrderModal = lazy(() => import('./components/FoodOrderModal.jsx'));
const GatingModal = lazy(() => import('./components/GatingModal.jsx'));
const FoodOrdersDashboard = lazy(
  () => import('./features/EntityManager/FoodOrders/FoodOrdersDashboard.jsx'),
);
const OrganisationLayout = lazy(() => import('./pages/OrganisationLayout.jsx'));
const OrganisationDashboard = lazy(
  () => import('./features/Organisation/Dashboard/OrganisationDashboard.jsx'),
);
const OrganisationProfile = lazy(
  () => import('./features/Organisation/Profile/OrganisationProfile.jsx'),
);
const OrganisationSubscription = lazy(
  () => import('./features/Organisation/Subscription/OrganisationSubscription.jsx'),
);
const OrganisationEmployee = lazy(
  () => import('./features/Organisation/EmployeeManagement/OrganisationEmployee.jsx'),
);
const EmployeeDetails = lazy(
  () => import('./features/Organisation/EmployeeManagement/EmployeeDetails.jsx'),
);
const AddEmployeeForm = lazy(
  () => import('./features/Organisation/EmployeeManagement/AddEmployeeForm.jsx'),
);
const ProtectedRoute = lazy(() => import('./components/common/ProtectedRoute.jsx'));
const ProfileCompletionGuard = lazy(() => import('./components/common/ProfileCompletionGuard.jsx'));
const EntityOnboardingStepper = lazy(() => import('./components/EntityOnboardingStepper.jsx'));
const Unauthorized = lazy(() => import('./pages/Unauthorized.jsx'));
const PlanManagementPage = lazy(
  () => import('./features/AdminPortal/PlanManagement/PlanManagementPage'),
);
const MasterPlanPage = lazy(
  () => import('./features/AdminPortal/MasterPlan/MasterPlanPage.jsx'),
);
const ServiceLocationsManager = lazy(
  () => import('./features/AdminPortal/ServiceLocations/ServiceLocationsManager'),
);
const OrganisationManagement = lazy(
  () => import('./features/AdminPortal/Organisations/OrganisationManagement'),
);
const OrganisationDetail = lazy(
  () => import('./features/AdminPortal/Organisations/OrganisationDetail'),
);
const OrganisationPage = lazy(
  () => import('./features/Organisation/Organisation/OrganisationPage.jsx'),
);
const InvitationHandler = lazy(() => import('./pages/InvitationHandler.jsx'));
const EmployeeOverview = lazy(() => import('./pages/EmployeeOverview.jsx'));
const EmployeeLayout = lazy(() => import('./pages/EmployeeLayout.jsx'));
const SendMoneyPage = lazy(() => import('./pages/SendMoneyPage.jsx')); // New import
const PromoCodePage = lazy(() => import('./components/Admin/PromoCodes/index.jsx'));

const EntityWalletPage = lazy(() => import('./pages/EntityWalletPage.jsx')); // New import
const AppLayout = lazy(() => import('./components/common/AppLayout.jsx'));
const WorkspaceLayout = lazy(() => import('./components/WorkspaceLayout.jsx'));
const PublicLayout = lazy(() => import('./components/common/PublicLayout.jsx'));
const UserDetailsPage = lazy(() => import('./features/AdminPortal/Users/UserDetailsPage.jsx'));
const CreateEvent = lazy(() => import('./pages/EventPage/CreateEvent.jsx'));
const EventSubmitted = lazy(() => import('./pages/EventPage/EventSubmitted.jsx'));
const EventDetailPage = lazy(() => import('./pages/EventPage/EventDetailPage.jsx'));
const MyEventsPage = lazy(() => import('./pages/EventPage/MyEventsPage.jsx'));
const AdminEventApprovalPage = lazy(() => import('./components/Admin/AdminEventApprovalPage.jsx'));
const AdminAllEventsPage = lazy(() => import('./components/Admin/AdminAllEventsPage.jsx'));
const AdminEventChangeRequestsPage = lazy(() => import('./components/Admin/AdminEventChangeRequestsPage.jsx'));
const EventBookingConfirmPage = lazy(() => import('./pages/EventPage/EventBookingConfirmPage.jsx'));
const EventPaymentPage = lazy(() => import('./pages/EventPage/EventPaymentPage.jsx'));
const WorkspaceEventsPage = lazy(() => import('./pages/EventPage/WorkspaceEventsPage'));
const EntityEvent = lazy(() => import('./features/AdminPortal/Entity/EntityEvent.jsx'));
const PublicEventsPage = lazy(() => import('./pages/EventPage/PublicEventPage.jsx'));
const PastEventsPage = lazy(() => import('./pages/EventPage/PastEventsPage.jsx'));
const EventMagicLoginHandler = lazy(() => import('./pages/EventPage/EventMagicLoginHandler.jsx'));

const GlobalWrapper = () => {
  const { user } = useSelector((state) => state.auth);
  return (
    <>
      <Outlet />
      {user && (
        <Suspense fallback={null}>
          <GlobalFeedbackModal />
        </Suspense>
      )}
      {user?.role === 'professional' && (
        <Suspense fallback={null}>
          <FoodOrderModal />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <GatingModal />
      </Suspense>
    </>
  );
};

const router = createBrowserRouter([
  {
    element: <GlobalWrapper />,
    children: [
      {
        element: <PublicLayout />,
        errorElement: <ErrorPage />,
        children: [
          {
            index: true,
            element: <Home />,
          },
          {
            path: 'send-money/:entityId',
            element: <SendMoneyPage />,
          },
          {
            path: 'contact-us',
            element: <ContactUs />,
          },
          {
            path: 'error',
            element: <ErrorPage />,
          },
          {
            path: 'about',
            element: <AboutUs />,
          },
          {
            path: 'register',
            element: <Register />,
          },
          {
            path: 'otp-login',
            element: <OtpLogin />,
          },
          {
            path: 'subscription-plans',
            element: <SubscriptionLanding />,
          },
          {
            path: 'forgot-password',
            element: <ForgotPassword />,
          },
          {
            path: 'reset-password',
            element: <ResetPassword />,
          },
          {
            path: 'signin',
            element: <SignIn />,
          },
          {
            path: 'magic-login',
            element: <MagicLogin />,
          },
          {
            path: 'pay-onboarding',
            element: <OnboardingPaymentPage />,
          },
          {
            path: 'verify-email/:token',
            element: <EmailVerificationPage />,
          },
          {
            path: 'invitations/:token',
            element: <InvitationHandler />,
          },
          {
            path: 'change-profile-password',
            element: <ChangeProfilePassword />,
          },
          {
            path: 'coming-soon',
            element: <ComingSoon />,
          },
          {
            path: 'referral-partner-home',
            element: <RefHome />,
          },
          {
            path: 'working-professional',
            element: <WPHome />,
          },
          {
            path: 'working-professional/subscription-plans',
            element: <SubscriptionLanding userType="individual" />,
          },
          {
            path: 'entity',
            element: <EntityHome />,
          },
          {
            path: 'entity/subscription-plans',
            element: <SubscriptionLanding userType="entity" />,
          },
          {
            path: 'organisation',
            element: <OrganisationHome />,
          },
          {
            path: 'organisation/subscription-plans',
            element: <SubscriptionLanding userType="corporate" />,
          },
          {
            path: 'privacy-policy',
            element: <PrivacyPolicy />,
          },
          {
            path: 'terms-conditions',
            element: <TermsConditions />,
          },
          {
            path: 'unauthorized',
            element: <Unauthorized />,
          },
          {
            element: <WorkspaceLayout />,
            children: [
              { path: 'workspace', element: <WorkspaceListingPage /> },
              { path: 'workspace/:id', element: <WorkspaceDetailPage /> },
              { path: 'events', element: <PublicEventsPage /> },
              { path: 'events/past', element: <PastEventsPage /> },
              { path: 'events/payment', element: <EventPaymentPage /> },
              { path: 'events/magic-login/:token', element: <EventMagicLoginHandler /> },
              { path: 'events/:eventId', element: <EventDetailPage role="public" /> },
              {
                element: <ProtectedRoute />,
                children: [
                  { path: 'events/create', element: <CreateEvent /> },
                  { path: 'my-events', element: <MyEventsPage /> },
                  { path: 'events/payment', element: <EventPaymentPage /> },
                  { path: 'event-submitted', element: <EventSubmitted /> },
                  { path: 'events/confirm-booking', element: <EventBookingConfirmPage /> },
                ],
              },
              { path: 'events/detail', element: <EventDetailPage /> },
              {
                path: 'workspace-events',
                element: <WorkspaceEventsPage />,
              },
            ],
          },
        ],
      },
      {
        element: <AppLayout />,
        errorElement: <ErrorPage />,
        children: [
          {
            path: '/employee',
            children: [
              {
                element: <ProtectedRoute allowedRoles={['employee']} />,
                children: [
                  {
                    path: 'dashboard',
                    element: <EmployeeOverview />,
                  },
                ],
              },
            ],
          },
          {
            path: '/entity-manager',
            children: [
              {
                element: <ProtectedRoute allowedRoles={['entity_manager']} />,
                children: [
                  {
                    // Stepper wraps all entity routes — shows during onboarding
                    element: <EntityOnboardingStepper />,
                    children: [
                      // Profile is always accessible (outside the guard)
                      {
                        path: 'entity-events',
                        element: <EntityEvent />,
                      },
                      {
                        path: 'events/detail',
                        element: <EventDetailPage role="entity_manager" />,
                      },
                      {
                        path: 'events/create',
                        element: <CreateEvent role="entity_manager" />,
                      },
                      {
                        path: 'events/submitted',
                        element: <EventSubmitted role="entity_manager" />,
                      },

                      {
                        path: 'profile',
                        element: <Profile />,
                      },
                      // All other routes are guarded by ProfileCompletionGuard
                      {
                        element: (
                          <ProfileCompletionGuard
                            role="entity_manager"
                            profilePath="/entity-manager/profile"
                          />
                        ),
                        children: [
                          {
                            path: '',
                            element: <Dashboard_UI />,
                          },
                          {
                            path: 'menu',
                            element: <MenuManagement />,
                          },
                          {
                            path: 'menu-items-details/:id',
                            element: <MenuItemsDetails />,
                          },
                          {
                            path: 'amenity',
                            element: <AmenitiesManagement />,
                          },
                          {
                            path: 'space',
                            element: <SpacesManagement />,
                          },
                          {
                            path: 'all-bookings',
                            element: <AllBookings />,
                          },
                          {
                            path: 'subscriptions',
                            element: <SubscriptionDashboard />,
                          },
                          {
                            path: 'wallet',
                            element: <EntityWalletPage />,
                          },
                          {
                            path: 'earnings',
                          },
                          {
                            path: 'table-management',
                            element: <Tables />,
                          },
                          {
                            path: 'audit',
                            element: <Audit />,
                          },
                          {
                            path: 'feedbacks',
                            element: <Feedback />,
                          },
                          {
                            path: 'support',
                            element: <Support />,
                          },
                          {
                            path: 'food-orders',
                            element: <FoodOrdersDashboard />,
                          },
                          {
                            path: 'operating-hours',
                            element: <OperatingHours />,
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            path: '/admin',
            children: [
              {
                element: <ProtectedRoute allowedRoles={['admin']} />,
                children: [
                  { path: '', element: <Navigate to="/admin/dashboard" /> },
                  { path: 'promo-codes', element: <PromoCodePage /> },
                  { path: 'dashboard', element: <AdminPortalDashboard /> },
                  { path: 'entity-audit', element: <EntityAudits /> },
                  { path: 'users-management', element: <UserManagement /> },
                  { path: 'users-management/:id', element: <UserDetailsPage /> },
                  { path: 'event-approvals', element: <AdminEventApprovalPage /> },
                  { path: 'all-events', element: <AdminAllEventsPage /> },
                  { path: 'change-requests', element: <AdminEventChangeRequestsPage /> },
                  { path: 'events/detail', element: <EventDetailPage role="admin" /> },
                  { path: 'events/create', element: <CreateEvent role="admin" /> },
                  { path: 'events/edit', element: <CreateEvent role="admin" /> },
                  { path: 'entities', element: <AdminPortalEntity /> },
                  { path: 'entities/:id', element: <AdminEntityDetail /> }, // New route for entity details
                  { path: 'master-data', element: <AdminMasterData /> },
                  { path: 'visitors', element: <AdminVisitors /> },
                  { path: 'bookings', element: <AdminReservations /> },
                  { path: 'referral-management', element: <AdminReferralManageData /> },
                  {
                    path: 'referral-management-detail',
                    element: <ReferralEntityDetail />,
                  },
                  { path: 'leads', element: <AdminLeadsManagement /> },
                  { path: 'leads/:id', element: <AdminLeadDetail /> },
                  { path: 'email-campaigns', element: <AdminCampaignHistory /> },
                  { path: 'email-campaigns/create', element: <AdminCampaignCreate /> },
                  { path: 'AuditDetail/:entityId/:auditType/:auditItemId', element: <AuditDetail /> },
                  { path: 'audit-management', element: <AdminAuditPage /> }, // New Admin Audit Management Route
                  { path: 'performance', element: <AdminPerformanceDashboard /> },
                  { path: 'bookings-overview', element: <BookingOverview /> },
                  { path: 'master-plan', element: <MasterPlanPage /> },
                  { path: 'organisations', element: <OrganisationManagement /> },
                  { path: 'organisations/:organisationId', element: <OrganisationDetail /> },
                  { path: 'networking', element: <AdminNetworkingHub /> },
                  {
                    path: 'subscriptions/:id',
                    element: <AdminSubscriptionDetail />,
                  },
                  { path: 'support-tickets', element: <AdminSupportTickets /> },

                  { path: 'cashout-requests', element: <Navigate to="/admin/transactions?tab=cashouts" replace /> },
                  { path: 'transactions', element: <AdminTransactions /> },
                  { path: 'commission', element: <AdminCommission /> },
                  { path: 'agenda-management', element: <AgendaManagement /> },
                  { path: 'menu-management', element: <AdminMenuManagement /> },
                  { path: 'food-orders', element: <AdminFoodOrders /> },
                  { path: 'service-locations', element: <ServiceLocationsManager /> },
                ],
              },
            ],
          },
          {
            path: '/referral-partner',
            children: [
              {
                element: <ProtectedRoute allowedRoles={['referral_partner']} />,
                children: [
                  { path: '', element: <Navigate to="/referral-partner/dashboard" /> },
                  { path: 'dashboard', element: <RefDashboard /> },
                  // { path: "profile", element: <RefProfile /> },
                  { path: 'referrals', element: <Referrals /> },
                  { path: 'add-entity', element: <EntityRegistration /> },
                  { path: 'subscriptions', element: <RefSubscription /> },
                  { path: 'wallet', element: <RefWallet /> },
                ],
              },
            ],
          },
          {
            path: '/org',
            children: [
              {
                element: <ProtectedRoute allowedRoles={['organisation']} />,
                children: [
                  { path: '', element: <Navigate to="/org/dashboard" /> },
                  { path: 'dashboard', element: <OrganisationDashboard /> },
                  { path: 'profile', element: <OrganisationProfile /> },
                  { path: 'employee', element: <OrganisationEmployee /> },
                  { path: 'my-organisation', element: <OrganisationPage /> },
                  { path: 'employee/details', element: <EmployeeDetails /> },
                  { path: 'employee/add', element: <AddEmployeeForm /> },
                  { path: 'subscription', element: <OrganisationSubscription /> },
                ],
              },
            ],
          },
          {
            path: '/booking',
            element: <ProtectedRoute allowedRoles={['professional']} />,
            children: [
              // Profile is always accessible (outside the guard)
              { path: 'profile', element: <ProfessionalProfile /> },
              // All other routes are guarded by ProfileCompletionGuard
              {
                element: <ProfileCompletionGuard role="professional" profilePath="/booking/profile" />,
                children: [
                  { path: '', element: <Navigate to="/booking/dashboard" /> },
                  { path: 'dashboard', element: <BookingDashboard /> },
                  { path: 'my-bookings', element: <MyBooking /> },
                  { path: 'gift', element: <Gift /> },
                  { path: 'credits', element: <BookingCredits /> },
                  { path: 'my-events', element: <MyEventsPage /> },
                  { path: 'events/detail', element: <EventDetailPage role="professional" /> },
                  { path: 'events/create', element: <CreateEvent role="professional" /> },
                  { path: 'events/submitted', element: <EventSubmitted role="professional" /> },
                  { path: 'subscription', element: <BookingSubscription /> },
                  { path: 'support', element: <MyTickets /> },
                  { path: 'food-orders', element: <MyFoodOrders /> },
                  { path: 'my-orders', element: <MyFoodOrders /> },
                  { path: 'networking', element: <NetworkingDashboard /> },
                  { path: 'wallet', element: <EntityWalletPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    // Delay third-party script imports to prevent main-thread blocking during initial paint
    const timer = setTimeout(() => {
      // Initialize Meta Pixel
      import('react-facebook-pixel').then((m) => {
        m.default.init('806112052515198');
        m.default.pageView();
      });

      // Initialize Google Analytics
      const gaId = import.meta.env.VITE_GA_TRACKING_ID;
      if (gaId) {
        const script = document.createElement('script');
        script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
        script.async = true;
        document.head.appendChild(script);

        window.dataLayer = window.dataLayer || [];
        function gtag() {
          window.dataLayer.push(arguments);
        }
        gtag('js', new Date());
        gtag('config', gaId);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, []);
  const { token, user, isAuthenticated } = useSelector((state) => state.auth);
  const user_id = user?.id; // Get user_id from auth.user

  // Global fetch for current user details to ensure profile info (like profile_img) is always up to date
  const { data: userDetails } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated,
  });

  useEffect(() => {
    if (userDetails?.data?.user) {
      dispatch(addCurrentUser(userDetails.data.user));
    }
  }, [userDetails, dispatch]);

  const { isWidgetOpen, activeConversationId } = useSelector(
    (state) => ({
      isWidgetOpen: state.chat?.isWidgetOpen,
      activeConversationId: state.chat?.activeConversationId,
    }),
    shallowEqual,
  );

  const isWidgetOpenRef = useRef(isWidgetOpen);
  const activeConversationIdRef = useRef(activeConversationId);

  useEffect(() => {
    isWidgetOpenRef.current = isWidgetOpen;
    activeConversationIdRef.current = activeConversationId;
  }, [isWidgetOpen, activeConversationId]);

  useEffect(() => {
    let activeSocket = null;
    let localDisconnect = null;

    const initSocket = async () => {
      try {
        const { connectSocket, disconnectSocket } = await import('./utils/socketService');
        localDisconnect = disconnectSocket;
        const socket = connectSocket(token);
        activeSocket = socket;

        socket.on('connect', () => {});

        socket.on('receiveMessage', (message) => {
          const formattedMessage = {
            ...message,
            timestamp: message.createdAt || new Date().toISOString(),
          };
          const { conversation: messageConversationId } = formattedMessage;
          if (formattedMessage.sender._id === user_id) {
            // This is a confirmation for an optimistically sent message, or a message we sent from another tab
            dispatch(addMessage({ message: formattedMessage, currentUserId: user_id })); // Update the message in chatSlice
          } else if (
            !isWidgetOpenRef.current ||
            (isWidgetOpenRef.current && activeConversationIdRef.current !== messageConversationId)
          ) {
            // If chat widget is not open, or message is for a different conversation,
            // add a notification and show a toast.
            dispatch(
              addNotification({
                type: 'message',
                message: `New message from ${formattedMessage.sender.name}: ${formattedMessage.content}`,
                conversationId: messageConversationId,
                senderId: formattedMessage.sender._id,
              }),
            );
            toastService.info(`New message from ${formattedMessage.sender.name}`);
          } else {
            // If chat widget is open and message is for the active conversation, just add to chat
            dispatch(addMessage({ message: formattedMessage, currentUserId: user_id }));
          }
        });

        socket.on('userConversations', (conversations) => {
          dispatch(setConversations(conversations));
        });

        socket.on('conversationHistory', (messages) => {
          dispatch(setMessages(messages));
        });

        socket.on('connect_error', (err) => {
          console.warn('Socket connection error:', err);
        });

        socket.on('messageError', (data) => {
          console.warn('Message error from socket:', data);
          toastService.error(`Message error: ${data.message}`);
        });

        socket.on('notification', (data) => {
          const { type, message, data: notificationData } = data; // Destructure data and rename inner data to notificationData
          if (type === NOTIFICATION_TYPES.INVITATION) {
            dispatch(
              addNotification({
                _id: notificationData?.notificationId,
                id: notificationData?.notificationId,
                type,
                message,
                ...notificationData,
              }),
            );
          } else {
            switch (type) {
              case 'success':
                toastService.success(message);
                break;
              case 'error':
                toastService.error(message);
                break;
              case 'info':
                toastService.info(message);
                break;
              case 'warning':
                toastService.warn(message);
                break;
              default:
                dispatch(
                  addNotification({
                    _id: notificationData?.notificationId,
                    id: notificationData?.notificationId,
                    type,
                    message,
                    ...notificationData,
                  }),
                );
                toastService.info(message);
            }
          }
        });
      } catch (err) {
        console.error('Failed to load socket service:', err);
      }
    };

    if (token && user_id && isAuthenticated) {
      initSocket();
    } else {
      if (localDisconnect) localDisconnect();
      dispatch(resetChatState());
    }

    return () => {
      if (localDisconnect) localDisconnect();
      dispatch(resetChatState());
    };
  }, [token, user_id, dispatch, isAuthenticated]);

  return (
    <ShadowWrapper>
      <Suspense fallback={<Loading />}>
        <RouterProvider router={router} />
      </Suspense>

      {(user?.role === 'organisation' ||
        user?.role === 'employee' ||
        user?.role === 'professional') && (
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
      )}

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
    </ShadowWrapper>
  );
}
