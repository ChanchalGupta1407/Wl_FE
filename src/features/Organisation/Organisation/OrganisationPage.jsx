import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import OrganisationHeader from '../../../components/OrganisationHeader';
import EmployeeTable from '@/features/AdminPortal/Organisations/EmployeeTable';
import Loading from '@/components/Loading';
import toastService from '@/utils/toastService';
import { useDispatch } from 'react-redux';
import { setActiveConversation, setWidgetOpen } from '@/store/slices/chatSlice';
import { useGetMyOrganisationQuery } from '@/store/services/organisationApi';
import { useCreateConversationMutation } from '@/store/services/api';
import { useNavigate } from 'react-router-dom';
import { getS3url } from '../../../utils/Constant';
const S3Url = getS3url();
const emailImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/Email.webp`;
const phoneImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/PhoneNumber.webp`;
const statusImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/InProgress.webp`;
const ownerImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/Profile(2).webp`;
const addEmployeeImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/AddEmployeeWEBP.webp`;

const OrganisationPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: orgData, isLoading: isLoadingOrganisation } = useGetMyOrganisationQuery();
  const organisation = orgData?.body;
  const organisationId = organisation?._id;

  if (isLoadingOrganisation) {
    return <Loading />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-100 min-h-screen">
      <OrganisationHeader title="My Organisation" />

      {organisation && (
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{organisation.companyName}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-700">
            {organisation.email && (
              <div className="flex items-center space-x-2">
                <img src={emailImg} alt="email" className="w-10 h-10" />
                <span>{organisation.email}</span>
              </div>
            )}

            {organisation.contact_no && (
              <div className="flex items-center space-x-2">
                <img src={phoneImg} alt="phone" className="w-10 h-10" />
                <span>{organisation.contact_no}</span>
              </div>
            )}

            {organisation.status && (
              <div className="flex items-center space-x-2">
                {' '}
                {/* <FontAwesomeIcon icon={fas.faCheckCircle} className="text-emerald-500" />{' '} */}
                <img src={statusImg} alt="phone" className="w-10 h-10" />
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold">
                  {' '}
                  {organisation.status}{' '}
                </span>{' '}
              </div>
            )}

            {organisation.owner && (
              <div className="flex items-center space-x-2">
                {' '}
                {/* <FontAwesomeIcon icon={fas.faUserTie} className="text-emerald-700" />{' '} */}
                <img src={ownerImg} alt="phone" className="w-10 h-10" />
                <span>Owner: {organisation.owner.name}</span>{' '}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Employees</h2>
          <button
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-4 rounded-lg transition-colors flex items-center gap-2"
            onClick={() => navigate('/org/employee/add')}
          >
            <img src={addEmployeeImg} alt="add-employee" className="w-10 h-10" />
            Add Employee
          </button>
        </div>
        {/* Employee list moved to Employee Management Page */}
        <p className="text-gray-600">
          Employee list and management features are now available on the Employee Management page.
        </p>
      </div>
    </div>
  );
};

export default OrganisationPage;
