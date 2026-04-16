import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { Outlet } from 'react-router-dom';
import DashboardHeader from '../components/DashboardHeader';
import UserTour from '../components/common/UserTour';

const RPLayout = () => {
  const [open, setOpen] = useState(false);

  return (
    // <div className="flex">
    //   <Sidebar open={open} setOpen={setOpen}/>
    //   <div className="flex-1 min-[320px]:pl-14 sm:pl-20 lg:pl-24">
    //     <Outlet context={{ open }} />
    //   </div>
    // </div>
    <div className="flex h-screen bg-gray-100">
      <UserTour />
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
  );
};

export default RPLayout;
