import React, { Suspense, lazy, useEffect } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/_main.scss';
import './styles/_theme.scss';
import Loading from './components/Loading';
import WorkspaceListingPage from './features/BookingOverview/WorkspaceListingPage.jsx';
import WorkspaceDetailPage from './features/BookingOverview/WorkspaceDetailPage.jsx';
import BookingDashboard from './features/BookingOverview/BookingDashboard.jsx';
import BookingLayout from './features/BookingOverview/BookingLayout.jsx';
import MyBooking from './features/BookingOverview/MyBooking.jsx';
import BookingCredits from './features/BookingOverview/BookingCredits.jsx';
import BookingSubscription from './features/BookingOverview/BookingSubscription.jsx';
import WPHome from './components/common/WPHome.jsx';
import Gift from './components/common/Gift.jsx';
import EntityHome from './components/common/EntityHome.jsx';
import OrganisationHome from './components/common/OrganisationHome.jsx';
import ChatWidget from './components/ChatWidget'; // Import ChatWidget
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { connectSocket, disconnectSocket, getSocket } from './utils/socketService';
import PromoCode from './components/Admin/PromoCode.jsx';
import {
  addMessage,
  setConversations,
  setMessages,
  resetChatState,
} from './store/slices/chatSlice';
import { addNotification } from './store/slices/notificationSlice'; // Import addNotification
import toastService from './utils/toastService'; // Corrected import for toastService
// import NotificationMenu from './components/common/NotificationMenu'; // Import NotificationMenu
import Support from './features/AdminPortal/Entity/Support.jsx';

const NOTIFICATION_TYPES = {
  INVITATION: 'INVITATION',
  // Add other types as needed if they are handled differently
};

const Home = lazy(() => import('./pages/Home'));
const Register = lazy(() => import('./pages/Register'));
const OtpLogin = lazy(() => import('./pages/OtpLogin.jsx'));
const SignIn = lazy(() => import('./pages/SignIn'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const MenuItemsDetails = lazy(() => import('./features/EntityManager/Menu/MenuItemsDetails'));
const MenuManagement = lazy(() => import('./features/EntityManager/Menu/MenuManagement'));
const AmenitiesManagement = lazy(
  () => import('./features/EntityManager/Amenities/AmenitiesManagement'),
);
const SpacesManagement = lazy(() => import('./features/EntityManager/Spacetype/SpacesManagement'));
const Dashboard_UI = lazy(() => import('./pages/Dashboard_UI'));
const Profile = lazy(() => import('./features/EntityManager/Profile/Profile'));
const Tables = lazy(() => import('./pages/Tables'));
const Audit = lazy(() => import('./pages/Audit'));
const AdminPortalDashboard = lazy(
  () => import('./features/AdminPortal/Dashboard/AdminPortalDashBoard'),
);
const AdminPortalLayout = lazy(() => import('./pages/AdminPortalAppLayout'));
const EntityAudits = lazy(() => import('./features/AdminPortal/Audit/EntitiesAudits.jsx'));
const UserManagement = lazy(() => import('./features/AdminPortal/Users/UserManagement'));
const AdminPortalEntity = lazy(() => import('./features/AdminPortal/Entity/AdminPortalEntity.jsx'));
const AdminEntityDetail = lazy(() => import('./features/AdminPortal/Entity/AdminEntityDetail.jsx'));
const AdminSubscription = lazy(
  () => import('./features/AdminPortal/Subscription/AdminSubscriptionManagement.jsx'),
);
const AdminSubscriptionDetail = lazy(
  () => import('./features/AdminPortal/Subscription/AdminSubscriptionDetail.jsx'),
);
const ErrorPage = lazy(() => import('./pages/Error'));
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
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess.jsx'));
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
const MyTickets = lazy(() => import('./features/BookingOverview/MyTickets.jsx'));
const CronManagement = lazy(() => import('./features/AdminPortal/Cron/CronManagement.jsx'));
const AdminMenuManagement = lazy(
  () => import('./features/AdminPortal/Menu/AdminMenuManagement.jsx'),
);
const AdminFoodOrders = lazy(() => import('./features/AdminPortal/Menu/AdminFoodOrders.jsx'));

const ProfessionalProfile = lazy(() => import('./features/BookingOverview/Profile.jsx'));
const Feedback = lazy(() => import('./pages/Feedback.jsx'));
const GlobalFeedbackModal = lazy(() => import('./components/GlobalFeedbackModal.jsx'));
const FoodOrderModal = lazy(() => import('./components/FoodOrderModal.jsx'));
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
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import ProfileCompletionGuard from './components/common/ProfileCompletionGuard.jsx';
import EntityOnboardingStepper from './components/EntityOnboardingStepper.jsx';
const Unauthorized = lazy(() => import('./pages/Unauthorized.jsx'));
const PlanManagementPage = lazy(
  () => import('./features/AdminPortal/PlanManagement/PlanManagementPage'),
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
const PromoCodePage = lazy(() => import('./components/Admin/PromoCode.jsx'));
const EntityWalletPage = lazy(() => import('./pages/EntityWalletPage.jsx')); // New import
import AppLayout from './components/common/AppLayout.jsx';
import WorkspaceLayout from './components/WorkspaceLayout.jsx';
import UserDetailsPage from './features/AdminPortal/Users/UserDetailsPage.jsx';
import CreateEvent from './pages/EventPage/CreateEvent.jsx';
import EventSubmitted from './pages/EventPage/EventSubmitted.jsx';
import EventDetailPage from './pages/EventPage/EventDetailPage.jsx';
import MyEventsPage from './pages/EventPage/MyEventsPage.jsx';
import AdminEventApprovalPage from './components/Admin/AdminEventApprovalPage.jsx';
import AdminAllEventsPage from './components/Admin/AdminAllEventsPage.jsx';
import EventBookingConfirmPage from './pages/EventPage/EventBookingConfirmPage.jsx';
import EventPaymentPage from './pages/EventPage/EventPaymentPage.jsx';
import WorkspaceEventsPage from './pages/EventPage/WorkspaceEventsPage';
import EntityEvent from './features/AdminPortal/Entity/EntityEvent.jsx';
import PublicEventsPage from './pages/EventPage/PublicEventPage.jsx';
import PastEventsPage from './pages/EventPage/PastEventsPage.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/send-money/:entityId', // New route
    element: <SendMoneyPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/contact-us',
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
    path: '/forgot-password',
    element: <ForgotPassword />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/reset-password',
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
    path: '/invitations/:token',
    element: <InvitationHandler />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/change-profile-password',
    element: <ChangeProfilePassword />,
    errorElement: <ErrorPage />,
  },

  {
    path: '/coming-soon',
    element: <ComingSoon />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/referral-partner-home',
    element: <RefHome />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/working-professional',
    element: <WPHome />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/working-professional/subscription-plans',
    element: <SubscriptionLanding userType="individual" />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/entity',
    element: <EntityHome />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/entity/subscription-plans',
    element: <SubscriptionLanding userType="entity" />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/organisation',
    element: <OrganisationHome />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/organisation/subscription-plans',
    element: <SubscriptionLanding userType="corporate" />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/privacy-policy',
    element: <PrivacyPolicy />,
  },
  {
    path: '/terms-conditions',
    element: <TermsConditions />,
  },
  {
    path: '/payment-success',
    element: <PaymentSuccess />,
  },
  {
    path: '/unauthorized',
    element: <Unauthorized />,
  },
  {
    path: '/events',
    element: <PublicEventsPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/events/past',
    element: <PastEventsPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/events/:eventId',
    element: <EventDetailPage role="public" />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/events/payment',
    element: <EventPaymentPage />,
    errorElement: <ErrorPage />,
  },

  {
    element: <WorkspaceLayout />,
    children: [
      { path: 'workspace', element: <WorkspaceListingPage /> },
      { path: 'workspace/:id', element: <WorkspaceDetailPage /> },
      { path: 'events/create', element: <CreateEvent /> },
      { path: 'events/detail', element: <EventDetailPage /> },
      { path: 'my-events', element: <MyEventsPage /> },
      { path: 'event-submitted', element: <EventSubmitted /> },
      {
        path: 'events/confirm-booking',
        element: <EventBookingConfirmPage />,
      },
      {
        path: '/workspace-events',
        element: <WorkspaceEventsPage />,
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
              { path: 'AuditDetail/:entityId/:auditType/:auditItemId', element: <AuditDetail /> },
              { path: 'audit-management', element: <AdminAuditPage /> }, // New Admin Audit Management Route
              { path: 'bookings-overview', element: <BookingOverview /> },
              { path: 'plans', element: <PlanManagementPage /> },
              { path: 'organisations', element: <OrganisationManagement /> },
              { path: 'organisations/:organisationId', element: <OrganisationDetail /> },
              {
                path: 'subscriptions',
                element: <AdminSubscription />,
              },
              {
                path: 'subscriptions/:id',
                element: <AdminSubscriptionDetail />,
              },
              { path: 'support-tickets', element: <AdminSupportTickets /> },

              { path: 'cashout-requests', element: <AdminCashoutRequests /> },
              { path: 'transactions', element: <AdminTransactions /> },
              { path: 'cron-management', element: <CronManagement /> },
              { path: 'menu-management', element: <AdminMenuManagement /> },
              { path: 'food-orders', element: <AdminFoodOrders /> },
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
            ],
          },
        ],
      },
    ],
  },
]);

