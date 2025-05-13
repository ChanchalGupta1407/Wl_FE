// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { FiHome, FiUser } from "react-icons/fi";
// import {
//   LuTableProperties,
//   LuCoffee,
//   LuBox,
//   LuCalendar,
//   LuLogOut,
// } from "react-icons/lu";
// import { LiaChevronCircleLeftSolid } from "react-icons/lia";
// import { LiaChevronCircleRightSolid } from "react-icons/lia";

// import { cn } from "@/lib/utils";

// const Sidebar = () => {
//   const [collapsed, setCollapsed] = useState(false);

//   const toggleSidebar = () => {
//     setCollapsed(!collapsed);
//   };

//   const menuItems = [
//     { icon: FiHome, label: "Dashboard", href: "/" },
//     { icon: FiUser, label: "Profile", href: "/profile", active: true },
//     { icon: LuTableProperties, label: "Tables", href: "/tables" },
//     { icon: LuCoffee, label: "Amenities", href: "/amenities" },
//     { icon: LuBox, label: "Space Type", href: "/space-type" },
//     { icon: LuCalendar, label: "Bookings", href: "/bookings" },
//     { icon: LuLogOut, label: "Logout", href: "/logout" },
//   ];

//   return (
//     <div
//       className={cn(
//         "bg-gradient-to-b from-emerald-600 to-emerald-700 text-white h-screen flex flex-col justify-between transition-all duration-300 relative",
//         collapsed ? "w-16" : "w-64"
//       )}
//     >
//       <div>
//         <div className="flex items-center p-4">
//           {!collapsed && (
//             <h1 className="text-xl font-bold whitespace-nowrap">WorkLeisure</h1>
//           )}
//           <button
//             onClick={toggleSidebar}
//             className={cn(
//               "w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center transition-all",
//               collapsed ? "ml-auto" : "ml-auto"
//             )}
//             aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
//           >
//             {collapsed ? (
//               <LiaChevronCircleRightSolid size={18} />
//             ) : (
//               <LiaChevronCircleLeftSolid size={18} />
//             )}
//           </button>
//         </div>

//         <nav className="mt-6">
//           <ul className="space-y-1">
//             {menuItems.map((item) => (
//               <li key={item.label}>
//                 <Link
//                   to={item.href}
//                   className={cn(
//                     "flex items-center py-3 px-4 transition-all",
//                     item.active
//                       ? "bg-white/20 border-r-4 border-white"
//                       : "hover:bg-emerald-500/50",
//                     collapsed ? "justify-center" : ""
//                   )}
//                 >
//                   <item.icon size={20} className="flex-shrink-0" />
//                   {!collapsed && <span className="ml-4">{item.label}</span>}
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         </nav>
//       </div>
//     </div>
//   );
// };

// export default Sidebar;



