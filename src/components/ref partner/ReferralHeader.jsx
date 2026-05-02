import React, { useEffect, useState } from 'react';
import { useGetCurrentUserDetailsQuery } from '@services/userApi';
import CurrentUserProfile from '../../pages/CurrentUserProfile';
import { FaPlus } from 'react-icons/fa6';
import { RiLockPasswordLine } from 'react-icons/ri';
import { FaRegUser } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { LuLogOut } from 'react-icons/lu';
import ConfirmationModal from '../ConfirmationModal';
import { useNavigate } from 'react-router-dom';
import useHandleLogout from '../../hooks/useHandleLogout';
import {
  useGenerateReferralCodeMutation,
  useRequestPayoutMutation,
} from '../../store/services/referralPartnerApi';
import toastService from '../../utils/toastService'; // Use toastService
import Modal from '../Modal'; // Assuming a reusable Modal component
import Icon from '../Icon/Icon';
import Button from '../common/Button';

function ReferralHeader({ title, onHandleClick, showButton, backPath }) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const { data: currentuser } = useGetCurrentUserDetailsQuery();

  const [referralCode, setReferralCode] = useState('');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');

  const [generateCode, { isLoading: generatingCode }] = useGenerateReferralCodeMutation();
  const [requestPayout, { isLoading: requestingPayout }] = useRequestPayoutMutation();

  useEffect(() => {
    if (currentuser) {
      window.localStorage.setItem('User_Data', JSON.stringify(currentuser));
      if (currentuser.role === 'referral_partner') {
        generateCode()
          .unwrap()
          .then((response) => {
            setReferralCode(response.data.code);
          })
          .catch((error) => {
            toastService.error(error?.data?.msg || 'Failed to fetch referral code.');
          });
      }
    }
  }, [currentuser, generateCode]);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dispatch = useDispatch();
  const handleLogout = useHandleLogout();
  const navigate = useNavigate();

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  const handleSettingsClick = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleLogoutClose = () => {
    setIsModalOpen(false);
    setDropdownOpen(false);
  };

  const handlePayoutRequest = async () => {
    if (!payoutAmount || payoutAmount <= 0) {
      toastService.error('Please enter a valid payout amount.');
      return;
    }
    try {
      const response = await requestPayout({
        referrerId: currentuser.user_id,
        amount: payoutAmount,
      }).unwrap();
      toastService.success(response.msg);
      setShowPayoutModal(false);
      setPayoutAmount('');
    } catch (error) {
      toastService.error(error?.data?.msg || 'Failed to request payout.');
    }
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 lg:sticky lg:left-auto lg:right-auto z-30 bg-white py-4 px-4 flex flex-col sm:flex-row items-center sm:justify-between gap-4">
        {/* Mobile Back Button */}
        <button
          onClick={handleBack}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0 absolute left-2 top-4"
          aria-label="Go back"
        >
          <Icon name="LeftArrow" className="w-6 h-6" />
        </button>
        <div className="hidden lg:flex justify-center md:justify-start md:pl-3">
          {showButton && (
            <Button
              onClick={onHandleClick}
              className="border-2 button text-white px-3 py-1.5 lg:py-2 rounded-xl bg-[#0d9488] flex items-center gap-2"
            >
              <FaPlus /> {/* TODO: Replace with Deotech Solutions Icon. */} Add Entity
            </Button>
          )}
        </div>

        <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-center sm:text-left w-full sm:w-auto">
          {title}
        </h1>

        <div className="flex gap-2 items-center">
          {currentuser?.role === 'referral_partner' && (
            <div className="flex items-center gap-2">
              <span className="font-semibold">Referral Code:</span>
              <span className="bg-gray-50 px-2 py-1 rounded-md">
                {referralCode || 'Generating...'}
              </span>
              <Button
                onClick={() => setShowPayoutModal(true)}
                className="border-2 button text-white px-3 py-1.5 lg:py-2 rounded-xl bg-[#0d9488] flex items-center gap-2"
                disabled={requestingPayout}
              >
                {requestingPayout ? 'Requesting...' : 'Request Payout'}
              </Button>
            </div>
          )}
          <div className="relative">
            <div className="relative flex shrink-0 overflow-hidden rounded-full h-10 w-10 border-2 border-primary">
              <div
                className="flex h-full w-full items-center justify-center rounded-full bg-gray-50 text-[#0d9488] cursor-pointer"
                onClick={handleSettingsClick}
              >
                <FaRegUser size={20} /> {/* TODO: Replace with Deotech Solutions Icon. */}
              </div>
            </div>
            {dropdownOpen && (
              <div className="absolute -left-16 md:-left-28 z-30 mt-2 w-48 bg-white border border-gray-100 rounded shadow-lg">
                <ul>
                  <li
                    className="px-4 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2"
                    onClick={() => setIsOpenModal((show) => !show)}
                  >
                    <RiLockPasswordLine /> {/* TODO: Replace with Deotech Solutions Icon. */}{' '}
                    Profile
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <LuLogOut /> {/* TODO: Replace with Deotech Solutions Icon. */} Logout
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="hidden md:block">
            <button
              type="button"
              className="flex items-center justify-center rounded-full focus:outline-none"
              aria-label="Notifications"
            >
              <Icon name="Notification" className="w-10 h-10 text-[#0d9488]" />
            </button>
          </div>

          {isOpenModal && (
            <Modal onClose={() => setIsOpenModal(false)}>
              <CurrentUserProfile onClose={() => setIsOpenModal(false)} />
            </Modal>
          )}
        </div>
      </div>
      <div className="h-px w-full bg-gray-50" />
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

export default ReferralHeader;
