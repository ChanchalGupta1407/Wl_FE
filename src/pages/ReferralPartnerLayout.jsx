import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

const RPLayout = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex">
      <Sidebar open={open} setOpen={setOpen} />
      <div className="flex-1 min-[320px]:pl-14 sm:pl-20 lg:pl-24">
        <Outlet context={{ open }} />
      </div>
    </div>
  );
};

export default RPLayout;
