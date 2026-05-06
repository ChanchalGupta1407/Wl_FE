import React, { useState } from 'react';

const AddOrganisationModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    contact_no: '',
    ownerId: '',
    ownerName: '',
    ownerEmail: '',
    ownerPassword: '',
  });
  const [createNewOwner, setCreateNewOwner] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (e) => {
    setCreateNewOwner(e.target.checked);
    // Clear ownerId if creating new owner, and clear new owner fields if using existing ownerId
    setFormData({
      ...formData,
      ownerId: e.target.checked ? '' : formData.ownerId,
      ownerName: e.target.checked ? formData.ownerName : '',
      ownerEmail: e.target.checked ? formData.ownerEmail : '',
      ownerPassword: e.target.checked ? formData.ownerPassword : '',
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSend = { ...formData };

    if (!createNewOwner) {
      // If not creating new owner, only send ownerId
      delete dataToSend.ownerName;
      delete dataToSend.ownerEmail;
      delete dataToSend.ownerPassword;
    } else {
      // If creating new owner, only send new owner details
      delete dataToSend.ownerId;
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
              <h2 className="text-lg leading-6 font-medium ">Add New Organisation</h2>
              <div className="mt-2">
                <input
                  type="text"
                  name="companyName"
                  placeholder="Company Name"
                  value={formData.companyName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div className="mt-2">
                <input
                  type="email"
                  name="email"
                  placeholder="Organisation Email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>
              <div className="mt-2">
                <input
                  type="text"
                  name="contact_no"
                  placeholder="Organisation Contact Number"
                  value={formData.contact_no}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                />
              </div>

              <div className="mt-4 flex items-center">
                <input
                  id="createNewOwner"
                  name="createNewOwner"
                  type="checkbox"
                  checked={createNewOwner}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 text-[#0d9488] focus:ring-[#20b08e] border-gray-300 rounded"
                />
                <label htmlFor="createNewOwner" className="ml-2 block text-sm ">
                  Create New Owner
                </label>
              </div>

              {createNewOwner ? (
                <>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="ownerName"
                      placeholder="Owner Name"
                      autoComplete="name"
                      value={formData.ownerName}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                  <div className="mt-2">
                    <input
                      type="email"
                      name="ownerEmail"
                      placeholder="Owner Email"
                      autoComplete="email"
                      value={formData.ownerEmail}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                  <div className="mt-2">
                    <input
                      type="password"
                      name="ownerPassword"
                      placeholder="Owner Password"
                      autoComplete="new-password"
                      value={formData.ownerPassword}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                </>
              ) : (
                <div className="mt-2">
                  <input
                    type="text"
                    name="ownerId"
                    placeholder="Owner User ID"
                    value={formData.ownerId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
              )}
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-[#0d9488] text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm"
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

export default AddOrganisationModal;
