import React, { useState } from 'react';

const AddEmployeeModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    email: '',
    role: 'Employee',
    employeeName: '',
    employeeEmail: '',
    employeePassword: '',
  });
  const [createNewEmployee, setCreateNewEmployee] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (e) => {
    setCreateNewEmployee(e.target.checked);
    // Clear relevant fields when toggling
    setFormData({
      ...formData,
      email: e.target.checked ? '' : formData.email, // Clear existing email if creating new
      employeeName: e.target.checked ? formData.employeeName : '',
      employeeEmail: e.target.checked ? formData.employeeEmail : '',
      employeePassword: e.target.checked ? formData.employeePassword : '',
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = { ...formData };

    if (!createNewEmployee) {
      // If not creating new employee, only send existing email and role
      delete dataToSend.employeeName;
      delete dataToSend.employeeEmail;
      delete dataToSend.employeePassword;
    } else {
      // If creating new employee, send new employee details and role
      // The backend will use employeeEmail for the email field
      dataToSend.email = formData.employeeEmail; // Map new employee email to 'email' for backend
      delete dataToSend.employeeEmail;
    }
    onSubmit(dataToSend);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed z-10 inset-0 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
          &#8203;
        </span>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Add New Employee</h3>

              <div className="mt-4 flex items-center">
                <input
                  id="createNewEmployee"
                  name="createNewEmployee"
                  type="checkbox"
                  checked={createNewEmployee}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="createNewEmployee" className="ml-2 block text-sm text-gray-900">
                  Create New Employee
                </label>
              </div>

              {createNewEmployee ? (
                <>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="employeeName"
                      placeholder="Employee Name"
                      value={formData.employeeName}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                  <div className="mt-2">
                    <input
                      type="email"
                      name="employeeEmail"
                      placeholder="Employee Email"
                      value={formData.employeeEmail}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                  <div className="mt-2">
                    <input
                      type="password"
                      name="employeePassword"
                      placeholder="Employee Password"
                      value={formData.employeePassword}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                </>
              ) : (
                <div className="mt-2">
                  <input
                    type="email"
                    name="email"
                    placeholder="Existing Employee Email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
              )}

              <div className="mt-2">
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">Select Role</option>
                  <option value="employee">Employee</option>
                  {/* <option value="organisation">Organisation</option> */}
                  <option value="org_admin">Organisation Admin</option>
                  {/* Add other relevant roles as needed */}
                </select>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Add
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddEmployeeModal;
