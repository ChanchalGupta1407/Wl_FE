import React, { useEffect, useState } from 'react';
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
import { getS3url } from '../../../utils/Constant';
const S3Url = getS3url();

const customerVisitedImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/TotalCustomerVisited.webp`;
const entityOnboardedImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/TotalEntityOnboard.webp`;
const activeEntitiesImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/activeEntitypng(1).webp`;
const deactiveEntitiesImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/DeactiveEntity.webp`;
const visitorsTodayImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/TotalVisitorsToday.webp`;
const totalBookingsImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/TotalBookings.webp`;

const COLORS = ['#00C49F', '#FFBB28', '#FF8042', '#0088FE'];

function AdminPortalDashboard() {
  const { data: dashboard, isLoading: isLoadingDashboard } = useGetDashBoardDataAdminQuery();
  const { data: visitorsData, isLoading: isLoadingVisitors } = useGetVisitorsByDateQuery();
  const { data: entityGrowthData, isLoading: isLoadingEntityGrowth } = useGetEntityGrowthQuery();
  const { data: activeDeactiveData, isLoading: isLoadingActiveDeactive } =
    useGetActiveDeactiveEntitiesQuery();
  const { data: bookingsTimeData, isLoading: isLoadingBookingsTime } = useGetBookingsByTimeQuery();

  const dashboardData = dashboard?.body || {};
  const visitorsByDate = visitorsData?.data || [];
  const entityGrowth = entityGrowthData?.data || [];
  const activeDeactiveEntities = activeDeactiveData?.data || [];
  const bookingsByTime = bookingsTimeData?.data || [];

  const {
    active_entity,
    deactive_entity,
    total_customers_visited,
    total_bookings,
    total_entity_onboarded,
    total_visitors_today,
  } = dashboardData;

  if (
    isLoadingDashboard ||
    isLoadingVisitors ||
    isLoadingEntityGrowth ||
    isLoadingActiveDeactive ||
    isLoadingBookingsTime
  )
    return <Loading />;

  const stats = [
    {
      img: customerVisitedImg,
      value: total_customers_visited,
      label: 'Total Customers Visited',
      accentColor: 'bg-[#4361ee]',
    },
    {
      img: entityOnboardedImg,
      value: total_entity_onboarded,
      label: 'Total Entities Onboarded',
      accentColor: 'bg-[#0ea5e9]',
    },
    {
      img: activeEntitiesImg,
      value: active_entity,
      label: 'Active Entities',
      accentColor: 'bg-[#8b5cf6]',
    },
    {
      img: deactiveEntitiesImg,
      value: deactive_entity,
      label: 'Deactive Entities',
      accentColor: 'bg-[#ec4899]',
    },
    {
      img: visitorsTodayImg,
      value: total_visitors_today,
      label: 'Total Visitors Today',
      accentColor: 'bg-[#f97316]',
    },
    {
      img: totalBookingsImg,
      value: total_bookings,
      label: 'Total Bookings',
      accentColor: 'bg-[#10b981]',
    },
  ];

  return (
    <>
      <AdminPortalHeader title="Welcome to AdminPortal" />
      <div className="px-2 py-4 lg:p-6">
        {/* Informative Stats Boxes */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <StatCardAdmin
              key={index}
              img={stat.img}
              value={stat.value}
              label={stat.label}
              accentColor={stat.accentColor}
              animation={index % 2 === 0 ? 'fade' : 'pulse'}
              className="transform transition-all duration-300 hover:-translate-y-1"
            />
          ))}
        </div>

        {/* Graphs Container */}
        <div className="mt-10">
          <h2 className="md:text-xl text-center md:text-left font-semibold text-gray-800 mb-4">
            Statistics Overview
          </h2>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-baseline">
            {/* Line Chart - Visitors by Date */}
            <div className="bg-white shadow-md rounded-lg p-4">
              <h3 className="md:text-lg font-medium text-gray-800 mb-4">Visitors by Date</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={visitorsByDate}>
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="visitors" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart - entity Growth */}
            <div className="bg-white shadow-md rounded-lg p-4">
              <h3 className="md:text-lg font-medium text-gray-800 mb-4">Entity Growth</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={entityGrowth}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="entities" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart - Active vs Deactive entities */}
            <div className="bg-white shadow-md rounded-lg p-4">
              <h3 className="md:text-lg font-medium text-gray-800 mb-4">
                Active vs Deactive Entities
              </h3>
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

            {/* Line Chart - Bookings by Time */}
            <div className="bg-white shadow-md rounded-lg p-4">
              <h3 className="md:text-lg font-medium text-gray-800 mb-4">Bookings by Time</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={bookingsByTime}>
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="bookings" stroke="#82ca9d" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminPortalDashboard;
