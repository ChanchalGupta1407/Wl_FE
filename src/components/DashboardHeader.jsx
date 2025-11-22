import { LuLogOut } from 'react-icons/lu';
import { RiLockPasswordLine } from 'react-icons/ri';
import { FaRegUser } from 'react-icons/fa6';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
// import { useDispatch } from 'react-redux';
import useHandleLogout from '../hooks/useHandleLogout';
import NotificationMenu from './common/NotificationMenu';
import Button from './common/Button';

const DashboardHeader = ({ title }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // const dispatch = useDispatch();
  const handleLogout = useHandleLogout();

  const handleSettingsClick = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const logoutClick = () => {
    setIsModalOpen(true);
  };

  const handleChangePassword = () => {
    navigate('/change-profile-password');
  };

  const handleLogoutClose = () => {
    setIsModalOpen(false);
    setDropdownOpen(false);
  };
  return (
    <div className="border-b bg-white py-4 px-6 flex justify-between items-center shadow-sm">
      <div></div>
      <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-800"> {title}</h1>

      <div className="flex items-center space-x-4">
        <Button
          className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
          aria-label="Notifications"
        >
          <NotificationMenu />
        </Button>
        <div className="relative">
          <div className="relative flex shrink-0 overflow-hidden rounded-full h-9 w-9 border-2 border-emerald-500">
            <div
              className="flex h-full w-full items-center justify-center rounded-full bg-emerald-100 text-emerald-700 cursor-pointer"
              onClick={handleSettingsClick}
            >
              <FaRegUser size={18} />
            </div>
          </div>
          {dropdownOpen && (
            <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg">
              <ul>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
                  onClick={handleChangePassword}
                >
                  <RiLockPasswordLine /> Change Password
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
                  onClick={() => logoutClick()}
                >
                  <LuLogOut /> Logout
                </li>
              </ul>
            </div>
          )}{' '}
        </div>
      </div>
      <ConfirmationModal
        text={'Are you sure you want to log out?'}
        isOpen={isModalOpen}
        onClose={handleLogoutClose}
        onConfirm={async () => {
          handleLogout();
        }}
      />
    </div>
  );
};

export default DashboardHeader;
