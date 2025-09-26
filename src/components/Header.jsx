import { useState } from 'react';
import { RiUserSettingsLine } from 'react-icons/ri';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
import { useDispatch } from 'react-redux';
import useHandleLogout from '../hooks/useHandleLogout';

const Header = ({ title, sticky = true, zIndex = 20, className = 'font-extrabold' }) => {
  const navigate = useNavigate();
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
    <div
      className={`${
        sticky ? 'sticky top-0' : ''
      } z-${zIndex} bg-white pb-4 ${className} shadow-xl mb-3`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-3xl text-black font-bold pt-3 mb-4 flex-grow text-center">{title}</h2>
        <div className="relative">
          <div className="cursor-pointer mr-4" onClick={handleSettingsClick}>
            <RiUserSettingsLine size={'28px'} />
          </div>
          {dropdownOpen && (
            <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg">
              <ul>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleChangePassword}
                >
                  Change Password
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => logoutClick()}
                >
                  Logout
                </li>
              </ul>
            </div>
          )}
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

export default Header;
