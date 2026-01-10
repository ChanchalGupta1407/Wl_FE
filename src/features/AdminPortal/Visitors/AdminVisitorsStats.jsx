import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart as RechartsPie,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from 'recharts';
import { FaChevronDown } from 'react-icons/fa';

import { GoDotFill } from 'react-icons/go';
import { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import { FaCircleUser, FaUserSecret } from 'react-icons/fa6';
import { useGetVisitorAnalyticsQuery } from '@/store/services/adminApi';
import Loading from '../../../components/Loading';

function AdminVisitorsStats() {
  const [selectedCountry, setSelectedCountry] = useState('India');
  const [selectedDays, setSelectedDays] = useState('7');
  const title = 'text-black font-semibold inline-flex';
  const handleCountryChange = (e) => setSelectedCountry(e.target.value);
  const handleDaysChange = (e) => setSelectedDays(e.target.value);

  const {
    data: analyticsData,
    isLoading,
    error,
  } = useGetVisitorAnalyticsQuery({
    country: selectedCountry,
    days: selectedDays,
  });

const {
  allTimeVisitors = 0,
  todayVisitors = 0,
  totalVisitors = 0,
  visitorsByDate = [],
  activeUsers = 0,
  byCategoryData = [],
  popularActivityData = [],
  trendOfActiveUsers = [],
  mostActiveUsersData = [],
  realTimeUsersData = [],
} = analyticsData?.body || {};



  const CountryOptions = [
    { value: 'India', label: 'India' },
    { value: 'All', label: 'All' },
  ];
  const DaysOptions = [
    { value: '7', label: '7 Days' },
    { value: '30', label: '30Days' },
  ];
  const COLORS = ['#4db460', '#285aff', '#ff5328'];
  const renderCustomLegend = (item, color) => {
    return (
      <div className="gap-1 mt-2">
        {data.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: { color } }}></div>
            <span className="text-black font-semibold">{item}</span>
          </div>
        ))}
      </div>
    );
  };
  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
    index,
  }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (isLoading) return <Loading />;
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        Error loading visitor analytics.
      </div>
    );

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Visitor Analytics" />
      <div className="px-2 py-4 md:p-6">
        <div className="flex items-center justify-center md:justify-end gap-4 pb-4 pr-3">
          <div className="relative inline-block md:flex md:justify-center md:items-center md:gap-2">
            <label className="md:font-bold text-gray-600 mx-0 ml-2">By Country</label>
            <div className="flex items-center pr-2 md:pr-4">
              <select
                value={selectedCountry}
                onChange={handleCountryChange}
                className="border border-gray-300 px-6 py-1 lg:py-2 rounded-md shadow-md bg-white text-gray-700 hover:border-teal-300 appearance-none pr-9"
              >
                {CountryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <FaChevronDown className="-ml-6 pointer-events-none text-gray-500 text-xs" />
            </div>
          </div>
          <div className="relative inline-block md:flex md:justify-center md:items-center md:gap-2">
            <label className="md:font-bold text-gray-600 mx-2">By Days</label>
            <div className="flex items-center">
              <select
                value={selectedDays}
                onChange={handleDaysChange}
                className="border border-gray-300 px-4 py-1 lg:py-2 rounded-md shadow-md bg-white text-gray-700 hover:border-teal-300 appearance-none pr-8"
              >
                {DaysOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <FaChevronDown className="-ml-6 pointer-events-none text-gray-500 text-xs" />
            </div>
          </div>
        </div>

        <div className="grid flex-col gap-4 w-full h-full">
          <div className="md:flex md:gap-4 ">
            {/* <div className="px-2 bg-white shadow-lg rounded-lg border border-gray-300 hover:border-teal-300">
              <div className="text-black font-semibold mt-2 inline-flex">
                <GoDotFill
                  style={{ color: "#06ce4f", width: "30px", height: "25px" }}
                />
                ACTIVE USERS
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <RadialBarChart
                  innerRadius="60%"
                  outerRadius="90%"
                  data={activeUsersData}
                  startAngle={180}
                  endAngle={-180}
                >
                  <RadialBar minAngle={15} dataKey="value" fill="#46c159" />
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{
                      fontSize: "24px",
                      fontWeight: "bold",
                      fill: "#000",
                    }}
                  >
                    {activeUsersData[0].value}K
                  </text>
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white px-2 shadow-lg rounded-md  border border-gray-300 hover:border-teal-300">
              <div className="text-black font-semibold mt-2 inline-flex">
                <GoDotFill
                  style={{ color: "#f4e617", width: "30px", height: "25px" }}
                />
                TOTAL VISITORS
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <RadialBarChart
                  innerRadius="60%"
                  outerRadius="90%"
                  data={totalVisitorsData}
                  startAngle={180}
                  endAngle={-180}
                >
                  <RadialBar minAngle={15} dataKey="value" fill="#FFBB28" />

                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{
                      fontSize: "24px",
                      fontWeight: "bold",
                      fill: "#000",
                    }}
                  >
                    {totalVisitorsData[0].value}
                  </text>
                </RadialBarChart>
              </ResponsiveContainer>
            </div> */}
            <div className="flex flex-col gap-4 max-w-md w-full">
              <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                <div className="text-green-500 mb-2">
                  <FaCircleUser className="h-5 w-5 mb-1 mx-auto" />
                  <h3 className="text-sm uppercase font-semibold tracking-wider text-slate-600">
                    ACTIVE USERS
                  </h3>
                </div>
                <div className="text-center mt-2">
                  <div className="relative inline-flex">
                    <div className="w-32 h-32 rounded-full bg-green-100 flex items-center justify-center">
                      <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center">
                        <span className="text-3xl font-bold text-green-500">{activeUsers}K</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                <div className="text-yellow-500 mb-2">
                  <FaUserSecret className="h-5 w-5 mb-1 mx-auto" />
                  <h3 className="text-sm uppercase font-semibold tracking-wider text-slate-600">
                    TOTAL VISITORS
                  </h3>
                </div>
                <div className="text-center mt-2">
                  <div className="relative inline-flex">
                    <div className="w-32 h-32 rounded-full bg-yellow-100 flex items-center justify-center">
                      <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center">
                        <span className="text-3xl font-bold text-yellow-500">{totalVisitors}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* <div className="bg-white flex flex-col shadow-lg px-2 rounded-md  border border-gray-300 hover:border-teal-300">
              <div className="text-black font-semibold mt-2 inline-flex">
                <GoDotFill
                  style={{ color: "green", width: "30px", height: "25px" }}
                />
                BY CATEGORY
              </div>
              <div>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={byCategoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="70%"
                      cy="50%"
                      labelLine={false}
                      label={renderCustomizedLabel}
                      innerRadius={50}
                      outerRadius={125}
                      fill="#392ff3"
                      paddingAngle={1}
                    >
                      {byCategoryData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend
                      layout=""
                      verticalAlign="bottom"
                      align="left"
                      iconType="circle"
                      formatter={(value) => (
                        <span className="text-black font-semibold">
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div> */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-100 h-full w-full">
              <div className="flex items-center mb-4">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                <h3 className="text-sm uppercase font-semibold tracking-wider text-slate-600">
                  BY CATEGORY
                </h3>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={byCategoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {byCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
              <div className="mt-4">
                {byCategoryData.map((item, index) => (
                  <div key={index} className="flex items-center mb-2">
                    <div
                      className={`w-3 h-3 rounded-full mr-2`}
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-slate-600">{item.name}</span>
                    <span className="text-sm ml-auto font-medium">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-md shadow-lg p-6 flex flex-col gap-3">
              <div className={title}>
                <GoDotFill style={{ color: '#0606CE', width: '30px', height: '25px' }} />
                USER ACTIVITY
              </div>
              <div>
                <ResponsiveContainer width="95%" height={250}>
                  <LineChart data={popularActivityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="value" stroke="#ff7300" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white rounded-md shadow-lg p-6 flex flex-col gap-3">
              <div className={title}>
                <GoDotFill style={{ color: '#FF0FCB', width: '30px', height: '25px' }} />
                TRENDS OF ACTIVE USERS
              </div>
              <div>
                <ResponsiveContainer width="95%" height={250}>
                  <LineChart data={trendOfActiveUsers}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="linear"
                      dataKey="activeUsers"
                      stroke="#ff7300"
                      name="Active Users"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  {/* USER ACTIVITY */}
  <div className="bg-white rounded-md shadow-lg p-6 flex flex-col gap-3">
    <div className={title}>
      <GoDotFill style={{ color: '#0606CE', width: '30px', height: '25px' }} />
      USER ACTIVITY
    </div>

    <ResponsiveContainer width="95%" height={250}>
      <LineChart data={popularActivityData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="value" stroke="#ff7300" />
      </LineChart>
    </ResponsiveContainer>
  </div>

  {/* TRENDS OF ACTIVE USERS */}
  <div className="bg-white rounded-md shadow-lg p-6 flex flex-col gap-3">
    <div className={title}>
      <GoDotFill style={{ color: '#FF0FCB', width: '30px', height: '25px' }} />
      TRENDS OF ACTIVE USERS
    </div>

    <ResponsiveContainer width="95%" height={250}>
      <LineChart data={trendOfActiveUsers}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="linear" dataKey="activeUsers" stroke="#ff7300" />
      </LineChart>
    </ResponsiveContainer>
  </div>
</div>

{/* 🔥 VISITORS BY DATE (ADD HERE) */}
<div className="mt-4">
  <div className="bg-white rounded-md shadow-lg p-6 flex flex-col gap-3">
    <div className={title}>
      <GoDotFill style={{ color: '#06ce4f', width: '30px', height: '25px' }} />
      VISITORS BY DATE
    </div>

    <ResponsiveContainer width="95%" height={250}>
      <LineChart data={visitorsByDate}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="visitors"
          stroke="#06ce4f"
          strokeWidth={2}
          dot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
</div>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              {' '}
              <div className="flex items-center mb-2">
                <div className="w-2 h-2 rounded-full bg-orange-500 mr-2"></div>
                <h3 className="text-sm uppercase font-semibold tracking-wider text-slate-600">
                  REAL TIME OVERVIEW
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-md shadow-lg border border-slate-100 h-full">
                  <div className="flex flex-col items-center justify-center text-center">
                    <h3 className="text-sm text-slate-500 mb-2">Users in last 30 min</h3>
                    <p className="text-2xl font-bold text-slate-800">10</p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-md shadow-lg border border-slate-100 h-full">
                  <div className="flex flex-col items-center justify-center text-center">
                    <h3 className="text-sm text-slate-500 mb-2">Users in last 30 min</h3>
                    <p className="text-2xl font-bold text-slate-800">N/A</p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-md shadow-lg border border-slate-100 h-full">
                  <div className="flex flex-col items-center justify-center text-center">
                    <h3 className="text-sm text-slate-500 mb-2">Users per min</h3>
                    <p className="text-2xl font-bold text-slate-800">N/A</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-md shadow-lg p-6 flex flex-col gap-3">
              <div className={title}>
                <GoDotFill style={{ color: '#0AB3DE', width: '30px', height: '25px' }} />
                ACQUISITION CHANNELS
              </div>
              <ResponsiveContainer width="95%" height={180}>
                <BarChart data={mostActiveUsersData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="source" type="category" />
                  <Tooltip />
                  <Bar dataKey="activeUsers" fill="#0AB3DE" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-md shadow-lg p-6 flex flex-col gap-3">
              <div className={title}>
                <GoDotFill style={{ color: '#0AB3DE', width: '30px', height: '25px' }} />
                REAL TIME USERS BY COUNTRY
              </div>
              <ResponsiveContainer width="95%" height={180}>
                <BarChart data={realTimeUsersData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0AB3DE" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* 
            <div className="bg-white h-[40%] rounded-md shadow-lg p-2  border border-gray-300 hover:border-teal-300">
              <div className={title}>
                <GoDotFill
                  style={{ color: "#FF6207", width: "30px", height: "25px" }}
                />
                REAL TIME OVERVIEW
              </div>
              <div className="flex flex-row items-center justify-between p-7">
                <div className="h-[89px] lg:w-[218px] flex flex-col p-3 justify-between items-center shadow-lg border border-gray-300 hover:border-teal-300">
                  <div className="font-semibold"> Users in last 30 min</div>
                  <div className="font-bold"> 10</div>
                </div>
                <div className="h-[89px] lg:w-[218px] flex flex-col p-3 justify-between items-center shadow-lg border border-gray-300 hover:border-teal-300">
                  <div className="font-semibold"> Users in last 30 min</div>
                  <div className="font-bold"> N/A</div>
                </div>
                <div className="h-[89px] lg:w-[218px] flex flex-col p-3 justify-between items-center shadow-lg border border-gray-300 hover:border-teal-300">
                  <div className="font-semibold"> Users per min</div>
                  <div className="font-bold"> N/A</div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminVisitorsStats;
