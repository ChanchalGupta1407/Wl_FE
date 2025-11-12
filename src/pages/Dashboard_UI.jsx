import React, { useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
} from 'chart.js';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useGetEntityDetailsQuery } from '@/store/services/entityManagerApi';
import { useGetDashBoardDataEntityManagerQuery } from '@/store/services/entityManagerApi';
import DashboardHeader from '../components/DashboardHeader';
import StatsCardDashboard from '../components/StatsCardDashboard';
import { getS3url } from '../utils/Constant';
const S3Url = getS3url();
const TotalBookingsIcon = `https://${S3Url}.s3.ap-south-1.amazonaws.com/TotalBookings.webp`;
const ApprovedBookingsIcon = `https://${S3Url}.s3.ap-south-1.amazonaws.com/ApprovedBooking.webp`;
const RejectedBookingsIcon = `https://${S3Url}.s3.ap-south-1.amazonaws.com/RejectedReservation.webp`;
const RevenueIcon = `https://${S3Url}.s3.ap-south-1.amazonaws.com/TotalRevenue.webp`;

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  Title,
  Tooltip,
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
      <div className="flex justify-end mb-4 mt-6">
        <button
          onClick={() => navigate('/entity_manager/subscriptions')}
          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          Upgrade Now
          <span>→</span>
        </button>
      </div>

      <div className="flex flex-col px-2 md:px-3 py-2 lg:p-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCardDashboard
            icon={<img src={TotalBookingsIcon} alt="Total Bookings" className="w-12 h-12" />}
            title="Total Bookings"
            value={total_bookings}
            iconColor="bg-violet-100 dark:bg-violet-900/30"
          />

          <StatsCardDashboard
            icon={<img src={ApprovedBookingsIcon} alt="Approved Bookings" className="w-12 h-12" />}
            title="Approved Bookings"
            value={total_approved_bookings}
            trend="up"
            iconColor="bg-emerald-100 dark:bg-emerald-900/30"
          />

          <StatsCardDashboard
            icon={
              <img src={RejectedBookingsIcon} alt="Rejected Reservations" className="w-12 h-12" />
            }
            title="Rejected Reservations"
            value={total_rejected_reservations}
            trend="down"
            iconColor="bg-rose-100 dark:bg-rose-900/30"
          />

          <StatsCardDashboard
            icon={<img src={RevenueIcon} alt="Total Revenue" className="w-12 h-12" />}
            title="Total Revenue"
            value={monthly_revenue?.total_revenue || '$0'}
            trend="up"
            iconColor="bg-indigo-100 dark:bg-indigo-900/30"
          />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-start mt-6">
        {/* Monthly Revenue */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-gray-600 text-lg font-semibold mb-4">Monthly Revenue</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Line
              data={monthlyRevenueData}
              options={{ responsive: true, maintainAspectRatio: false }}
            />
          </div>
        </div>

        {/* Sales by Category */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-gray-600 text-lg font-semibold mb-4">Sales by Category</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      {/* Sales Over Time */}
      <div className="bg-white p-4 rounded-lg shadow-md my-6">
        <h2 className="text-gray-600 text-lg font-semibold mb-4">Sales Over Time</h2>
        <div className="relative w-full h-72 min-h-[300px]">
          <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
      </div>
    </>
  );
}

export default Dashboard_UI;
