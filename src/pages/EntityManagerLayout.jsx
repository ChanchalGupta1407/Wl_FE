import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";
import DashboardHeader from "../components/DashboardHeader";

const EntityManagerLayout = ({ role }) => {
  const [open, setOpen] = useState(false);

  return (
    // <div className="flex">
    //   <Sidebar open={open} setOpen={setOpen} role={role} />
    //   <div className="flex-1 min-[320px]:pl-14 sm:pl-20 lg:pl-24">
    //     <Outlet context={{ open }} />
    //   </div>
    // </div>

    <div className="flex h-screen bg-gray-100">
      <Sidebar open={open} setOpen={setOpen}  role={role}  />
          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader />
          <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-5xl mx-auto">
          <Outlet context={{ open }} />
          </div>
        </div>
          </div>
   
    </div>
  );
};

export default EntityManagerLayout;
