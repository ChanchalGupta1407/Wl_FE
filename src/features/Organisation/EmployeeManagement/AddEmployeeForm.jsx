import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useInviteEmployeeMutation } from '../../../store/services/organisationApi';
import toastService from '../../../utils/toastService';
import OrganisationHeader from '../../../components/OrganisationHeader';

const AddEmployeeForm = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const organisationId = user?.organisation_id;

  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Employee'); // Default role

  const [inviteEmployee, { isLoading }] = useInviteEmployeeMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!organisationId) {
      toastService.error('Organisation ID not found. Please log in as an organisation owner.');
      return;
    }

    try {
      await inviteEmployee({ organisationId, email, role }).unwrap();
      toastService.success('Invitation sent successfully!');
      navigate('/organisation/employee'); // Navigate back to employee list
    } catch (err) {
      toastService.error(err.data?.message || 'Failed to send invitation.');
    }
  };

  return (
    <>
      <OrganisationHeader title="Invite Employee" />
      <div className="p-3 md:p-4 max-w-md mx-auto mt-0">
        <div className="py-2 px-3 border rounded-lg bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Employee Email
              </label>
              <input
                type="email"
                id="email"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                Role
              </label>
              <select
                id="role"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="Employee">Employee</option>
                {/* Add other roles if applicable, e.g., <option value="Manager">Manager</option> */}
              </select>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/organisation/employee')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
              >
                {isLoading ? 'Sending...' : 'Send Invitation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddEmployeeForm;
