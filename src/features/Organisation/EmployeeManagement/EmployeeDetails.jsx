import React, { useEffect, useState } from 'react';
import OrganisationHeader from '../../../components/OrganisationHeader';
import { FaUser } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toastService from '../../../utils/toastService';
import { useGetOrganisationEmployeesQuery } from '../../../store/services/organisationApi';

const EmployeeDetails = () => {
  const navigate = useNavigate();
  const { employeeId } = useParams();
  const [employee, setEmployee] = useState(null);

  const { user } = useSelector((state) => state.auth);
  const organisationId = user?.organisation_id;

  const {
    data: employeesData,
    isLoading,
    isError,
  } = useGetOrganisationEmployeesQuery({ organisationId }, { skip: !organisationId });

  useEffect(() => {
    if (employeesData && employeeId) {
      const foundEmployee = employeesData.employees.find((emp) => emp.employeeId === employeeId);
      setEmployee(foundEmployee);
      if (!foundEmployee) {
        toastService.error('Employee not found.');
        navigate('/organisation/employee');
      }
    }
  }, [employeesData, employeeId, navigate]);

  const handleBackClick = () => {
    navigate('/organisation/employee');
  };

  if (isLoading) {
    return <div>Loading employee details...</div>;
  }

  if (isError) {
    return <div>Error loading employee details.</div>;
  }

  if (!employee) {
    return <div>Employee not found.</div>;
  }

  return (
    <>
      <OrganisationHeader title="Employee Details" />
      <div className="pb-8 min-h-screen">
        <button
          onClick={handleBackClick}
          className="mt-4 pl-6 text-base font-medium hover:underline text-teal-600"
        >
          ← Back
        </button>
        <div className="p-3 md:p-6 border border-gray-300 rounded-lg max-w-5xl mx-auto mt-6 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center border rounded-md p-4 pt-16 md:h-[89%] bg-white">
              <div className="relative">
                <div className="w-20 h-20 md:w-24 md:h-24 xl:w-36 xl:h-36 rounded-full bg-gray-200 flex items-center justify-center text-3xl text-teal-600">
                  <FaUser className="text-4xl md:text-5xl xl:text-7xl" />
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="font-semibold">{employee.name || 'Employee Name'}</p>
                <p className="text-sm text-gray-500">WorkLeisure Pvt. Ltd.</p>
                <p className="text-sm text-gray-500">{employee.email || 'employee@example.com'}</p>
              </div>
            </div>
            <div className="md:col-span-2 space-y-4">
              <h2 className="text-xl font-semibold mb-4">Employee Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm mb-1 block px-2">Name</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.name}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Designation</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.designation}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Employee ID</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.employeeId}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">DOB</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.dob ? new Date(employee.dob).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Email</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.email}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Mobile Number</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.contact_no}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Address</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.address || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Work Location</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.workLocation}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Monthly Credit Points</label>
                  <p className="border text-sm border-gray-300 rounded-md px-3 py-2 w-full bg-gray-50">
                    {employee.monthlyCreditPoints}
                  </p>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Status</label>
                  <p
                    className={`border text-sm rounded-md px-3 py-2 w-full bg-gray-50 ${
                      !employee.isBlocked ? 'text-green-700' : 'text-red-700'
                    }`}
                  >
                    {!employee.isBlocked ? 'Active' : 'Blocked'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeDetails;
