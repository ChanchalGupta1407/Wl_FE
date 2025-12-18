import React, { useState } from 'react';

import OrganisationHeader from '../../../components/OrganisationHeader';
import EmployeeTable from '@/features/AdminPortal/Organisations/EmployeeTable';
import Loading from '@/components/Loading';
import toastService from '@/utils/toastService';
import { useDispatch } from 'react-redux';
import { setActiveConversation, setWidgetOpen } from '@/store/slices/chatSlice';
import { useGetMyOrganisationQuery } from '@/store/services/organisationApi';
import { useCreateConversationMutation } from '@/store/services/api';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/Icon/Icon';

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
    <div className=" bg-gray min-h-screen">
      <OrganisationHeader title="My Organisation" />
      <div className="px-3 py-3">
        {organisation && (
          <div className="white-bg rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray mb-4">{organisation.companyName}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-gray">
              {organisation.email && (
                <div className="flex items-center space-x-2">
                  <Icon name="Email" className="w-10 h-10" />
                  <span>{organisation.email}</span>
                </div>
              )}

              {organisation.contact_no && (
                <div className="flex items-center space-x-2">
                  <Icon name="Phone" className="w-10 h-10" />
                  <span>{organisation.contact_no}</span>
                </div>
              )}

              {organisation.status && (
                <div className="flex items-center space-x-2">
                  <Icon name="Information" className="w-10 h-10" />
                  <span className="px-2 py-1 bg-teal-light text-teal-primary rounded-full text-sm font-semibold">
                    {organisation.status}
                  </span>
                </div>
              )}

              {organisation.owner && (
                <div className="flex items-center space-x-2">
                  <Icon name="User" className="w-10 h-10" />
                  <span>Owner: {organisation.owner.name}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="white-bg rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray">Employees</h2>
            <button
              className="bg-primary white-text font-bold py-1.5 px-4 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => navigate('/org/employee/add')}
              disabled={organisation?.status?.toLowerCase() === 'pending'}
            >
              <Icon name="PlusWhite" className="w-7 h-7" />
              Add Employee
            </button>
          </div>
          {organisation?.status?.toLowerCase() === 'pending' && (
            <div className="mb-4 px-4 py-2 bg-warning text-warning rounded">
              Your organisation is not approved. Please contact your administrator.
            </div>
          )}
          <p className="text-gray">
            Employee list and management features are now available on the Employee Management page.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrganisationPage;
