import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import StatCardAdmin from '../../components/StatCardAdmin';
import { useGetProfessionalDashboardQuery, useGetUserCreditBalanceQuery } from '../../store/services/bookingApi';
import DashboardHeader from '../../components/DashboardHeader';
import { Card, Text, Metric, Flex } from '@tremor/react';
import Icon from '../../components/Icon/Icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import InsightCard from '../../components/Dashboard/InsightCard';
import { useGetCreditConfigQuery } from '../../store/services/creditConfigApi';

const BookingDashboardForUser = () => {
  const userId = useSelector((store) => store.auth.user?.id);
  const { data: creditConfig } = useGetCreditConfigQuery();
  const { data: creditBalanceData } = useGetUserCreditBalanceQuery(userId, { skip: !userId });

  const {
    data: professionalDashboardData,
    isLoading: isProfessionalDashboardLoading,
    isError: isProfessionalDashboardError,
  } = useGetProfessionalDashboardQuery(userId, { skip: !userId });

  // Extract data safely
  const totalBookings = professionalDashboardData?.body?.total_bookings || '0';
  const upcomingBookings = professionalDashboardData?.body?.upcoming_bookings || '0';
  const completedBookings = professionalDashboardData?.body?.completed_bookings || '0';
  const cancelledBookings = professionalDashboardData?.body?.cancelled_bookings || '0';
  const creditBalance = creditBalanceData?.creditBalance ?? professionalDashboardData?.body?.total_credit_points ?? '0';
  const creditBalanceInInr = creditBalanceData?.creditBalanceInINR;
  const totalSpent = professionalDashboardData?.body?.total_spent || '0';
  const favoriteWorkspace = professionalDashboardData?.body?.favorite_workspace || null;

  // Dashboard stats
  const stats = useMemo(
    () => [
      {
        iconName: 'TotalBookings',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalBookings,
        label: 'Total Bookings',
        accentColor: 'bg-[#0d9488]',
        tooltipText: 'All-time total number of bookings you have made.',
        customIconStyle: { filter: 'brightness(0) invert(1)' },
      },
      {
        iconName: 'Search',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : upcomingBookings,
        label: 'Upcoming Bookings',
        accentColor: 'bg-[#0d9488]',
        tooltipText: 'Bookings scheduled for today or in the future.',
        customIconStyle: { filter: 'brightness(0) invert(1)' },
      },
      {
        iconName: 'StayWhite',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : completedBookings,
        label: 'Completed Bookings',
        accentColor: 'bg-[#0d9488]',
        tooltipText: 'Bookings that have already taken place.',
      },
      {
        iconName: 'Close',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : cancelledBookings,
        label: 'Cancelled Bookings',
        accentColor: 'bg-[#0d9488]',
        tooltipText: 'Bookings that were cancelled by you or the workspace.',
        customIconStyle: { filter: 'brightness(0) invert(1)' },
      },
      {
        iconName: 'MyCreditsWhite',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : creditBalanceInInr != null
              ? `${creditBalance} (₹${Number(creditBalanceInInr).toFixed(2)})`
              : `${creditBalance}`,
        label: 'My Credit Balance',
        accentColor: 'bg-[#0d9488]',
        tooltipText: `Your current unused reward credits (${creditConfig?.creditRateLabel || 'see credit rules'}).`,
      },
      {
        iconName: 'WalletWhite',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalSpent
              ? `₹${totalSpent}`
              : '',
        label: 'Total Spent',
        accentColor: 'bg-[#0d9488]',
        tooltipText: 'Total amount of money spent on your bookings.',
      },
    ],
    [
      totalBookings,
      upcomingBookings,
      completedBookings,
      cancelledBookings,
      creditBalance,
      creditBalanceInInr,
      creditConfig?.creditRateLabel,
      totalSpent,
      isProfessionalDashboardLoading,
      isProfessionalDashboardError,
    ],
  );

  const navigate = useNavigate();

  return (
    <>
      <DashboardHeader title="Dashboard" />
      <div className="p-2 sm:p-3 md:px-4 md:py-4 bg-gray-50 min-h-screen md:mt-0 mt-5">

        {/* ── Book a Space CTA ── */}
        <div
          className="relative rounded-2xl overflow-hidden mb-5 shadow-sm cursor-pointer group"
          onClick={() => navigate('/workspace')}
          style={{ background: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)' }}
        >
          <div className="px-5 py-4 flex items-center justify-between">
            <div>
              <p className="text-white/70 text-xs font-medium mb-0.5 uppercase tracking-wide">
                Ready to work?
              </p>
              <h2 className="text-white text-lg font-bold leading-tight">
                Find Your Next Workspace
              </h2>
              <p className="text-white/60 text-xs mt-1">
                Browse premium spaces · Book instantly
              </p>
            </div>
            <div className="flex-shrink-0 ml-4">
              <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </div>
            </div>
          </div>
          {/* Decorative circle */}
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute -right-2 -bottom-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <StatCardAdmin
              key={index}
              iconName={stat.iconName}
              value={stat.value}
              label={stat.label}
              accentColor={stat.accentColor}
              tooltipText={stat.tooltipText}
              customIconStyle={stat.customIconStyle}
              animation={index % 2 === 0 ? 'fade' : 'pulse'}
              className="transform transition-all duration-300 hover:-translate-y-1 w-full"
            />
          ))}
        </div>

        {/* My Insights Section */}
        <div className="md:mt-12 md:mb-8 mt-8 mb-0">
          <div className="flex items-center space-x-3 mb-6 md:mb-2 ml-1">
            <div className="w-1.5 h-8 bg-[#0d9488] rounded-full" />
            <h2 className=" text-xl sm:text-2xl font-semibold tracking-tight">My Insights</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            <InsightCard
              title="Most Frequented Workspace"
              value={favoriteWorkspace || 'No bookings yet'}
              description={
                favoriteWorkspace
                  ? "You've booked this space more than any other! It seems like your perfect productive spot."
                  : 'Start booking to unlock your favorite spots and see personalized insights here.'
              }
              iconName="MapPin"
              tooltipText="The workspace where you have finalized the highest number of completed bookings."
              delay={100}
            />

            <InsightCard
              title="Membership Status"
              value={totalBookings > 10 ? 'Power User' : 'Growth Journey'}
              description={
                totalBookings > 10
                  ? "You're among our most active professionals! Keep exploring new spaces to maintain your status."
                  : "You're on your way to becoming a power user. Book more sessions to unlock exclusive benefits."
              }
              iconName="GrowthJourney"
              accentColor="bg-teal-600"
              tooltipText="Your activity level based on total bookings completed."
              delay={200}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default BookingDashboardForUser;
