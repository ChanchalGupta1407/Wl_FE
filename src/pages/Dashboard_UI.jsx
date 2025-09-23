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
import { useGetEntityDetailsQuery } from '@/services/entityManagerApi';
import { addAmenities, addUserData } from '@/services/EntityManager/Entity/entitySlice';
import { useGetDashBoardDataEntityManagerQuery } from '@/services/entityManagerApi';
import DashboardHeader from '../components/DashboardHeader';
import StatsCardDashboard from '../components/StatsCardDashboard';
import { FaStar } from 'react-icons/fa';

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
  const { data: rmDashboard } = useGetDashBoardDataAdminQuery();
  const rmDashboardData = rmDashboard && rmDashboard.body ? rmDashboard.body : {};
  const { total_approved_bookings, total_rejected_reseravtions, total_bookings } = rmDashboardData;

  const entityStoreData = useSelector((store) => store.entityData.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.entity_id;
  const { data: fetchedResData } = useGetEntityDetailsQuery(resId);

  useEffect(() => {
    if (!entityStoreData || !window.localStorage.getItem('auth')) {
      navigate('/error');
    }
  }, [entityStoreData, navigate]);

  useEffect(() => {
    if (fetchedResData) {
      dispatch(addUserData(fetchedResData?.data));
      dispatch(addAmenities(fetchedResData?.data?.amenities));
    }
  }, [fetchedResData]);

  useEffect(() => {
    if (entityStoreData) {
      window.localStorage.setItem('User_Data', JSON.stringify(entityStoreData));
    }
  }, [entityStoreData]);

  const lineChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Sales Over Time',
        data: [30, 45, 70, 85, 120, 130, 150],
        borderColor: 'rgba(53,162,235,1)',
        backgroundColor: 'rgba(53,162,235,0.2)',
        fill: true,
      },
    ],
  };

  const barChartData = {
    labels: ['Appetizers', 'Main Course', 'Desserts', 'Drinks'],
    datasets: [
      {
        label: 'Sales by Category',
        data: [150, 200, 120, 80],
        backgroundColor: 'rgba(255,99,132,0.2)',
        borderColor: 'rgba(255,99,132,1)',
        borderWidth: 1,
      },
    ],
  };

  const monthlyRevenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Monthly Revenue',
        data: [1200, 1500, 1700, 2000, 2400, 2600, 2800],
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
            title="Total Bookings"
            value={total_bookings}
            iconColor="bg-violet-100 dark:bg-violet-900/30"
          />
          <StatsCardDashboard
            title="Occupied Tables"
            value="0"
            trend="up"
            iconColor="bg-emerald-100 dark:bg-emerald-900/30"
          />
          <StatsCardDashboard
            title="Vacant Tables"
            value="30"
            trend="down"
            iconColor="bg-rose-100 dark:bg-rose-900/30"
          />
          <StatsCardDashboard
            icon={<FaStar className="text-indigo-600" />}
            title="Total Revenue"
            value="$12,500"
            trend="up"
            iconColor="bg-indigo-100 dark:bg-indigo-900/30"
          />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-start mt-6">
        {/* Monthly Revenue */}
        <div className="bg-white p-4 rounded-lg shadow-md relative group overflow-hidden">
          <h2 className="text-gray-600 text-lg font-semibold mb-4">Monthly Revenue</h2>
          <div className="relative w-full h-72 min-h-[300px]">
            <Line
              data={monthlyRevenueData}
              options={{ responsive: true, maintainAspectRatio: false }}
            />
          </div>
        </div>

        {/* Sales by Category */}
        <div className="bg-white p-4 rounded-lg shadow-md relative group overflow-hidden">
          <h2 className="text-gray-600 text-lg font-semibold mb-4">Sales by Category</h2>
          <div className="relative w-full h-72 min-h-[300px] filter blur-sm group-hover:blur-none transition">
            <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-gray-800 text-lg font-semibold bg-white/60 opacity-0 group-hover:opacity-100 transition">
            🚧 Coming Soon
          </div>
        </div>
      </div>

      {/* Sales Over Time */}
      <div className="bg-white p-4 rounded-lg shadow-md my-6 relative group overflow-hidden">
        <h2 className="text-gray-600 text-lg font-semibold mb-4">Sales Over Time</h2>
        <div className="relative w-full h-72 min-h-[300px] filter blur-sm group-hover:blur-none transition">
          <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center text-gray-800 text-lg font-semibold bg-white/60 opacity-0 group-hover:opacity-100 transition">
          🚧 Coming Soon
        </div>
      </div>
    </>
  );
}

export default Dashboard_UI;
