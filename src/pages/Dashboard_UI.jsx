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
  Filler,
} from 'chart.js';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useGetEntityDetailsQuery } from '@/store/services/entityManagerApi';
import { useGetDashBoardDataEntityManagerQuery } from '@/store/services/entityManagerApi';
import DashboardHeader from '../components/DashboardHeader';
import StatsCardDashboard from '../components/StatsCardDashboard';
import Icon from '../components/Icon/Icon';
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
  Filler,
);

function Dashboard_UI() {
  const { data: entityManagerDashboard } = useGetDashBoardDataEntityManagerQuery();
  const entityManagerDashboardData =
    entityManagerDashboard && entityManagerDashboard?.body ? entityManagerDashboard.body : {};
  const {
    total_approved_bookings,
    total_cancelled_bookings,
    total_bookings,
    ongoing_bookings,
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

  const resId = authUser?.entity_id;
  const { data: fetchedResData } = useGetEntityDetailsQuery({ id: resId });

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

  const formatRevenue = (val) => (val != null ? `₹${Number(val).toLocaleString('en-IN')}` : '₹0');

  const currencyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.dataset.label || '';
            const val = context.parsed.y;
            return `${label ? `${label}: ` : ''}₹${val != null ? Number(val).toLocaleString('en-IN') : 0}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `₹${Number(value).toLocaleString('en-IN')}`,
        },
      },
    },
  };

  return (
    <>
      <DashboardHeader title="Welcome to Entity Dashboard" />

      <div className="flex flex-col p-2 md:px-4 md:py-4 mt-4 pb-5 lg:pb-4" id="tour-stats">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatsCardDashboard
            icon={<Icon name="StayWhite" alt="Total Bookings" className="w-6 h-6 md:w-8 md:h-8" />}
            iconColor="bg-violet-100 dark:bg-violet-900/30"
            title="Total Bookings"
            value={total_bookings}
            tooltipText="Total historical count of bookings across all statuses."
          />

          <StatsCardDashboard
            icon={<Icon name="CheckmarkWhite" alt="Confirmed (Upcoming)" className="w-6 h-6 md:w-8 md:h-8" />}
            iconColor="bg-emerald-100 dark:bg-emerald-900/30"
            title="Confirmed (Upcoming)"
            value={total_approved_bookings}
            trend="up"
            tooltipText="Accepted bookings that are scheduled and upcoming."
          />

          <StatsCardDashboard
            icon={<Icon name="StayWhite" alt="Active Bookings" className="w-6 h-6 md:w-8 md:h-8" />}
            iconColor="bg-blue-100 dark:bg-blue-900/30"
            title="Active Bookings"
            value={ongoing_bookings || 0}
            trend="up"
            tooltipText="Bookings currently confirmed and in-session or about to begin."
          />

          <StatsCardDashboard
            icon={<Icon name="Close" alt="Cancelled Bookings" className="w-6 h-6 md:w-8 md:h-8" />}
            iconColor="bg-rose-100 dark:bg-rose-900/30"
            title="Cancelled Bookings"
            value={total_cancelled_bookings}
            trend="down"
            tooltipText="Bookings that were cancelled by the guest or your team."
          />

          <StatsCardDashboard
            icon={<Icon name="CoinsWhite" alt="Total Revenue" className="w-6 h-6 md:w-8 md:h-8" />}
            iconColor="bg-indigo-100 dark:bg-indigo-900/30"
            title="Total Revenue (30 days)"
            value={formatRevenue(monthly_revenue?.total_revenue)}
            trend="up"
            tooltipText="Gross revenue collected from completed bookings over the last 30 days."
          />
        </div>
      </div>

      {/* Customer Insights */}
      <div className="px-4 md:px-4 lg:px-4 mb-4" id="tour-insights">
        <h2 className="text-gray-600 text-lg md:text-xl font-semibold mb-4">Customer Insights & Retention</h2>
        <TooltipProvider>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card decoration="top" decorationColor="indigo" className="shadow-md rounded-lg">
              <div className="flex items-center text-xs md:text-sm gap-1.5">
                <Text>Customer Retention Rate</Text>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                      onClick={(e) => e.preventDefault()}
                    >
                      <Icon name="Information" className="w-4 h-4 md:w-5 md:h-5" />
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
              <Flex className="mt-4 text-xs md:text-sm">
                <Text>{repeat_customers || 0} Repeat Customers</Text>
                <Text>{total_completed_customers || 0} Total Customers</Text>
              </Flex>
              <ProgressBar value={customer_retention_rate || 0} color="indigo" className="mt-2" />
            </Card>

            <Card decoration="top" decorationColor="emerald" className="shadow-md rounded-lg">
              <div className="flex items-center text-xs md:text-sm gap-1.5">
                <Text>Peak Booking Times</Text>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                      onClick={(e) => e.preventDefault()}
                    >
                      <Icon name="Information" className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[250px] text-center p-2 text-xs">
                    A heatmap view identifying the busiest days of the week and hours of the day
                    based on completed bookings.
                  </TooltipContent>
                </Tooltip>
              </div>
              <Metric className='text-xs md:text-sm font-medium'>Analytics Ready</Metric>
              <Text className="mt-4 text-gray-500 text-xs md:text-sm">
                Based on {peak_heatmap?.length || 0} hour-day frequency records, your full timezone
                heatmap will be displayed here.
              </Text>
            </Card>
          </div>
        </TooltipProvider>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start p-4 md:px-4 md:py-4 mb-4" id="tour-charts">
        {/* Monthly Revenue */}
        <div className="bg-white p-4 rounded-lg shadow-md w-full">
          <h2 className="text-gray-600 text-lg md:text-xl font-semibold mb-4">Monthly Revenue</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Line
              data={monthlyRevenueData}
              options={currencyChartOptions}
            />
          </div>
        </div>

        {/* Sales by Category */}
        <div className="bg-white p-4 rounded-lg shadow-md w-full">
          <h2 className="text-gray-600 text-lg md:text-xl font-semibold mb-4">Sales by Category</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Bar data={barChartData} options={currencyChartOptions} />
          </div>
        </div>

        {/* Sales Over Time */}
        <div className="bg-white p-4 rounded-lg shadow-md w-full md:col-span-2 lg:col-span-1">
          <h2 className="text-gray-600 text-lg md:text-xl font-semibold mb-4">Sales Over Time</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Line data={lineChartData} options={currencyChartOptions} />
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard_UI;