import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./Sidebar/AdminSideBar";

const AdminPortalLayout = () => {
  const [open, setOpen] = useState(true);

  return (
    <div className="admin-dashboard">
      <AdminSidebar open={open} setOpen={setOpen} />
      <main className={`main-content ${open ? 'sidebar-open' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminPortalLayout;

