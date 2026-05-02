import { useState, useEffect } from 'react';
import OrganisationHeader from '../../../components/OrganisationHeader';
import { FaUser } from 'react-icons/fa';
import Icon from '../../../components/Icon/Icon';
import { useNavigate } from 'react-router-dom';
import { useAddEmployeeToOrganisationMutation } from '../../../store/services/organisationApi';
import { useSelector, useDispatch } from 'react-redux';
import toastService from '../../../utils/toastService';
import useDocumentUpload from '@/hooks/useDocumentUpload';
import {
  setProfileImage as setProfileImageAction,
  clearProfileImage,
} from '@/store/slices/employeeFormSlice';
import { RequiredLabel } from '@/utils/helperFunctions';
import Button from '../../../components/common/Button';
import CountryPhoneInput from '@/components/common/CountryPhoneInput';

const AddEmployeeForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    employeeId: '',
    dob: '',
    email: '',
    contact_no: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
    },
    workLocation: '',
    monthlyCreditPoints: '',
    status: 'active',
    profileImage: '',
  });

  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const ProfileImage = useSelector((state) => state.employeeForm.profileImage);
  const organisationId = user?.organisation_id;

  const [addEmployeeToOrganisation, { isLoading }] = useAddEmployeeToOrganisationMutation();
  const { uploadFile, isUploading } = useDocumentUpload();
  useEffect(() => {
    if (ProfileImage) {
      setFormData((prev) => ({ ...prev, profileImage: ProfileImage }));
    }
  }, [ProfileImage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value,
      },
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const response = await uploadFile({
        file,
        successMessage: 'Profile image uploaded successfully',
        errorMessage: 'Failed to upload profile image',
      });
      const imageUrl = response?.data?.imageUrl || response?.data?.fileurl;
      if (imageUrl) {
        dispatch(setProfileImageAction(imageUrl));
        setFormData((prev) => ({ ...prev, profileImage: imageUrl }));
      }
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to upload profile image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toastService.error('Employee name is required.');
      return;
    }
    if (!formData.email.trim()) {
      toastService.error('Employee email is required.');
      return;
    }
    if (!formData.contact_no.trim()) {
      toastService.error('Contact number is required.');
      return;
    }
    if (!organisationId) {
      toastService.error('Organisation ID not found.');
      return;
    }
    try {
      await addEmployeeToOrganisation({ ...formData, organisationId }).unwrap();
      toastService.success('Employee added successfully!');
      dispatch(clearProfileImage());
      navigate('/org/employee');
    } catch (error) {
      let errorMessage = 'Failed to add employee.';
      let suggestions = [];

      if (error.data?.error) {
        errorMessage = error.data.error.message || errorMessage;
        suggestions = error.data.error.details?.suggestions || [];
      } else if (error.data?.message) {
        // Handle both string and object message formats
        errorMessage =
          typeof error.data.message === 'string'
            ? error.data.message
            : error.data.message.message || errorMessage;
      }

      toastService.error(errorMessage);
    }
  };

  const handleclick = () => {
    dispatch(clearProfileImage());
    navigate('/org/employee');
  };

  return (
    <>
      <OrganisationHeader title="Employee Details" />
      <div className="pb-8 min-h-screen">
        <button
          onClick={handleclick}
          className="mt-4 pl-6 text-base font-medium hover:underline text-[#0d9488]"
        >
          ← Back
        </button>
        <form
          onSubmit={handleSubmit}
          className="p-3 md:p-6 lg:mx-3 lg:py-6 border border-gray-100 rounded-lg max-w-7xl mx-auto mt-6 bg-white"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center border rounded-md p-4 h-full bg-white justify-center">
              <div className="relative">
                <div className="w-20 h-20 md:w-24 md:h-24 xl:w-36 xl:h-36 rounded-full overflow-hidden bg-gray-50 flex items-center justify-center">
                  {ProfileImage ? (
                    <img
                      src={ProfileImage}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FaUser className="text-4xl md:text-5xl xl:text-7xl text-[#0d9488]" />
                  )}
                </div>
                <label
                  htmlFor="employee-profile-upload"
                  className="absolute -bottom-3 md:-bottom-4 -right-4 md:-right-2 bg-white p-2 rounded-full cursor-pointer border shadow-md"
                >
                  <Icon name="ProfileUpload" />
                </label>
                <input
                  id="employee-profile-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </div>
              <div className="mt-4 text-center">
                <h2 className="font-semibold">{formData.name || 'Employee Name'}</h2>

                <p className="text-sm text-gray-600">{`Employee Email: ${formData.email || 'employee@example.com'}`}</p>
              </div>
            </div>
            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Name <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="border text-sm border-gray-100 focus:outline-none focus:border-transparent rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)]"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Designation <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:border-transparent focus:ring-[var(--focus-color)]"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Employee ID <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleChange}
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:border-transparent focus:ring-[var(--focus-color)]"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    DOB <RequiredLabel />
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:border-transparent focus:ring-[var(--focus-color)]"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Email <RequiredLabel />
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:border-transparent focus:ring-[var(--focus-color)]"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Contact Number <RequiredLabel />
                  </label>
                  <CountryPhoneInput
                    value={formData.contact_no}
                    onChange={(value) => {
                      setFormData((prev) => ({ ...prev, contact_no: value }));
                    }}
                    required
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:border-transparent focus:ring-[var(--focus-color)]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm mb-1 block px-2">
                    Address <RequiredLabel />
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      name="street"
                      placeholder="Street"
                      value={formData.address.street}
                      onChange={handleAddressChange}
                      className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:border-transparent md:col-span-2"
                    />
                    <input
                      type="text"
                      name="city"
                      placeholder="City"
                      value={formData.address.city}
                      onChange={handleAddressChange}
                      className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:border-transparent focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                    <input
                      type="text"
                      name="state"
                      placeholder="State"
                      value={formData.address.state}
                      onChange={handleAddressChange}
                      className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:border-transparent focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                    <input
                      type="text"
                      name="pincode"
                      placeholder="Pincode"
                      value={formData.address.pincode}
                      onChange={handleAddressChange}
                      className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:border-transparent focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                    <input
                      type="text"
                      name="country"
                      placeholder="Country"
                      value={formData.address.country}
                      onChange={handleAddressChange}
                      className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:border-transparent focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Work Location <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="workLocation"
                    value={formData.workLocation}
                    onChange={handleChange}
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:border-transparent focus:ring-2 focus:ring-[var(--focus-color)]"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block px-2">Monthly Credit Points</label>
                  <input
                    type="text"
                    name="monthlyCreditPoints"
                    value={formData.monthlyCreditPoints}
                    onChange={handleChange}
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:outline-none focus:border-transparent focus:ring-2 focus:ring-[var(--focus-color)]"
                  />
                </div>
              </div>
              <div className="flex justify-center gap-4">
                <Button
                  type="button"
                  onClick={handleclick}
                  className="text-red-500 font-medium border border-gray-100 px-6 py-1.5 rounded-md"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#0d9488] font-medium text-white px-6 py-1.5 rounded-md "
                >
                  {isLoading ? 'Submitting...' : 'Submit'}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default AddEmployeeForm;
