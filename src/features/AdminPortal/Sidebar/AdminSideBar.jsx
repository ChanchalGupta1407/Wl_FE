import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import toastService from '../../../utils/toastService';
import { IoHome } from 'react-icons/io5';
import { BiSolidFoodMenu } from 'react-icons/bi';
import { BiSolidCool } from 'react-icons/bi';
import { TbSpaces } from 'react-icons/tb';
import { FaCircleUser } from 'react-icons/fa6';
import { CiLogout } from 'react-icons/ci';
import { IoCalendarSharp } from 'react-icons/io5';
import { SiTablecheck } from 'react-icons/si';
import { FiEdit } from 'react-icons/fi';
import { FaRegSave } from 'react-icons/fa';
import {
  MdOutlineEdit,
  MdRestaurantMenu,
  MdDeliveryDining,
  MdPayment,
  MdShield,
} from 'react-icons/md';

const AdminSidebar = ({ open, setOpen }) => {
  const location = useLocation();

  // State to store uploaded image and user details
  const [userImage, setUserImage] = useState(null);
  const [roleName, setRoleName] = useState('Manager');
  const [userName, setUserName] = useState('ABCD');
  const [userContact, setUserContact] = useState('+123456789');
  const [userEmail, setUserEmail] = useState('testing@gmail.com');
  const navigate = useNavigate();

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setUserImage(reader.result); // Base64 image string
    };
    if (file) {
      reader.readAsDataURL(file);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    toastService.info('You have been logged out.');
    // navigate("/signin");
  };

  const Menus = [
    { title: 'Dashboard', icon: <IoHome />, path: '/admin/dashboard' },
    { title: 'Audit', icon: <SiTablecheck />, path: '/admin/entity-audit' },
    {
      title: 'Entitys',
      icon: <BiSolidFoodMenu />,
      path: '/admin/entities',
    },
    { title: 'Menus', icon: <MdRestaurantMenu />, path: '/admin/menu-management' },
    { title: 'Food Orders', icon: <MdDeliveryDining />, path: '/admin/food-orders' },
    { title: 'Users', icon: <FaCircleUser />, path: '/admin/users-management' },
    { title: 'Master Data', icon: <BiSolidCool />, path: '/admin/masterdata' },
    { title: 'Visitors', icon: <TbSpaces />, path: '/admin/referral-management' },
    {
      title: 'Bookings',
      icon: <IoCalendarSharp />,
      path: '/admin/bookings',
    },
    {
      title: 'Events',
      icon: <MdOutlineEdit />,
      path: '/admin/all-events',
    },
    {
      title: 'Change Requests',
      icon: <MdOutlineEdit />,
      path: '/admin/change-requests',
    },
    {
      title: 'Transactions',
      icon: <MdPayment />,
      path: '/admin/transactions',
    },
    {
      title: 'Community',
      icon: <MdShield />,
      path: '/admin/community-moderation',
    },
  ];

  const Logout = [{ title: 'Logout', icon: <CiLogout />, gap: true }];

  return (
    <div
      className={`grid-flow-col fixed h-screen top-0 left-0 z-50 border-r-2 sidebar-background ${
        open ? 'transition-all duration-300 ease-in-out' : ''
      }`}
    >
      <div
        className={`${
          open ? 'w-[225px]' : 'w-14 sm:w-20 lg:w-24'
        } h-full p-5 pt-8 relative duration-300 transition-all ease-in-out flex flex-col`}
      >
        {/* Toggle Button */}
        <img
          src={`${
            open
              ? 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2030%2030%22%3E%3Cpath%20fill%3D%22%23fcfcfc%22%20fill-rule%3D%22evenodd%22%20d%3D%22M27%2014.5C27%207.596%2021.404%202%2014.5%202S2%207.596%202%2014.5%207.596%2027%2014.5%2027%2027%2021.404%2027%2014.5zm-24%200C3%208.149%208.149%203%2014.5%203S26%208.149%2026%2014.5%2020.851%2026%2014.5%2026%203%2020.851%203%2014.5zm7.49.354%205.656%205.656a.5.5%200%200%200%20.708%200l.707-.707a.5.5%200%200%200%200-.707L12.964%2014.5l4.597-4.596a.5.5%200%200%200%200-.707l-.707-.707a.5.5%200%200%200-.708%200l-5.656%205.656a.495.495%200%200%200%200%20.708z%22%20class%3D%22color000000%20svgShape%22%2F%3E%3C%2Fsvg%3E'
              : 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2030%2030%22%3E%3Cpath%20fill%3D%22%23fcfcfc%22%20fill-rule%3D%22evenodd%22%20d%3D%22M27%2014.5C27%207.596%2021.404%202%2014.5%202S2%207.596%202%2014.5%207.596%2027%2014.5%2027%2027%2021.404%2027%2014.5zm-24%200C3%208.149%208.149%203%2014.5%203S26%208.149%2026%2014.5%2020.851%2026%2014.5%2026%203%2020.851%203%2014.5zm7.49.354%205.656%205.656a.5.5%200%200%200%20.708%200l.707-.707a.5.5%200%200%200%200-.707L12.964%2014.5l4.597-4.596a.5.5%200%200%200%200-.707l-.707-.707a.5.5%200%200%200-.708%200l-5.656%205.656a.495.495%200%200%200%200%20.708z%22%20class%3D%22color000000%20svgShape%22%2F%3E%3C%2Fsvg%3E'
          }`}
          className={`absolute cursor-pointer -right-4 mr-4 top-0 mt-2 w-8 ${
            !open && 'rotate-180'
          }`}
          onClick={() => setOpen(!open)}
        />

        {/* Profile Section */}
        <div className="flex flex-col items-center">
          {/* Image upload and display */}
          <label htmlFor="imageUpload" className="cursor-pointer">
            <img
              src={userImage || 'https://via.placeholder.com/150'}
              alt="Profile"
              className={`w-20 h-20 rounded-full border-2 border-white object-cover mb-2 ${
                open ? 'block' : 'hidden'
              }`}
            />
          </label>
          <input
            id="imageUpload"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          <div className={`flex items-center space-x-2 mt-2 ${open ? 'block' : 'hidden'}`}>
            <h2 className="white-text font-bold text-xl">{roleName}</h2>
            <FiEdit className="white-text cursor-pointer" />
            <FaRegSave className="white-text cursor-pointer" />
          </div>
          {/* User Details */}
          <div className={`mt-4 w-full ${open ? 'block' : 'hidden'} white-text text-center`}>
            {/* <div> */}

            <div className="p-4">
              <h3 className="border bg-opacity-15 white-text rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 mb-2   text-lg font-semibold">
                {userName}
              </h3>
              <h3 className="border bg- white-text rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 mb-2 p-1 text-sm">
                {userContact}
              </h3>
              <h3 className="border bg-inherit white-text rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-1 text-sm">
                {userEmail}
              </h3>
            </div>
          </div>
        </div>

        {/* Scrollable Menu Section */}
        <div className="overflow-y-auto flex-grow">
          {/* Sidebar Menu */}
          <ul className="pt-6">
            {Menus.map((menu, index) => (
              <NavLink
                to={menu.path}
                key={index}
                className={`${
                  location.pathname === menu.path ? 'sidebar-text' : ''
                } white-text flex items-center gap-x-4 p-2 rounded-md mt-2 cursor-pointer`}
                activeClassName="bg-gray-800"
              >
                <span className="text-xl">{menu.icon}</span>
                <span className={`${open ? 'block' : 'hidden'} origin-left duration-200`}>
                  {menu.title}
                </span>
              </NavLink>
            ))}
          </ul>

          {/* Logout Section */}
          <ul className="pt-6">
            {Logout.map((menu, index) => (
              <div
                key={index}
                className="white-text flex items-center gap-x-4 p-2 rounded-md mt-2 cursor-pointer"
                onClick={handleLogout}
              >
                <span className="text-xl">{menu.icon}</span>
                <span className={`${open ? 'block' : 'hidden'} origin-left duration-200`}>
                  {menu.title}
                </span>
              </div>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;

{
  /* <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="background rounded text-center white-text w-full p-1 mb-2"
                placeholder="Name"
              />
              <input
                type="text"
                value={userContact}
                onChange={(e) => setUserContact(e.target.value)}
                className="background rounded text-center white-text w-full p-1 mb-2"
                placeholder="Contact"
              /> */
}

{
  /* <div>
              <input
                type="text"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="background rounded text-center white-text w-full p-1"
                placeholder="Email"
              />
            </div> */
}

{
  /* </div> */
}
