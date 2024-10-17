
// import React from "react";
// import AdminPortalHeader from "./AdminPortalHeader";
// import { FaClipboardList, FaUtensils, FaUser, FaDatabase, FaUsers, FaCalendarAlt } from "react-icons/fa";

// function AdminPortalDashboard() {
//   return (
//     <>
//       <AdminPortalHeader title="Welcome to Admin Portal" />

//       {/* Informative Stats Boxes */}
//       <div className="flex justify-center">
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-20 p-4 mt-10">
//           {/* Box 1 - Total Customers Visited */}
//           <div className="w-full h-36 bg-white shadow-md rounded-lg flex items-center p-4 hover:shadow-xl transition-transform transform hover:scale-105">
//             <FaUsers className="text-5xl text-green-600 mr-4" />
//             <div className="flex-1 flex flex-col justify-center items-center">
//               <p className="text-3xl font-semibold text-gray-800">1,234</p>
//               <h3 className="text-sm font-medium text-gray-600 mt-2">Total Customers Visited</h3>
//             </div>
//           </div>

//           {/* Box 2 - Total Restaurants Onboarded */}
//           <div className="w-full h-36 bg-white shadow-md rounded-lg flex items-center p-4 hover:shadow-xl transition-transform transform hover:scale-105">
//             <FaUtensils className="text-5xl text-green-600 mr-4" />
//             <div className="flex-1 flex flex-col justify-center items-center">
//               <p className="text-3xl font-semibold text-gray-800">567</p>
//               <h3 className="text-sm font-medium text-gray-600 mt-2">Total Restaurants Onboarded</h3>
//             </div>
//           </div>

//           {/* Box 3 - Active Restaurants */}
//           <div className="w-full h-36 bg-white shadow-md rounded-lg flex items-center p-4 hover:shadow-xl transition-transform transform hover:scale-105">
//             <FaClipboardList className="text-5xl text-green-600 mr-4" />
//             <div className="flex-1 flex flex-col justify-center items-center">
//               <p className="text-3xl font-semibold text-gray-800">450</p>
//               <h3 className="text-sm font-medium text-gray-600 mt-2">Active Restaurants</h3>
//             </div>
//           </div>

//           {/* Box 4 - Deactive Restaurants */}
//           <div className="w-full h-36 bg-white shadow-md rounded-lg flex items-center p-4 hover:shadow-xl transition-transform transform hover:scale-105">
//             <FaClipboardList className="text-5xl text-red-600 mr-4" />
//             <div className="flex-1 flex flex-col justify-center items-center">
//               <p className="text-3xl font-semibold text-gray-800">117</p>
//               <h3 className="text-sm font-medium text-gray-600 ">Deactive Restaurants</h3>
//             </div>
//           </div>

//           {/* Box 5 - Total Visitors Today */}
//           <div className="w-full h-36 bg-white shadow-md rounded-lg flex items-center p-4 hover:shadow-xl transition-transform transform hover:scale-105">
//             <FaCalendarAlt className="text-5xl text-green-600 mr-4" />
//             <div className="flex-1 flex flex-col justify-center items-center">
//               <p className="text-3xl font-semibold text-gray-800">123</p>
//               <h3 className="text-sm font-medium text-gray-600 mt-2">Total Visitors Today</h3>
//             </div>
//           </div>

//           {/* Box 6 - Total Reservations */}
//           <div className="w-full h-36 bg-white shadow-md rounded-lg flex items-center p-4 hover:shadow-xl transition-transform transform hover:scale-105">
//             <FaDatabase className="text-5xl text-green-600 mr-4" />
//             <div className="flex-1 flex flex-col justify-center items-center">
//               <p className="text-3xl font-semibold text-gray-800">89</p>
//               <h3 className="text-sm font-medium text-gray-600 mt-2">Total Reservations</h3>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Graphs Container */}
//       <div className="mt-10 p-4 m-14 ml-32">
//         <h2 className="text-xl font-semibold text-gray-800 mb-4">Statistics Overview</h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           {/* Example Graph 1 */}
//           <div className="bg-white shadow-md rounded-lg p-4">
//             <h3 className="text-lg font-medium text-gray-800 mb-4">Visitors by Date</h3>
//             {/* Placeholder for a Line Chart */}
//             <div className="w-full h-48 bg-gray-100"></div>
//           </div>

