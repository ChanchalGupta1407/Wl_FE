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
    <div className="bg-gray-50">
      <OrganisationHeader title="My Organisation" />

      <div className="px-3 py-3">
        {organisation && (
          <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-600 mb-4  px-2 md:px-3">
              {organisation.companyName}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-600">
              {organisation.email && (
                <div className="flex items-start sm:items-center space-x-2 text-sm sm:text-base">
                  <Icon name="Email" className="w-6 h-6 sm:w-10 sm:h-10" />
                  <span className="break-all">{organisation.email}</span>
                </div>
              )}

              {organisation.contact_no && (
                <div className="flex items-start sm:items-center space-x-2 text-sm sm:text-base">
                  <Icon name="Phone" className="w-6 h-6 sm:w-10 sm:h-10" />
                  <span>{organisation.contact_no}</span>
                </div>
              )}

              {organisation.status && (
                <div className="flex items-start sm:items-center space-x-2 text-sm sm:text-base">
                  <Icon name="Information" className="w-6 h-6 sm:w-10 sm:h-10" />
                  <span className="px-2 py-1 bg-[#ccfbf1] text-[#0d9488] rounded-full text-xs sm:text-sm font-semibold">
                    {organisation.status}
                  </span>
                </div>
              )}

              {organisation.owner && (
                <div className="flex items-start sm:items-center space-x-2 text-sm sm:text-base">
                  <Icon name="User" className="w-6 h-6 sm:w-10 sm:h-10" />
                  <span>Owner: {organisation.owner.name}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-gray-600">Employees</h2>

            <button
              className="bg-[#0d9488] text-white font-bold py-1.5 px-3 sm:px-4 rounded-lg
                         transition-colors flex items-center gap-2 text-sm sm:text-base
                         disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => navigate('/org/employee/add')}
              disabled={organisation?.status?.toLowerCase() === 'pending'}
            >
              <Icon name="PlusWhite" className="w-5 h-5 sm:w-7 sm:h-7" />
              Add Employee
            </button>
          </div>

          {organisation?.status?.toLowerCase() === 'pending' && (
            <div className="mb-4 px-3 py-2 text-sm sm:text-base bg-yellow-500 text-yellow-500 rounded">
              Your organisation is not approved. Please contact your administrator.
            </div>
          )}

          <p className="text-gray-600 text-sm sm:text-base">
            Employee list and management features are now available on the Employee Management page.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrganisationPage;
