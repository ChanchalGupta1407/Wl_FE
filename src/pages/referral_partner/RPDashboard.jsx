import React, { useEffect } from 'react';
import { FcDatabase } from 'react-icons/fc';
import { FcAcceptDatabase } from 'react-icons/fc';
import { FcDeleteDatabase } from 'react-icons/fc';
import { FaLayerGroup } from 'react-icons/fa';
import { FaArrowDown } from 'react-icons/fa';
import { FaArrowUp } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useGetDashBoardDataReferralQuery } from '@/store/services/referralPartnerApi';
import ReferralHeader from '../../components/ref partner/ReferralHeader';

const RefDashboard = () => {
  // const entityStoreData = useSelector((store) => store.entityData?.user);
  const navigate = useNavigate();
  const { id } = useSelector((store) => store?.auth?.user || {});
  const {
    data: referralDashboard,
    isLoading,
    isError,
  } = useGetDashBoardDataReferralQuery();
  const referralDashboardData =
    referralDashboard && referralDashboard.body ? referralDashboard.body : {};
  const {
    total_approved_entities,
    total_rejected_entities,
    total_entities,
    referral_code,
    creditPoints,
  } = referralDashboardData;
  const showButton = false;

  // useEffect(() => {
  //   if (!entityStoreData || !id) {
  //     navigate('/error'); // Redirect to home page if user is not signed in
  //   }
  // }, [entityStoreData, id, navigate]);

  // useEffect(() => {
  //   if (fetchedResData) {
  //     dispatch(addUserData(fetchedResData.data)); // updated store as soon as we get data
  //   }
  // }, [fetchedResData]);

  // useEffect(() => {
  //   if (entityStoreData) {
  //     window.localStorage.setItem(
  //       "User_Data",
  //       JSON.stringify(entityStoreData)
  //     ); // save in local storage
  //   }
  // }, [entityStoreData]);

  if (isLoading) {
    return <div className="text-center py-8">Loading dashboard data...</div>;
  }

  if (isError) {
    return <div className="text-center py-8 text-red-500">Error fetching dashboard data.</div>;
  }

  return (
    <div className="">
      <div className="mb-2">
        <ReferralHeader title="Welcome to the Dashboard" showButton={showButton} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white p-1 md:p-4 rounded-lg shadow-lg flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-14 h-14 text-white rounded-full flex items-center justify-center text-2xl mr-4 ">
                        <FaLayerGroup className="text-5xl md:text-5xl text-blue-500" />
                      </div>
                      <div>
                        <h3 className="text-gray-800 text-sm">Your Referral Code</h3>
                        <p className="text-2xl font-semibold text-gray-900">{referral_code}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white p-1 md:p-4 rounded-lg shadow-lg flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-14 h-14 text-white rounded-full flex items-center justify-center text-2xl mr-4 ">
                        <FaLayerGroup className="text-5xl md:text-5xl text-blue-500" />
                      </div>
                      <div>
                        <h3 className="text-gray-800 text-sm">Your Credit Points</h3>
                        <p className="text-2xl font-semibold text-gray-900">{creditPoints}</p>
                      </div>
                    </div>
                  </div>      </div>
      <div className="overflow-hidden w-full h-full transform transition-transform duration-300 overflow-y-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-1 md:p-4  rounded-lg shadow-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-14 h-14 text-blue-500 rounded-full flex items-center justify-center text-2xl mr-4 ">
                <FcDatabase className="text-5xl md:text-5xl" />
              </div>
              <div>
                <h3 className="text-gray-800 text-sm">Total Referrals </h3>
                <p className="text-2xl font-semibold text-gray-900">{total_entities}</p>
              </div>
            </div>
            <div className="text-3xl lg:text-3xl text-blue-500">
              <FaLayerGroup />
            </div>
          </div>
          <div className="bg-white p-1 md:p-6  rounded-lg shadow-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-14 h-14 text-blue-500 rounded-full flex items-center justify-center text-2xl mr-4 ">
                <FcAcceptDatabase className="text-5xl md:text-5xl" />
              </div>
              <div>
                <h3 className="text-gray-800 text-sm">Approved Referrals </h3>
                <p className="text-2xl font-semibold text-gray-900">{total_approved_entities}</p>
              </div>
            </div>
            <div className="text-green-700 text-3xl lg:text-3xl">
              <FaArrowUp />
            </div>
          </div>
          <div className="bg-white p-1 md:p-6  rounded-lg shadow-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-14 h-14 text-blue-500 rounded-full flex items-center justify-center text-2xl mr-4 ">
                <FcDeleteDatabase className="text-5xl md:text-5xl" />
              </div>
              <div>
                <h3 className="text-gray-800 text-sm">Rejected Referrals</h3>
                <p className="text-2xl font-semibold text-gray-900">{total_rejected_entities}</p>
              </div>
            </div>
            <div className="text-red-900 text-3xl lg:text-3xl">
              <FaArrowDown />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefDashboard;
