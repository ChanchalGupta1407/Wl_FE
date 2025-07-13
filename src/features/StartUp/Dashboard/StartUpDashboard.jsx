import React from "react";
import { FaUsers } from "react-icons/fa";
import { BsJournalBookmarkFill } from "react-icons/bs";
import { MdAccessTime } from "react-icons/md";
import { MdDateRange } from "react-icons/md";
import { PiChartLine } from "react-icons/pi";
import { RiDashboard3Line } from "react-icons/ri";
import { FaCreditCard } from "react-icons/fa6";
import { Doughnut, Line } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import StartUpHeader from "../../../components/StartUpHeader";
import annotationPlugin from "chartjs-plugin-annotation";
ChartJS.register(annotationPlugin);

ChartJS.register(ArcElement, Tooltip, Legend);

const StartUpDashboard = () => {
  const stats = [
    {
      label: "Total Employees",
      value: 50,
      icon: <FaUsers size={28} />,
    },
    {
      label: "Total Booking",
      value: 500,
      icon: <BsJournalBookmarkFill size={28} />,
    },
    {
      label: "Total Time",
      value: "6 Hrs",
      icon: <MdAccessTime size={28} />,
    },
    {
      label: "Daily Booking",
      value: 100,
      icon: <MdDateRange size={28} />,
    },
  ];

  const infoCards = [
    {
      label: "Daily Booking",
      value: 100,
      icon: <MdDateRange size={28} />,
    },
    {
      label: "Live Booking Tracker",
      value: "Booking Status",
      icon: <PiChartLine size={28} />,
    },
    {
      label: "Credit Usage Overview",
      value: "Track how much of the allocated credits are used",
      icon: <FaCreditCard size={28} />,
    },
  ];

  const doughnutData = {
    labels: [
      "Total Booking",
      "Credit Usage Overview",
      "Total Employees",
      "Daily Booking",
      "Live Booking tracker",
      "Total Time",
    ],
    datasets: [
      {
        label: "Analytics",
        data: [25, 20, 20, 10, 15, 15],
        backgroundColor: [
          "#047E5B",
          "#8884D8",
          "#FEF9C3",
          "#FF8F6B",
          "#DCFCE7",
          "#7AC7FF",
        ],
        borderWidth: 1,
      },
    ],
  };
  const lineData = {
    labels: [
      "10am",
      "11am",
      "12am",
      "01am",
      "02am",
      "03am",
      "04am",
      "05am",
      "06am",
      "07am",
    ],
    datasets: [
      {
        label: "Seat",
        data: [54, 30, 56, 34, 25, 50, 13, 32, 68, 50],
        fill: true,
        borderColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(
            0,
            0,
            context.chart.width,
            0
          );
          gradient.addColorStop(0, "#04865F");
          gradient.addColorStop(1, "#FF8F6B");
          return gradient;
        },
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, "rgba(75, 255, 165, 0.3)");
          gradient.addColorStop(1, "rgba(75, 255, 165, 0)");
          return gradient;
        },
        tension: 0.4,
        pointBackgroundColor: "#B19BFF",
        pointBorderColor: "#fff",
        pointRadius: 5,
        pointHitRadius: 10,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        left: 0,
        right: 0,
      },
    },
    elements: {
      line: {
        borderJoinStyle: "round",
      },
      point: {
        radius: 5,
        hoverRadius: 7,
        hitRadius: 10,
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        intersect: false,
        mode: "index",
        callbacks: {
          label: (ctx) => `Seat ${ctx.raw.toLocaleString()}`,
        },
        backgroundColor: "#1E1B4B",
        titleColor: "#fff",
        bodyColor: "#fff",
        titleFont: { weight: "normal" },
      },
      annotation: {
        annotations: {
          cursorLine: {
            type: "line",
            scaleID: "x",
            value: "03am",
            borderColor: "#B19BFF",
            borderWidth: 1,
            borderDash: [4, 4],
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          stepSize: 20,
          color: "#999",
          padding: 10,
        },
        grid: {
          color: "#f3f4f6",
          drawTicks: false,
        },
      },
      x: {
        grid: { display: false },
        ticks: {
          color: "#999",
          padding: 13,
        },
        offset: true,
      },
    },
  };

  return (
    <div className="">
      <StartUpHeader title="Dashboard" />
      <div className="pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 mx-4">
          {stats.map((item, idx) => (
            <div
              key={idx}
              className="bg-white shadow-md rounded-lg p-5 flex  justify-between  border border-gray-300"
            >
              <div className="text-center">
                <p className="text-base  ml-10 font-medium">{item.label}</p>
                <h2 className="text-lg  mt-1 ml-10">{item.value}</h2>
              </div>
              <div className="text-emerald-600">{item.icon}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 mx-4">
          {infoCards.map((item, idx) => (
            <div
              key={idx}
              className="bg-white shadow-md rounded-lg p-5  flex  justify-between gap-3 border border-gray-300"
            >
              <div className="text-center">
                <p className="text-base  ml-10 font-medium ">{item.label}</p>
                <h3 className="text-base  mt-1 ml-10">{item.value}</h3>
              </div>
              <div className="text-emerald-600 mt-1">{item.icon}</div>
            </div>
          ))}
        </div>
        <div className="w-full overflow-x-auto mt-6 px-3 ">
          <div className=" flex gap-4 w-full flex-wrap md:flex-nowrap">
            <div className="bg-white p-4 shadow-md rounded-lg border border-gray-300 min-w-[62%] ">
              <h4 className="text-black opacity-95 font-semibold mb-2 ml-4 text-lg">
                Daily Reports
              </h4>
              <div className="h-[250px] mt-10">
                <Line data={lineData} options={lineOptions} />
              </div>
            </div>

            <div className="bg-white p-4 shadow-md rounded-lg border border-gray-300 min-w-[30%] ">
              <h4 className="text-black opacity-95 font-semibold mb-2 ml-4 text-lg">
                Analytics
              </h4>
              <div className="h-[250px] flex items-center justify-center relative">
                <Doughnut
                  data={doughnutData}
                  options={{
                    cutout: "70%",
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                  }}
                />

                <div className="absolute text-center">
                  <p className="text-3xl font-bold ">100%</p>
                  <p className="text-base font-medium mt-[-4px]">Visitors</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm px-1 font-semibold mt-6 ml-2">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-sm bg-[#047E5B] "></span>
                  Total Booking
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-sm bg-[#FEF9C3]"></span>{" "}
                  Total Employees
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-sm bg-[#7AC7FF]"></span>{" "}
                  Total Time
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-sm bg-[#FF8F6B]"></span>{" "}
                  Daily Booking
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-sm bg-[#DCFCE7]"></span> Live
                  Booking tracker
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-sm bg-[#8884D8]"></span>{" "}
                  Credit Usage Overview
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StartUpDashboard;
