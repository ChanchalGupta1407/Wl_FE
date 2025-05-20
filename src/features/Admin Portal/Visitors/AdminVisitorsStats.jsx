import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";
import { GoDotFill } from "react-icons/go";
import { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";

function AdminVisitorsStats() {
  const [selectedCountry, setSelectedCountry] = useState("India");
  const [selectedDays, setSelectedDays] = useState("7");
  const title = "text-black font-semibold inline-flex";
  const handleCountryChange = (e) => setSelectedCountry(e.target.value);
  const handleDaysChange = (e) => setSelectedDays(e.target.value);

  const activeUsersData = [{ name: "ACTIVE USERS", value: 100 }];
  const totalVisitorsData = [{ name: "TOTAL VISITORS", value: 666 }];

  const byCategoryData = [
    { name: "Working Professional", value: 40 },
    { name: "Entity Owner", value: 30 },
    { name: "Referral Partner", value: 30 },
  ];
  const popularActivityData = [
    { name: "Dec 1", total: 8, extra: 4 },
    { name: "Dec 5", total: 10, extra: 6 },
    { name: "Dec 10", total: 6, extra: 3 },
    { name: "Dec 15", total: 12, extra: 8 },
    { name: "Dec 20", total: 4, extra: 2 },
  ];
  const trendOfActiveUsers = [
    { date: "Dec 13", current: 10, previous: 5 },
    { date: "Dec 14", current: 8, previous: 6 },
    { date: "Dec 15", current: 12, previous: 8 },
    { date: "Dec 16", current: 6, previous: 10 },
    { date: "Dec 17", current: 9, previous: 7 },
  ];
  const mostActiveUsersData = [
    { name: "Ravi", hours: 5 },
    { name: "Pavan", hours: 2 },
    { name: "Mitali", hours: 1 },
  ];
  const realTimeUsersData = [
    { name: "INDIA", value: 60 },
    { name: "AUS", value: 30 },
    { name: "USA", value: 10 },
  ];
  const CountryOptions = [
    { value: "India", label: "India" },
    { value: "All", label: "All" },
  ];
  const DaysOptions = [
    { value: "7", label: "7 Days" },
    { value: "30", label: "30Days" },
  ];
  const COLORS = ["#4db460", "#285aff", "#ff5328"];
  const renderCustomLegend = (item, color) => {
    return (
      <div className="gap-1 mt-2">
        {data.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: { color } }}
            ></div>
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
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };
  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Visitor Analytics" />
      <div className="p-6">
        <div className="flex items-center justify-center gap-4">
          <div className="">
            <label className="font-bold text-gray-600 mx-2">By Country</label>
            <select
              value={selectedCountry}
              onChange={handleCountryChange}
              className="border border-gray-300 px-6 py-2 rounded-md shadow-md bg-white text-gray-700 hover:border-teal-300"
            >
              {CountryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="">
            <label className="font-bold text-gray-600 mx-2">By Days</label>
            <select
              value={selectedDays}
              onChange={handleDaysChange}
              className="border border-gray-300 px-4 py-2 rounded-md shadow-md bg-white text-gray-700 hover:border-teal-300"
            >
              {DaysOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 w-full h-full">
          <div className="grid grid-cols-1 gap-5 mt-3 md:grid-cols-3">
            <div className="px-2 bg-white shadow-lg rounded-lg border border-gray-300 hover:border-teal-300">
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
            </div>
            <div className="bg-white flex flex-col shadow-lg px-2 rounded-md  border border-gray-300 hover:border-teal-300">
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
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[60%_40%] gap-4">
            <div className="flex flex-col gap-y-6 p-1">
              <div className="bg-white shadow-lg rounded-md h-[60%] p-2 flex flex-col justify-between  border border-gray-300 hover:border-teal-300">
                <div className={title}>
                  <GoDotFill
                    style={{ color: "#0606CE", width: "30px", height: "25px" }}
                  />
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
                      <Line type="monotone" dataKey="total" stroke="#ff7300" />
                      <Line type="monotone" dataKey="extra" stroke="#387908" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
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
              </div>
            </div>
            <div className="grid grid-rows-[40%_%] px-4 py-1 gap-y-6">
              <div className="bg-white rounded-md shadow-lg p-2 flex flex-col gap-4  border border-gray-300 hover:border-teal-300">
                <div className={title}>
                  <GoDotFill
                    style={{ color: "#0AB3DE", width: "30px", height: "25px" }}
                  />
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
              <div className="bg-white rounded-md shadow-lg p-2 flex flex-col gap-3  border border-gray-300 hover:border-teal-300">
                <div className={title}>
                  <GoDotFill
                    style={{ color: "#FF0FCB", width: "30px", height: "25px" }}
                  />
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
                        dataKey="current"
                        stroke="#ff7300"
                        name="Current Period"
                      />
                      <Line
                        type="linear"
                        dataKey="previous"
                        stroke="#387908"
                        name="Previous Period"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminVisitorsStats;
