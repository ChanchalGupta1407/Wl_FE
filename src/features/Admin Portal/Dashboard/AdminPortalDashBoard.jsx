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

const dummyLineData = [
  { date: "01/01", visitors: 120 },
  { date: "02/01", visitors: 200 },
  { date: "03/01", visitors: 300 },
  { date: "04/01", visitors: 150 },
  { date: "05/01", visitors: 400 },
];

const dummyBarData = [
  { name: "Jan", restaurants: 10 },
  { name: "Feb", restaurants: 15 },
  { name: "Mar", restaurants: 20 },
  { name: "Apr", restaurants: 30 },
  { name: "May", restaurants: 25 },
];

const dummyPieData = [
  { name: "Active", value: 75 },
  { name: "Deactive", value: 25 },
];

const fetchReservationsByTime = () => {
  return [
    { time: "09:00 AM", reservations: 30 },
    { time: "10:00 AM", reservations: 50 },
    { time: "11:00 AM", reservations: 75 },
    { time: "12:00 PM", reservations: 120 },
    { time: "01:00 PM", reservations: 100 },
    { time: "02:00 PM", reservations: 80 },
    { time: "03:00 PM", reservations: 60 },
    { time: "04:00 PM", reservations: 40 },
    { time: "05:00 PM", reservations: 90 },
  ];
};

const COLORS = ["#00C49F", "#FF8042"];

function AdminPortalDashboard() {
  const {data: dashboard, isLoading} = useGetDashBoardDataQuery();
  const dashboardData = dashboard && dashboard.body ? dashboard.body : {};
  const [reservationData, setReservationData] = useState([]);
  const {
    active_restaurants,
    deactive_restaurants,
    total_customers_visited,
    total_reservations,
    total_restaurants_onboarded,
    total_visitors_today,
  } = dashboardData;

  useEffect(() => {
    // Simulating an API call to fetch reservations by time
    const data = fetchReservationsByTime();
    setReservationData(data);
  }, []);
  if(isLoading) return <Loading/>
  return (
    <>
      <AdminPortalHeader title="Welcome to Admin Portal" />

      {/* Informative Stats Boxes */}
      <div className="flex justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-20 p-4 mt-10">
          {/* Box 1 - Total Customers Visited */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaUsers className="text-5xl text-color" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">{total_customers_visited}</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">
                Total Customers Visited
              </h3>
            </div>
          </div>

          {/* Box 2 - Total Restaurants Onboarded */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaUtensils className="text-5xl text-color" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">{total_restaurants_onboarded}</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">
                Total Restaurants Onboarded
              </h3>
            </div>
          </div>

          {/* Box 3 - Active Restaurants */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaClipboardList className="text-5xl text-color" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">{active_restaurants}</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">
                Active Restaurants
              </h3>
            </div>
          </div>

          {/* Box 4 - Deactive Restaurants */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaClipboardList className="text-5xl text-color" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">{deactive_restaurants}</p>
              <h3 className="text-sm font-bold text-gray-600">
                Deactive Restaurants
              </h3>
            </div>
          </div>

          {/* Box 5 - Total Visitors Today */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <div className="flex flex-row gap-10 items-center mt-3 ">
            <FaCalendarAlt className="text-5xl text-color " />
            <p className="text-3xl shadow-md font-bold text-gray-800">{total_visitors_today}</p>
            </div>

            <div className="w-full text-center">
              <h3 className="text-md font-bold text-black mt-2">
                Total Visitors Today
              </h3>
            </div>
          </div>

          {/* Box 6 - Total Reservations */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaDatabase className="text-5xl text-color" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">{total_reservations}</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">
                Total Reservations
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Graphs Container */}
      {/* Graphs Container */}
      <div className="mt-10 p-4 m-14 ml-32">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Statistics Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Line Chart - Visitors by Date */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">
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

          {/* Bar Chart - Restaurant Growth */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">
              Entity Growth
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={dummyBarData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="restaurants" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart - Active vs Deactive Restaurants */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">
              Active vs Deactive Restaurants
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
            <h3 className="text-lg font-medium text-gray-800 mb-4">
              Reservations by Time
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={reservationData}>
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="reservations"
                  stroke="#82ca9d"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminPortalDashboard;
