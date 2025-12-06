import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar'; // Assuming a generic Sidebar component
import DashboardHeader from '../components/DashboardHeader'; // Assuming a generic DashboardHeader component

const EmployeeLayout = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex h-screen bg-gray-100 overflow-y-hidden">
      <Sidebar open={open} setOpen={setOpen} />
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />
        <div className="flex-1 overflow-y-auto">
          <div>
            <Outlet context={{ open }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeLayout;
