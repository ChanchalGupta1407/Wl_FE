import React, { useEffect, useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import {
  FaClipboardList,
  FaUtensils,
  FaUser,
  FaDatabase,
  FaUsers,
  FaCalendarAlt,
} from "react-icons/fa";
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
} from "recharts";
import { useGetDashBoardDataQuery } from "../../../services/AdminPortal/Dashboard/apiDashBoard";
import Loading from "../../../components/Loading";
import StatCardAdmin from "../../../components/StatCardAdmin";

const dummyLineData = [
  { date: "01/01", visitors: 120 },
  { date: "02/01", visitors: 200 },
  { date: "03/01", visitors: 300 },
  { date: "04/01", visitors: 150 },
  { date: "05/01", visitors: 400 },
];

const dummyBarData = [
  { name: "Jan", entities: 10 },
  { name: "Feb", entities: 15 },
  { name: "Mar", entities: 20 },
  { name: "Apr", entities: 30 },
  { name: "May", entities: 25 },
];

const dummyPieData = [
  { name: "Active", value: 75 },
  { name: "Deactive", value: 25 },
];

const fetchBookingsByTime = () => {
  return [
    { time: "09:00 AM", bookings: 30 },
    { time: "10:00 AM", bookings: 50 },
    { time: "11:00 AM", bookings: 75 },
    { time: "12:00 PM", bookings: 120 },
    { time: "01:00 PM", bookings: 100 },
    { time: "02:00 PM", bookings: 80 },
    { time: "03:00 PM", bookings: 60 },
    { time: "04:00 PM", bookings: 40 },
    { time: "05:00 PM", bookings: 90 },
  ];
};

const COLORS = ["#00C49F", "#FF8042"];

function AdminPortalDashboard() {
  const { data: dashboard, isLoading } = useGetDashBoardDataQuery();
  const dashboardData = dashboard && dashboard.body ? dashboard.body : {};
  const [bookingData, setBookingData] = useState([]);
  const {
    active_entitys,
    deactive_entitys,
    total_customers_visited,
    total_bookings,
    total_entitys_onboarded,
    total_visitors_today,
  } = dashboardData;

  useEffect(() => {
    // Simulating an API call to fetch bookings by time
    const data = fetchBookingsByTime();
    setBookingData(data);
  }, []);
  if (isLoading) return <Loading />;

  const stats = [
    {
      icon: <FaUsers className="h-5 w-5 text-[#4361ee]" />,
      value: total_customers_visited,
      label: "Total Customers Visited",
      accentColor: "bg-[#4361ee]",
    },
    {
      icon: <FaUtensils className="h-5 w-5 text-[#0ea5e9]" />,
      value: total_entitys_onboarded,
      label: "Total Entities Onboarded",
      accentColor: "bg-[#0ea5e9]",
    },
    {
      icon: <FaClipboardList className="h-5 w-5 text-[#8b5cf6]" />,
      value: active_entitys,
      label: "Active Entities",
      accentColor: "bg-[#8b5cf6]",
    },
    {
      icon: <FaClipboardList className="h-5 w-5 text-[#ec4899]" />,
      value: deactive_entitys,
      label: "Deactive Entities",
      accentColor: "bg-[#ec4899]",
    },
    {
      icon: <FaCalendarAlt className="h-5 w-5 text-[#f97316]" />,
      value: total_visitors_today,
      label: "Total Visitors Today",
      accentColor: "bg-[#f97316]",
    },
    {
      icon: <FaDatabase className="h-5 w-5 text-[#10b981]" />,
      value: total_bookings,
      label: "Total Bookings",
      accentColor: "bg-[#10b981]",
    },
  ];

  return (
    <>
      <AdminPortalHeader title="Welcome to Admin Portal" />
      <div className="px-2 py-4 lg:p-6">
        {/* Informative Stats Boxes */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <StatCardAdmin
              key={index}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
              accentColor={stat.accentColor}
              animation={index % 2 === 0 ? "fade" : "pulse"}
              className="transform transition-all duration-300 hover:-translate-y-1"
            />
          ))}
        </div>

        {/* Graphs Container */}
        {/* Graphs Container */}
        <div className="mt-10">
          <h2 className="md:text-xl text-center md:text-left font-semibold text-gray-800 mb-4">
            Statistics Overview
          </h2>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-baseline">
            {/* Line Chart - Visitors by Date */}
            <div className="bg-white shadow-md rounded-lg p-4">
              <h3 className="md:text-lg font-medium text-gray-800 mb-4">
                Visitors by Date
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={dummyLineData}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="visitors"
                    stroke="#8884d8"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Bar Chart - entity Growth */}
            <div className="bg-white shadow-md rounded-lg p-4">
              <h3 className="md:text-lg font-medium text-gray-800 mb-4">
                Entity Growth
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={dummyBarData}>
                  <XAxis dataKey="name" />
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
                  <Pie data={dummyPieData} dataKey="value" outerRadius={80}>
                    {dummyPieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Placeholder for another chart */}
            <div className="bg-white shadow-md rounded-lg p-4">
              <h3 className="md:text-lg font-medium text-gray-800 mb-4">
                Bookings by Time
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={bookingData}>
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="bookings"
                    stroke="#82ca9d"
                    strokeWidth={2}
                  />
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
