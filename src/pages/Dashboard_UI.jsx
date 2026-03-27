import React, { useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  PointElement,
} from 'chart.js';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useGetEntityDetailsQuery } from '@/store/services/entityManagerApi';
import { useGetDashBoardDataEntityManagerQuery } from '@/store/services/entityManagerApi';
import DashboardHeader from '../components/DashboardHeader';
import StatsCardDashboard from '../components/StatsCardDashboard';
import Icon from '../components/Icon/Icon'; // Import the Icon component
import { Card, Text, Metric, Flex, ProgressBar } from '@tremor/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  PointElement,
);

function Dashboard_UI() {
  const { data: entityManagerDashboard } = useGetDashBoardDataEntityManagerQuery();
  const entityManagerDashboardData =
    entityManagerDashboard && entityManagerDashboard?.body ? entityManagerDashboard.body : {};
  const {
    total_approved_bookings,
    total_rejected_reservations,
    total_bookings,
    sales_over_time,
    sales_by_category,
    monthly_revenue,
    peak_heatmap,
    customer_retention_rate,
    repeat_customers,
    total_completed_customers,
  } = entityManagerDashboardData;

  const authUser = useSelector((store) => store.auth.user);
  const navigate = useNavigate();
  // const dispatch = useDispatch();

  const resId = authUser?.entity_id;
  const { data: fetchedResData } = useGetEntityDetailsQuery({ id: resId });

  // useEffect(() => {
  //   if (fetchedResData) {
  //     dispatch(addUserData(fetchedResData?.data));
  //     dispatch(addAmenities(fetchedResData?.data?.amenities));
  //   }
  // }, [fetchedResData]);

  const lineChartData = {
    labels: sales_over_time?.labels || [],
    datasets: [
      {
        label: 'Sales Over Time',
        data: sales_over_time?.data || [],
        borderColor: 'rgba(53,162,235,1)',
        backgroundColor: 'rgba(53,162,235,0.2)',
        fill: true,
      },
    ],
  };

  const barChartData = {
    labels: sales_by_category?.labels || [],
    datasets: [
      {
        label: 'Sales by Category',
        data: sales_by_category?.data || [],
        backgroundColor: 'rgba(255,99,132,0.2)',
        borderColor: 'rgba(255,99,132,1)',
        borderWidth: 1,
      },
    ],
  };

  const monthlyRevenueData = {
    labels: monthly_revenue?.labels || [],
    datasets: [
      {
        label: 'Monthly Revenue',
        data: monthly_revenue?.data || [],
        borderColor: 'rgba(75,192,192,1)',
        backgroundColor: 'rgba(75,192,192,0.2)',
        fill: true,
      },
    ],
  };

  return (
    <>
      <DashboardHeader title="Welcome to Entity Dashboard" />

      {/* Upgrade Button */}
      {/* <div className="flex justify-end mb-4 mt-6 relative right-2 md:right-3 lg:right-5">
        <button
          onClick={() => navigate('/entity-manager/subscriptions')}
          className="bg-primary white-text px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          Upgrade Now
          <span>→</span>
        </button>
      </div> */}

      <div className="flex flex-col px-2 md:px-3 py-2 lg:p-4 mt-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
          <StatsCardDashboard
            icon={<Icon name="StayWhite" alt="Total Bookings" className="w-10 h-10" />}
            title="Total Bookings"
            value={total_bookings}
            iconColor="bg-violet-100 dark:bg-violet-900/30"
            tooltipText="Total historical count of bookings across all statuses."
          />

          <StatsCardDashboard
            icon={<Icon name="CheckmarkWhite" alt="Approved Bookings" className="w-10 h-10" />}
            title="Approved Bookings"
            value={total_approved_bookings}
            trend="up"
            iconColor="bg-emerald-100 dark:bg-emerald-900/30"
            tooltipText="Bookings that have been reviewed and accepted by you."
          />

          <StatsCardDashboard
            icon={<Icon name="Close" alt="Rejected Reservations" className="w-10 h-10" />}
            title="Rejected Reservations"
            value={total_rejected_reservations}
            trend="down"
            iconColor="bg-rose-100 dark:bg-rose-900/30"
            tooltipText="Booking requests that you declined."
          />

          <StatsCardDashboard
            icon={<Icon name="CoinsWhite" alt="Total Revenue" className="w-10 h-10" />}
            title="Total Revenue (30 days)"
            value={monthly_revenue?.total_revenue || '$0'}
            trend="up"
            iconColor="bg-indigo-100 dark:bg-indigo-900/30"
            tooltipText="Gross revenue collected from completed bookings over the last 30 days."
          />
        </div>
      </div>

      {/* Customer Insights */}
      <div className="px-2 md:px-3 lg:px-4 mb-4">
        <h2 className="text-gray text-lg font-semibold mb-4">Customer Insights & Retention</h2>
        <TooltipProvider>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card decoration="top" decorationColor="indigo" className="shadow-md rounded-lg">
              <div className="flex items-center gap-1.5">
                <Text>Customer Retention Rate</Text>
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
                    Percentage of unique customers who have booked with you more than once.
                  </TooltipContent>
                </Tooltip>
              </div>
              <Metric>
                {customer_retention_rate !== undefined ? customer_retention_rate : 0}%
              </Metric>
              <Flex className="mt-4">
                <Text>{repeat_customers || 0} Repeat Customers</Text>
                <Text>{total_completed_customers || 0} Total Customers</Text>
              </Flex>
              <ProgressBar value={customer_retention_rate || 0} color="indigo" className="mt-2" />
            </Card>

            <Card decoration="top" decorationColor="emerald" className="shadow-md rounded-lg">
              <div className="flex items-center gap-1.5">
                <Text>Peak Booking Times</Text>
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
                    A heatmap view identifying the busiest days of the week and hours of the day
                    based on completed bookings.
                  </TooltipContent>
                </Tooltip>
              </div>
              <Metric>Analytics Ready</Metric>
              <Text className="mt-4 text-gray-500">
                Based on {peak_heatmap?.length || 0} hour-day frequency records, your full timezone
                heatmap will be displayed here.
              </Text>
            </Card>
          </div>
        </TooltipProvider>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-start px-2 md:px-3 py-2 lg:p-4">
        {/* Monthly Revenue */}
        <div className="white-bg p-4 rounded-lg shadow-md">
          <h2 className="text-gray text-lg font-semibold mb-4">Monthly Revenue</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Line
              data={monthlyRevenueData}
              options={{ responsive: true, maintainAspectRatio: false }}
            />
          </div>
        </div>

        {/* Sales by Category */}
        <div className="white-bg p-4 rounded-lg shadow-md">
          <h2 className="text-gray text-lg font-semibold mb-4">Sales by Category</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      {/* Sales Over Time */}
      <div className="white-bg p-4 rounded-lg shadow-md my-6 mx-2 md:mx-4">
        <h2 className="text-gray text-lg font-semibold mb-4">Sales Over Time</h2>
        <div className="relative w-full h-72 min-h-[300px]">
          <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
      </div>
    </>
  );
}

export default Dashboard_UI;
