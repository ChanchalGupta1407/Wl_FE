import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const AdminPortalLayout = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="admin-dashboard">
      <Sidebar open={open} setOpen={setOpen} />
      <main className={`main-content ${open ? 'sidebar-open' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminPortalLayout;

