import { Divider } from '@mui/material';
// Removed LuBell, LuLogOut imports
import { useState } from 'react';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import CurrentUserProfile from '../pages/CurrentUserProfile';
import Modal from './Modal';
import ConfirmationModal from './ConfirmationModal';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import useHandleLogout from '../hooks/useHandleLogout';
import Icon from './Icon/Icon'; // <-- already imported

function AdminPortalHeader({ title, onHandleClick, showButton }) {
  const navigate = useNavigate();

  const [isOpenModal, setIsOpenModal] = useState(false);
  const { data: currentuser } = useGetCurrentUserDetailsQuery();
  const currentUserDataName = currentuser?.data?.user || {};
  const { name = '' } = currentUserDataName;

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dispatch = useDispatch();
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
    <>
      <div className="bg-white py-4 px-4 flex items-center">
        <div className="flex justify-center gap-0  md:justify-end md:w-auto ">
          {showButton && (
            <button
              onClick={onHandleClick}
              className="border-2 button text-white px-3 py-2 rounded-xl"
            >
              + Add Entity
            </button>
          )}
        </div>
        <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-center md:text-center flex-grow ml-0 md:ml-11">
          {title}
        </h1>
        <div className="flex gap-3">
          <div className="relative">
            <div className="relative flex shrink-0 overflow-hidden rounded-full h-10 w-10 border-2 border-emerald-500">
              <div
                className="flex h-full w-full items-center justify-center rounded-full bg-emerald-100 text-emerald-700 cursor-pointer"
                onClick={handleSettingsClick}
              >
                {/* replaced FaRegUser with Icon User */}
                <Icon name="User" className="w-5 h-5" />
              </div>
            </div>
            {dropdownOpen && (
              <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg">
                <ul>
                  <li
                    className="px-4 py-2 hover:bg-gray-100 rounded-xl cursor-pointer flex items-center gap-2"
                    onClick={() => setIsOpenModal((show) => !show)}
                  >
                    {/* replaced FaRegUser with Icon User */}
                    <Icon name="User" className="w-10 h-10" /> Profile
                  </li>
                  <li
                    className="px-2 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
                    onClick={handleChangePassword}
                  >
                    {/* replaced RiLockPasswordLine with Icon PasswordLine */}
                    <Icon name="PasswordLine" className="w-10 h-10" /> Change Password
                  </li>
                  <li
                    className="px-2 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
                    onClick={() => logoutClick()}
                  >
                    {/* replaced LuLogOut with Icon from library */}
                    <Icon name="Logout" className="w-10 h-10" />
                    Logout
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="hidden md:block">
            {/* replaced LuBell with Icon from library */}
            <button
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
              aria-label="Notifications"
            >
              <Icon name="BellGrey" className="w-10 h-10" />
            </button>
          </div>
          {isOpenModal && (
            <Modal onClose={() => setIsOpenModal(false)}>
              <CurrentUserProfile onClose={() => setIsOpenModal(false)} />
            </Modal>
          )}
        </div>
      </div>
      <Divider />

      <ConfirmationModal
        text={'Are you sure you want to log out?'}
        isOpen={isModalOpen}
        onClose={handleLogoutClose}
        onConfirm={async () => {
          handleLogout();
        }}
      />
    </>
  );
}

export default AdminPortalHeader;
