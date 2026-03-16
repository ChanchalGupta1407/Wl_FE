import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import StatCardAdmin from '../../components/StatCardAdmin';
import { useGetProfessionalDashboardQuery } from '../../store/services/bookingApi';
import DashboardHeader from '../../components/DashboardHeader';
import { Card, Text, Metric, Flex } from '@tremor/react';
import Icon from '../../components/Icon/Icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const BookingDashboardForUser = () => {
  const userId = useSelector((store) => store.auth.user?.id);

  // 🔹 Fetch professional dashboard data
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
  const creditBalance = professionalDashboardData?.body?.total_credit_points || '0'; // Renamed from totalCreditPoints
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
            : creditBalance, // Use creditBalance
        label: 'My Credit Balance', // Updated label
        accentColor: 'bg-[#0d9488]',
        tooltipText: 'Your current unused wallet or reward points balance.',
      },
      {
        iconName: 'WalletWhite_2',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalSpent
              ? `₹${totalSpent}`
              : '',
        label: 'Total Spent',
        accentColor: 'bg-[#0d9488]',
        tooltipText: 'Total amount of money spent on completed bookings.',
      },
    ],
    [
      totalBookings,
      upcomingBookings,
      completedBookings,
      cancelledBookings,
      totalSpent,
      isProfessionalDashboardLoading,
      isProfessionalDashboardError,
    ],
  );

  return (
    <>
      <DashboardHeader title="Dashboard" />
      <div className="p-2 sm:p-3 md:px-4 md:py-4 bg-gray min-h-screen">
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

        {/* My Insights */}
        <div className="mt-8">
          <h2 className="text-gray text-lg font-semibold mb-4 ml-2">My Insights</h2>
          <TooltipProvider>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card decoration="top" decorationColor="fuchsia" className="shadow-md rounded-lg">
                <div className="flex items-center gap-1.5">
                  <Text>Most Frequented Workspace</Text>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                      >
                        <Icon name="Information" className="w-5 h-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                      The workspace where you have finalized the highest number of completed
                      bookings.
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Metric className="mt-2 text-2xl font-bold text-fuchsia-600">
                  {favoriteWorkspace || 'No bookings yet'}
                </Metric>
                <Text className="mt-2 text-gray-500">
                  {favoriteWorkspace
                    ? "You've booked this space more than any other!"
                    : 'Start booking to unlock your favorite spots!'}
                </Text>
              </Card>
            </div>
          </TooltipProvider>
        </div>
      </div>
    </>
  );
};

export default BookingDashboardForUser;