import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { LiaChevronCircleLeftSolid, LiaChevronCircleRightSolid } from "react-icons/lia";
import ConfirmationModal from "./ConfirmationModal";
import useHandleLogout from "../hooks/useHandleLogout";
import {
  IoHome,
  IoWalletOutline,
  IoRestaurant,
  IoCalendarSharp,
} from "react-icons/io5";
import {
  BiSolidCool,
  BiSolidSelectMultiple,
} from "react-icons/bi";
import {
  TbSpaces,
} from "react-icons/tb";
import {
  FaCircleUser,
  FaPeopleGroup,
  FaUserGroup,
} from "react-icons/fa6";
import {
  CiLogout,
} from "react-icons/ci";
import {
  GrDocumentVerified,
} from "react-icons/gr";
import {
  SiTablecheck,
} from "react-icons/si";
import {
  PiListStarBold,
} from "react-icons/pi";
import {
  AiOutlineAudit,
} from "react-icons/ai";

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const user = useSelector((store) => store.auth.user);
  const role = user?.role; // Use optional chaining
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleLogout = useHandleLogout();

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const handleLogoutClick = () => {
    setIsModalOpen(true);
  };

  const handleLogoutClose = () => {
    setIsModalOpen(false);
  };

  const commonClass = "flex items-center py-3 px-4 transition-all";
  const activeClass = "bg-white/20 border-r-4 border-white";
  const hoverClass = "hover:bg-emerald-500/50";

  const renderMenu = (menus) =>
    menus.map(({ title, icon, path }, index) => (
      <li key={index}>
        <NavLink
          to={path}
          className={({ isActive }) =>
            `${commonClass} ${isActive ? activeClass : hoverClass} ${
              collapsed ? "justify-center " : ""
            }`
          }
        >
          <span className="text-lg">{icon}</span>
          {!collapsed && <span className="ml-4">{title}</span>}
        </NavLink>
      </li>
    ));

  const entityManagerMenus = [
    { title: "Dashboard", icon: <IoHome />, path: "/entity_manager" },
    { title: "Profile", icon: <FaCircleUser />, path: "/entity_manager/profile" },
    { title: "Tables", icon: <SiTablecheck />, path: "/entity_manager/tableManagement" },
    { title: "Amenities", icon: <BiSolidCool />, path: "/entity_manager/amenity" },
    { title: "Space Type", icon: <TbSpaces />, path: "/entity_manager/space" },
    { title: "Audit", icon: <AiOutlineAudit />, path: "/entity_manager/Audit" },
    { title: "Bookings", icon: <IoCalendarSharp />, path: "/entity_manager/bookings" },
  ];

  const referralPartnerMenus = [
    { title: "Dashboard", icon: <IoHome />, path: "/referral_partner" },
    { title: "My Referrals", icon: <PiListStarBold />, path: "/referral_partner/referrals" },
    { title: "Subscriptions", icon: <BiSolidSelectMultiple />, path: "/referral_partner/subscriptions" },
    { title: "Wallet", icon: <IoWalletOutline />, path: "/referral_partner/wallet" },
  ];

  const adminMenus = [
    { title: "Dashboard", icon: <IoHome />, path: "/admin/dashboard" },
    { title: "Audit", icon: <GrDocumentVerified />, path: "/admin/entityAudits" },
    { title: "Entities", icon: <IoRestaurant />, path: "/admin/entities" },
    { title: "Users", icon: <FaUserGroup />, path: "/admin/usersManagement" },
    { title: "Master Data", icon: <TbSpaces />, path: "/admin/masterData" },
    { title: "Visitors", icon: <FaPeopleGroup />, path: "/admin/visitors" },
    { title: "Bookings", icon: <IoCalendarSharp />, path: "/admin/Reservations" },
  ];

  const logoutMenu = [{ title: "Logout", icon: <CiLogout />, action: handleLogoutClick }];

  return (
    <div
      className={`bg-gradient-to-b from-emerald-600 to-emerald-700 text-white h-screen flex flex-col justify-between transition-all duration-300 relative ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      <div>
        <div className="flex items-center p-4">
          {!collapsed && (
            <h1 className="text-xl font-bold whitespace-nowrap">WorkLeisure</h1>
          )}
          <button
            onClick={toggleSidebar}
            className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center ml-auto"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <LiaChevronCircleRightSolid size={18} />
            ) : (
              <LiaChevronCircleLeftSolid size={18} />
            )}
          </button>
        </div>

        <nav className="mt-6">
          <ul className="space-y-1">
            {role === "entity_manager" && renderMenu(entityManagerMenus)}
            {role === "referral_partner" && renderMenu(referralPartnerMenus)}
            {role === "admin" && renderMenu(adminMenus)}
          </ul>
        </nav>
      </div>

      <div className="p-4">
        <ul>
          {logoutMenu.map((item, index) => (
            <li key={index}>
              <button
                onClick={item.action}
                className={`${commonClass} ${hoverClass} w-full text-left ${
                  collapsed ? "justify-center" : ""
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {!collapsed && <span className="ml-4">{item.title}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {isModalOpen && (
        <ConfirmationModal
          isOpen={isModalOpen}
          onClose={handleLogoutClose}
          onConfirm={handleLogout}
        />
      )}
    </div>
  );
};

export default Sidebar;