//           {/* Example Graph 2 */}
//           <div className="bg-white shadow-md rounded-lg p-4">
//             <h3 className="text-lg font-medium text-gray-800 mb-4">Restaurant Growth</h3>
//             {/* Placeholder for a Bar Chart */}
//             <div className="w-full h-48 bg-gray-100"></div>
//           </div>

//           {/* Example Graph 3 */}
//           <div className="bg-white shadow-md rounded-lg p-4">
//             <h3 className="text-lg font-medium text-gray-800 mb-4">Active vs Deactive Restaurants</h3>
//             {/* Placeholder for a Pie Chart */}
//             <div className="w-full h-48 bg-gray-100"></div>
//           </div>

//           {/* Example Graph 4 */}
//           <div className="bg-white shadow-md rounded-lg p-4">
//             <h3 className="text-lg font-medium text-gray-800 mb-4">Reservations by Time</h3>
//             {/* Placeholder for another type of chart */}
//             <div className="w-full h-48 bg-gray-100"></div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// export default AdminPortalDashboard;

import React from "react";
import AdminPortalHeader from "./AdminPortalHeader";
import { FaClipboardList, FaUtensils, FaUser, FaDatabase, FaUsers, FaCalendarAlt } from "react-icons/fa";

function AdminPortalDashboard() {
  return (
    <>
      <AdminPortalHeader title="Welcome to Admin Portal" />

      {/* Informative Stats Boxes */}
      <div className="flex justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-20 p-4 mt-10">
          {/* Box 1 - Total Customers Visited */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaUsers className="text-5xl text-green-600" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">1,234</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">Total Customers Visited</h3>
            </div>
          </div>

          {/* Box 2 - Total Restaurants Onboarded */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaUtensils className="text-5xl text-green-600" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">567</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">Total Restaurants Onboarded</h3>
            </div>
          </div>

          {/* Box 3 - Active Restaurants */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaClipboardList className="text-5xl text-green-600" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">450</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">Active Restaurants</h3>
            </div>
          </div>

          {/* Box 4 - Deactive Restaurants */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaClipboardList className="text-5xl text-red-600" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">117</p>
              <h3 className="text-sm font-bold text-gray-600">Deactive Restaurants</h3>
            </div>
          </div>

          {/* Box 5 - Total Visitors Today */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <div className="flex flex-row gap-10 items-center mt-3 ">
            <FaCalendarAlt className="text-5xl text-green-600 " />
            <p className="text-3xl shadow-md font-bold text-gray-800">12345+</p>
            </div>
            
            <div className="w-full text-center">
              
              <h3 className="text-md font-bold text-black mt-2">Total Visitors Today</h3>
            </div>
          </div>

          {/* Box 6 - Total Reservations */}
          <div className="w-full h-36 bg-white shadow-md rounded-lg flex flex-col items-center justify-between p-4 hover:shadow-xl transition-transform transform hover:scale-105">
            <FaDatabase className="text-5xl text-green-600" />
            <div className="w-full text-center">
              <p className="text-3xl font-bold text-gray-800">89</p>
              <h3 className="text-sm font-bold text-gray-600 mt-2">Total Reservations</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Graphs Container */}
      <div className="mt-10 p-4 m-14 ml-32">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Statistics Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Example Graph 1 */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Visitors by Date</h3>
            {/* Placeholder for a Line Chart */}
            <div className="w-full h-48 bg-gray-100"></div>
          </div>

          {/* Example Graph 2 */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Restaurant Growth</h3>
            {/* Placeholder for a Bar Chart */}
            <div className="w-full h-48 bg-gray-100"></div>
          </div>

          {/* Example Graph 3 */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Active vs Deactive Restaurants</h3>
            {/* Placeholder for a Pie Chart */}
            <div className="w-full h-48 bg-gray-100"></div>
          </div>

          {/* Example Graph 4 */}
          <div className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Reservations by Time</h3>
            {/* Placeholder for another type of chart */}
            <div className="w-full h-48 bg-gray-100"></div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminPortalDashboard;