export default function App() {
  const dispatch = useDispatch();
  const { token, user, isAuthenticated } = useSelector((state) => state.auth);
  const user_id = user?.id; // Get user_id from auth.user
  const { isWidgetOpen, activeConversationId } = useSelector(
    (state) => ({
      isWidgetOpen: state.chat?.isWidgetOpen,
      activeConversationId: state.chat?.activeConversationId,
    }),
    shallowEqual,
  );

  useEffect(() => {
    if (token && user_id && isAuthenticated) {
      const socket = connectSocket(token);

      socket.on('connect', () => {});

      socket.on('receiveMessage', (message) => {
        const { conversation: messageConversationId } = message;
        if (message.clientId) {
          // This is a confirmation for an optimistically sent message
          dispatch(addMessage(message)); // Update the message in chatSlice
        } else if (
          !isWidgetOpen ||
          (isWidgetOpen && activeConversationId !== messageConversationId)
        ) {
          // If chat widget is not open, or message is for a different conversation,
          // add a notification and show a toast.
          dispatch(
            addNotification({
              type: 'message',
              message: `New message from ${message.sender.name}: ${message.content}`,
              conversationId: messageConversationId,
              senderId: message.sender._id,
            }),
          );
          toastService.info(`New message from ${message.sender.name}`);
        } else {
          // If chat widget is open and message is for the active conversation, just add to chat
          dispatch(addMessage(message));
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
          dispatch(addNotification({ type, message, ...notificationData }));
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
              toastService.info(message);
          }
        }
      });

      return () => {
        disconnectSocket();
        dispatch(resetChatState());
      };
    } else {
      disconnectSocket();
      dispatch(resetChatState());
    }
  }, [token, user_id, dispatch]);

  return (
    <>
      <Suspense fallback={<Loading />}>
        <RouterProvider router={router} />
      </Suspense>

      {(user?.role === 'organisation' || user?.role === 'employee') && <ChatWidget />}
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
