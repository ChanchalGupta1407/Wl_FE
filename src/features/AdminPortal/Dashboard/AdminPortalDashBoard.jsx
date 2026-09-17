import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  useGetDashBoardDataAdminQuery,
  useGetVisitorsByDateQuery,
  useGetEntityGrowthQuery,
  useGetActiveDeactiveEntitiesQuery,
  useGetBookingsByTimeQuery,
} from '@services/adminApi';
import Loading from '../../../components/Loading';
import StatCardAdmin from '../../../components/StatCardAdmin';
import Icon from '../../../components/Icon/Icon'; // Import the Icon component
import RecentBookingsTable from './RecentBookingsTable';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../../../pages/Error';
import { Card, Text, Metric, Flex, ProgressBar, AreaChart, BadgeDelta } from '@tremor/react';
import {
  Tooltip as RadixTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const WidgetErrorBoundary = ({ children }) => (
  <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} variant="widget" />}>
    {children}
  </ErrorBoundary>
);

const COLORS = ['#00C49F', '#FFBB28', '#FF8042', '#0088FE'];

function AdminPortalDashboard() {
  const [forceRefreshKey, setForceRefreshKey] = useState(0);
  const {
    data: dashboard,
    isLoading: isLoadingDashboard,
    isFetching: isFetchingDashboard,
  } = useGetDashBoardDataAdminQuery(forceRefreshKey > 0 ? { forceRefresh: true } : undefined);
  const { data: visitorsData, isLoading: isLoadingVisitors } = useGetVisitorsByDateQuery();
  const { data: entityGrowthData, isLoading: isLoadingEntityGrowth } = useGetEntityGrowthQuery();
  const { data: activeDeactiveData, isLoading: isLoadingActiveDeactive } =
    useGetActiveDeactiveEntitiesQuery();
  const { data: bookingsTimeData, isLoading: isLoadingBookingsTime } = useGetBookingsByTimeQuery();

  const handleForceRefresh = useCallback(() => {
    setForceRefreshKey((prev) => prev + 1);
  }, []);

  const dashboardData = dashboard?.body || {};
  const visitorsByDate = visitorsData?.data || [];
  const entityGrowth = entityGrowthData?.data || [];
  const activeDeactiveEntities = activeDeactiveData?.data || [];
  const bookingsByTime = bookingsTimeData?.data || [];

  const {
    active_entity,
    deactive_entity,
    total_customers_visited,
    total_professional,
    total_entity_manager,
    total_organisation,
    total_bookings,
    confirmed_bookings,
    completed_bookings,
    cancelled_bookings,
    pending_bookings,
    rejected_bookings,
    pending_audit_entities,
    rejected_audit_entities,
    top_workspaces,
    avg_booking_duration,
    open_support_tickets,
    in_progress_support_tickets,
    resolved_support_tickets,
    closed_support_tickets,
    ongoing_bookings,
    total_active_subscriptions,
    active_subscriptions_breakdown,
    total_food_orders,
    preparing_food_orders,
    ready_food_orders,
    new_users_today,
    total_entity_onboarded,
    total_revenue,
    booking_revenue,
    subscription_revenue,
    qr_revenue,
    event_revenue,
    onboarding_revenue,
    expired_credits_released,
    recent_bookings,
    subscription_churn_rate,
    recent_churns,
    gmv_trend,
  } = dashboardData;

  if (
    isLoadingDashboard ||
    isLoadingVisitors ||
    isLoadingEntityGrowth ||
    isLoadingActiveDeactive ||
    isLoadingBookingsTime
  )
    return <Loading />;

  const formatRevenue = (val) => (val != null ? `₹${val.toLocaleString('en-IN')}` : '₹0');

  const stats = [
    {
      iconName: 'UsersWhite',
      value: total_customers_visited,
      label: 'Total Users',
      accentColor: 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/30',
      maskable: true,
      breakdown: [
        { label: 'Professionals', value: total_professional || 0 },
        { label: 'Entity Managers', value: total_entity_manager || 0 },
        { label: 'Organisations', value: total_organisation || 0 },
      ],
      tooltipText:
        'Total number of signed up users across all categories including professionals, workspace owners, and corporate organizations.',
    },
    {
      iconName: 'Studiowhite',
      value: total_entity_onboarded,
      label: 'Total Entities',
      accentColor: 'bg-gradient-to-br from-sky-400 to-blue-500 shadow-sky-500/30',
      maskable: true,
      breakdown: [
        { label: 'Active / Deactive', value: `${active_entity || 0} / ${deactive_entity || 0}` },
        { label: 'Pending Audit', value: pending_audit_entities || 0 },
        { label: 'Rejected Audit', value: rejected_audit_entities || 0 },
      ],
      tooltipText:
        'Total count of registered workspaces. Includes active workspaces that are live on the platform, and those pending or rejected during the verification process.',
    },
    {
      iconName: 'CoinsWhite',
      value: formatRevenue(total_revenue),
      label: 'Total Revenue',
      accentColor: 'bg-gradient-to-br from-orange-400 to-rose-400 shadow-orange-500/30',
      maskable: true,
      breakdown: [
        { label: 'Bookings', value: formatRevenue(booking_revenue) },
        { label: 'Subscriptions', value: formatRevenue(subscription_revenue) },
        { label: 'Onboarding Fees', value: formatRevenue(onboarding_revenue) },
        { label: 'QR Payments', value: formatRevenue(qr_revenue) },
        { label: 'Events', value: formatRevenue(event_revenue) },
        { label: 'Credits Released', value: formatRevenue(expired_credits_released) },
      ],
      tooltipText:
        'Total cash revenue from paid bookings, subscriptions, onboarding fees, event tickets, and direct QR payments. Credits Released shows unredeemed promotional credits that expired (not included in total).',
    },
    {
      iconName: 'StayWhite',
      value: total_bookings || 0,
      label: 'Total Bookings',
      accentColor: 'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-emerald-500/30',
      maskable: true,
      breakdown: [
        { label: 'Pending', value: pending_bookings || 0 },
        { label: 'Confirmed', value: confirmed_bookings || 0 },
        { label: 'Ongoing (Live)', value: ongoing_bookings || 0 },
        { label: 'Completed', value: completed_bookings || 0 },
        { label: 'Cancelled / Rejected', value: (cancelled_bookings || 0) + (rejected_bookings || 0) },
      ],
      tooltipText:
        'Cumulative count of all workspace bookings ever created by users, regardless of current status (completed, ongoing, or confirmed).',
    },
    {
      iconName: 'Subscription',
      value: total_active_subscriptions || 0,
      label: 'Active Subscriptions',
      accentColor: 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-indigo-500/30',
      breakdown: [
        { label: 'Professionals', value: active_subscriptions_breakdown?.professional || 0 },
        { label: 'Entity Managers', value: active_subscriptions_breakdown?.entity || 0 },
        { label: 'Organisations', value: active_subscriptions_breakdown?.organisation || 0 },
      ],
      tooltipText:
        'Number of users currently holding an active recurring membership or subscription plan.',
    },
    {
      iconName: 'Informationwhite',
      value: (open_support_tickets || 0) + (in_progress_support_tickets || 0),
      label: 'Support Desk',
      accentColor: 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/30',
      breakdown: [
        { label: 'Open Tickets', value: open_support_tickets || 0 },
        { label: 'In Progress', value: in_progress_support_tickets || 0 },
        { label: 'Resolved (Today)', value: resolved_support_tickets || 0 },
      ],
      tooltipText:
        'Current backlog of customer queries and help requests that are either open or actively being worked on by support staff.',
    },
    {
      iconName: 'GrowthJourneyWhite',
      value: new_users_today || 0,
      label: 'New Users (24h)',
      accentColor: 'bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-violet-500/30',
      tooltipText: 'Number of fresh signups on the platform within the last 24-hour period.',
    },
    {
      iconName: 'GiftWhite',
      value: total_food_orders || 0,
      label: 'Food Orders',
      accentColor: 'bg-gradient-to-br from-pink-500 to-rose-500 shadow-pink-500/30',
      breakdown: [
        { label: 'Preparing', value: preparing_food_orders || 0 },
        { label: 'Ready', value: ready_food_orders || 0 },
      ],
      tooltipText:
        'Total volume of food and beverage orders placed across all workspaces, tracking active preparation and ready-to-serve states.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-50 relative to-slate-100 pb-12">
      <AdminPortalHeader title="Welcome to AdminPortal" />
      <div className="px-4 py-6 max-w-7xl mx-auto lg:px-8">
        {/* Actions Bar */}
        <div className="flex justify-end mb-4">
          <button
            onClick={handleForceRefresh}
            disabled={isFetchingDashboard}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            title="Refresh dashboard data (bypasses cache)"
          >
            <svg
              className={`w-4 h-4 ${isFetchingDashboard ? 'animate-spin' : ''}`}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            {isFetchingDashboard ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 xl:gap-8">
          {stats.map((stat, index) => (
            <StatCardAdmin
              key={index}
              iconName={stat.iconName}
              value={stat.value}
              label={stat.label}
              accentColor={stat.accentColor}
              breakdown={stat.breakdown}
              tooltipText={stat.tooltipText}
              maskable={stat.maskable}
              animation="both"
              delay={index * 100}
              className="transform hover:-translate-y-1.5 transition-all duration-300"
            />
          ))}
        </div>

        {/* Growth & Product Analytics */}
        <div className="mt-12">
          <h2 className="text-xl lg:text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-indigo-500 rounded-full"></span>
            Growth & Product Analytics
          </h2>
          <TooltipProvider delayDuration={100}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <WidgetErrorBoundary>
                <Card
                  decoration="top"
                  decorationColor="indigo"
                  className="bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 transition-all hover:shadow-2xl duration-300 ring-1 ring-slate-900/5"
                >
                  <div className="flex items-center gap-1.5 mb-2 border-b border-slate-100 pb-3">
                    <Text className="font-semibold text-slate-600 uppercase tracking-wider text-xs">
                      GMV Trend (Last 6 Months)
                    </Text>
                    <RadixTooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Icon name="Information" className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                        Gross Merchandise Value. This shows the value of all successful transactions
                        processed through the platform over the past 6 months.
                      </TooltipContent>
                    </RadixTooltip>
                  </div>
                  <Metric>{formatRevenue(gmv_trend?.[gmv_trend.length - 1]?.value || 0)}</Metric>
                  <AreaChart
                    className="h-48 mt-4"
                    data={gmv_trend || []}
                    index="label"
                    categories={['value']}
                    colors={['indigo']}
                    valueFormatter={formatRevenue}
                  />
                </Card>
              </WidgetErrorBoundary>

              <WidgetErrorBoundary>
                <Card
                  decoration="top"
                  decorationColor="rose"
                  className="bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 transition-all hover:shadow-2xl duration-300 ring-1 ring-slate-900/5"
                >
                  <Flex alignItems="start">
                    <div>
                      <div className="flex items-center gap-1.5 mb-2 border-b border-slate-100 pb-3">
                        <Text className="font-semibold text-slate-600 uppercase tracking-wider text-xs">
                          Subscription Churn Rate
                        </Text>
                        <RadixTooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                            >
                              <Icon name="Information" className="w-5 h-5" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent
                            side="top"
                            className="max-w-[250px] text-center p-2 text-xs"
                          >
                            Percentage of subscribers who canceled or failed to renew their
                            subscriptions recently.
                          </TooltipContent>
                        </RadixTooltip>
                      </div>
                      <Metric>{subscription_churn_rate || 0}%</Metric>
                    </div>
                    <BadgeDelta
                      deltaType={
                        subscription_churn_rate > 5 ? 'moderateDecrease' : 'moderateIncrease'
                      }
                    >
                      {recent_churns || 0} recent churns
                    </BadgeDelta>
                  </Flex>
                  <Flex className="mt-4">
                    <Text>{total_active_subscriptions || 0} Active</Text>
                    <Text>{recent_churns || 0} Cancelled</Text>
                  </Flex>
                  <ProgressBar value={subscription_churn_rate || 0} color="rose" className="mt-2" />
                </Card>
              </WidgetErrorBoundary>
            </div>
          </TooltipProvider>
        </div>

        {/* Graphs Container */}
        <div className="mt-12">
          <h2 className="text-xl lg:text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-teal-500 rounded-full"></span>
            Statistics Overview
          </h2>
          <TooltipProvider delayDuration={100}>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-baseline">
              {/* Line Chart - Visitors by Date */}
              <WidgetErrorBoundary>
                <div className="bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center gap-1.5 mb-6 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                      Visitors by Date
                    </h3>
                    <RadixTooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Icon name="Information" className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                        Daily tracking of unique users interacting with the platform.
                      </TooltipContent>
                    </RadixTooltip>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={visitorsByDate}>
                      <XAxis dataKey="_id" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="visitors" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </WidgetErrorBoundary>

              {/* Bar Chart - entity Growth */}
              <WidgetErrorBoundary>
                <div className="bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center gap-1.5 mb-6 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                      Entity Growth
                    </h3>
                    <RadixTooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Icon name="Information" className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                        Month-over-month growth of newly registered workspaces onto the platform.
                      </TooltipContent>
                    </RadixTooltip>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={entityGrowth}>
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="entities" fill="#4f46e5" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </WidgetErrorBoundary>

              {/* Pie Chart - Active vs Deactive entities */}
              <WidgetErrorBoundary>
                <div className="bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center gap-1.5 mb-6 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                      Active vs Deactive Entities
                    </h3>
                    <RadixTooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Icon name="Information" className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                        Proportion of workspaces that are currently visible and live vs those that
                        are inactive or paused.
                      </TooltipContent>
                    </RadixTooltip>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={activeDeactiveEntities}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={80}
                        label
                      >
                        {activeDeactiveEntities.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </WidgetErrorBoundary>

              {/* Line Chart - Bookings by Time */}
              <WidgetErrorBoundary>
                <div className="bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center gap-1.5 mb-6 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                      Bookings by Time
                    </h3>
                    <RadixTooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Icon name="Information" className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                        Historical trends comparing booking volume across different times of the
                        day.
                      </TooltipContent>
                    </RadixTooltip>
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={bookingsByTime}>
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="bookings" stroke="#0d9488" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </WidgetErrorBoundary>
            </div>
          </TooltipProvider>
        </div>

        {/* Top Workspaces & Recent Activity */}
        <div className="mt-12 grid grid-cols-1 xl:grid-cols-3 gap-8">
          <WidgetErrorBoundary>
            <div className="lg:col-span-1 bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 h-fit hover:shadow-2xl transition-all duration-300">
              <TooltipProvider delayDuration={100}>
                <div className="flex items-center gap-1.5 mb-6 border-b border-slate-100 pb-3">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Icon name="Entities" className="w-6 h-6 text-indigo-500 drop-shadow-sm" />
                    Popular Workspaces
                  </h3>
                  <RadixTooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                      >
                        <Icon name="Information" className="w-5 h-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                      Highest performing workspaces based on completed booking volume.
                    </TooltipContent>
                  </RadixTooltip>
                </div>
                <div className="space-y-4">
                  {top_workspaces?.map((workspace, idx) => (
                    <div
                      key={workspace._id}
                      className="flex items-center justify-between p-3.5 bg-slate-50/80 rounded-xl border border-slate-100 transition-all hover:bg-white hover:shadow-md hover:border-slate-200 hover:-translate-y-0.5 group"
                    >
                      <div className="flex items-center gap-4 overflow-hidden">
                        <span className="w-8 h-8 flex items-center justify-center bg-indigo-50 border border-indigo-100 rounded-full text-sm font-bold text-indigo-500 group-hover:scale-110 transition-transform">
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-slate-700 truncate">
                          {workspace.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1.5 rounded-lg border border-indigo-100 shadow-sm">
                        {workspace.count} bookings
                      </span>
                    </div>
                  ))}
                </div>
              </TooltipProvider>
            </div>
          </WidgetErrorBoundary>

          <WidgetErrorBoundary>
            <div className="lg:col-span-2 bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl p-6 flex flex-col h-full overflow-hidden hover:shadow-2xl transition-all duration-300">
              <TooltipProvider delayDuration={100}>
                <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-lg font-bold text-slate-800">Recent Bookings</h3>
                    <RadixTooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Icon name="Information" className="w-5 h-5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                        A real-time list of the most recent bookings created, tracking status and
                        revenue.
                      </TooltipContent>
                    </RadixTooltip>
                  </div>
                  <Link
                    to="/admin/bookings"
                    className="text-sm font-semibold text-teal-600 hover:text-teal-700 transition flex items-center gap-1"
                  >
                    View All
                  </Link>
                </div>
                <RecentBookingsTable bookings={recent_bookings} />
              </TooltipProvider>
            </div>
          </WidgetErrorBoundary>
        </div>
      </div>
    </div>
  );
}

export default AdminPortalDashboard;
