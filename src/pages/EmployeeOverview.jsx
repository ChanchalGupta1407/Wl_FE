import React from 'react';

import DashboardHeader from '../components/DashboardHeader';

const EmployeeOverview = () => {
  return (
    <>
      <DashboardHeader title="Employee Dashboard" />
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-800">Employee Overview Dashboard</h2>
          <p className="mt-4 text-gray-600">
            Welcome to your employee dashboard. More content coming soon!
          </p>
        </div>
      </div>
    </>
  );
};

export default EmployeeOverview;
