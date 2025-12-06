import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';

const OrganisationLayout = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex h-screen bg-gray-100 overflow-y-hidden">
      <Sidebar open={open} setOpen={setOpen} />
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* <DashboardHeader /> */}
        <div className="flex-1 overflow-y-auto">
          <div>
            <Outlet context={{ open }} />
          </div>
        </div>
      </div>
    </div>
    //  {/* <div className="flex-1 min-[320px]:pl-14 sm:pl-20 lg:pl-24">
    //   <Outlet context={{ open }} />
    // </div> */}
  );
};

export default OrganisationLayout;
