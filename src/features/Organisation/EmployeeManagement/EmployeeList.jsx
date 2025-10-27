import React from 'react';
import { useNavigate } from 'react-router-dom';
import OrganisationHeader from '../../../components/OrganisationHeader';

const EmployeeList = () => {
  const navigate = useNavigate();

  const handleAddEmployeeClick = () => {
    navigate('/organisation/employee/add');
  };

  return (
    <>
      <OrganisationHeader title="Employee Management" />
      <div className="flex justify-end mb-4 mt-6 pr-4">
        <button
          onClick={handleAddEmployeeClick}
          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          Add Employee
          <span>+</span>
        </button>
      </div>

      <div className="p-3 md:p-4">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-gray-600 text-lg font-semibold mb-4">Current Employees</h2>
          <p>Employee list will be displayed here.</p>
          {/* Placeholder for employee list table/cards */}
        </div>
      </div>
    </>
  );
};

export default EmployeeList;
