import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
  useAddRemoveAmenityMutation,
  useAddRemoveSpaceTypeMutation,
} from '@/store/services/entityManagerApi';
import {
  useGetAdminAmenityMasterDataQuery,
  useGetAdminSpaceMasterDataQuery,
} from '@/store/services/adminApi';
import Loading from '@/components/Loading';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import toastService from '@/utils/toastService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';

const AdminEntityDetail = () => {
  const { id: entityId } = useParams();
  const navigate = useNavigate();

  const {
    data: entityData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetEntityDetailsQuery({ id: entityId });
  const { data: masterDataAmenities = {} } = useGetAdminAmenityMasterDataQuery();
  const { data: masterDataSpaceTypes = {} } = useGetAdminSpaceMasterDataQuery();

  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const [addRemoveAmenity] = useAddRemoveAmenityMutation();
  const [addRemoveSpaceType] = useAddRemoveSpaceTypeMutation();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contact_no: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: '',
    },
    opening_time: '',
    closing_time: '',
    status: '',
    activity_status: '',
    audit_status: '',
    images: [],
    amenities: [],
    spacetypes: [],
    gst: {
      gstNumber: '',
      fileUrl: '',
      status: '',
      isVerified: false,
      verificationResult: '',
    },
    keyHighlights: [],
    // Add other fields as needed
  });

  useEffect(() => {
    if (entityData?.data) {
      const entity = entityData.data;
      setFormData({
        name: entity.name || '',
        email: entity.email || '',
        contact_no: entity.contact_no || '',
        address: {
          street: entity.address?.street || '',
          city: entity.address?.city || '',
          state: entity.address?.state || '',
          pincode: entity.address?.pincode || '',
          country: entity.address?.country || '',
        },
        opening_time: entity.opening_time || '',
        closing_time: entity.closing_time || '',
        status: entity.status || '',
        activity_status: entity.activity_status || '',
        audit_status: entity.audit_status || '',
        images: entity.images || [],
        amenities: entity.amenities?.map((a) => ({ amenity: a._id, status: a.status })) || [],
        spacetypes: entity.spacetypes?.map((s) => ({ spacetype: s._id, status: s.status })) || [],
        gst: {
          gstNumber: entity.gst_number || '',
          fileUrl: entity.gst_certificate_url || '',
          status: entity.gst?.status || '',
          isVerified: entity.gst?.isVerified || false,
          verificationResult: entity.gst?.verificationResult || '',
        },
        keyHighlights: entity.keyHighlights || [],
        // Populate other fields
      });
    }
  }, [entityData]);

  const amenitiesMaster = (masterDataAmenities?.data?.masterData || []).map((amenity) => ({
    ...amenity,
    id: amenity._id || amenity.id,
    name: amenity.name || amenity.title || 'Unnamed Amenity',
  }));

  const spaceTypesMaster = (masterDataSpaceTypes?.data?.masterData || []).map((space) => ({
    ...space,
    id: space._id || space.id,
    name: space.name || space.title || 'Unnamed Space',
  }));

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

  const handleAmenityToggle = async (amenityId) => {
    try {
      await addRemoveAmenity({ entityId, amenityId }).unwrap();
      toastService.success('Amenity status updated successfully!');
      refetch(); // Refetch entity details to get updated amenities
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update amenity status.');
    }
  };

  const handleSpaceTypeToggle = async (spaceTypeId) => {
    try {
      await addRemoveSpaceType({ entityId, spaceTypeId }).unwrap();
      toastService.success('Space Type status updated successfully!');
      refetch(); // Refetch entity details to get updated spacetypes
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update space type status.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const toastId = toastService.loading('Updating entity...');
    try {
      await updateEntityDetails({ entityID: entityId, body: formData }).unwrap();
      toastService.update(toastId, {
        render: 'Entity updated successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
      refetch(); // Refetch to show latest data
    } catch (err) {
      toastService.update(toastId, {
        render: err?.data?.message || 'Failed to update entity.',
        type: 'error',
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  if (isLoading) return <Loading />;
  if (isError)
    return (
      <div className="text-red-500">Error: {error?.data?.message || 'Failed to load entity.'}</div>
    );

  const allFontAwesomeIcons = Object.keys(fas)
    .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
    .map((key) => fas[key].iconName);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <AdminPortalHeader title="Entity Details" />
      <div className="w-full">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-color hover:underline text-sm sm:text-lg font-bold"
        >
          &larr; Back
        </button>
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8 space-y-6">
          {/* Basic Information */}
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-600 text-sm font-medium">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Contact No.</label>
              <input
                type="text"
                name="contact_no"
                value={formData.contact_no}
                onChange={handleChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Opening Time</label>
              <input
                type="time"
                name="opening_time"
                value={formData.opening_time}
                onChange={handleChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Closing Time</label>
              <input
                type="time"
                name="closing_time"
                value={formData.closing_time}
                onChange={handleChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Activity Status</label>
              <select
                name="activity_status"
                value={formData.activity_status}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Active">Active</option>
                <option value="Deactive">Deactive</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Audit Status</label>
              <select
                name="audit_status"
                value={formData.audit_status}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Address Information */}
          <h2 className="text-xl font-semibold text-gray-800 mb-4 mt-6">Address Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-600 text-sm font-medium">Street</label>
              <input
                type="text"
                name="street"
                value={formData.address.street}
                onChange={handleAddressChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">City</label>
              <input
                type="text"
                name="city"
                value={formData.address.city}
                onChange={handleAddressChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">State</label>
              <input
                type="text"
                name="state"
                value={formData.address.state}
                onChange={handleAddressChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Pincode</label>
              <input
                type="text"
                name="pincode"
                value={formData.address.pincode}
                onChange={handleAddressChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Country</label>
              <input
                type="text"
                name="country"
                value={formData.address.country}
                onChange={handleAddressChange}
                className="form-input"
              />
            </div>
          </div>

          {/* Amenities */}
          <h2 className="text-xl font-semibold text-gray-800 mb-4 mt-6">Amenities</h2>
          <div className="flex flex-wrap gap-4">
            {amenitiesMaster.map((amenity) => {
              const isSelected = formData.amenities.some((a) => a.amenity === amenity.id);
              let DynamicIcon = null;
              if (amenity.icon && allFontAwesomeIcons.includes(amenity.icon)) {
                const iconKey = Object.keys(fas).find(
                  (key) =>
                    fas[key] && typeof fas[key] === 'object' && fas[key].iconName === amenity.icon,
                );
                if (iconKey) {
                  DynamicIcon = fas[iconKey];
                }
              }
              return (
                <div key={amenity.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`amenity-${amenity.id}`}
                    checked={isSelected}
                    onChange={() => handleAmenityToggle(amenity.id)}
                    className="mr-2 accent-teal-600"
                  />
                  <label
                    htmlFor={`amenity-${amenity.id}`}
                    className="flex items-center text-gray-700"
                  >
                    {DynamicIcon ? (
                      <FontAwesomeIcon icon={DynamicIcon} size="lg" className="mr-1" />
                    ) : (
                      <FontAwesomeIcon icon={faQuestionCircle} size="lg" className="mr-1" />
                    )}
                    {amenity.name}
                  </label>
                </div>
              );
            })}
          </div>

          {/* Space Types */}
          <h2 className="text-xl font-semibold text-gray-800 mb-4 mt-6">Space Types</h2>
          <div className="flex flex-wrap gap-4">
            {spaceTypesMaster.map((spacetype) => {
              const isSelected = formData.spacetypes.some((s) => s.spacetype === spacetype.id);
              let DynamicIcon = null;
              if (spacetype.icon && allFontAwesomeIcons.includes(spacetype.icon)) {
                const iconKey = Object.keys(fas).find(
                  (key) =>
                    fas[key] &&
                    typeof fas[key] === 'object' &&
                    fas[key].iconName === spacetype.icon,
                );
                if (iconKey) {
                  DynamicIcon = fas[iconKey];
                }
              }
              return (
                <div key={spacetype.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`spacetype-${spacetype.id}`}
                    checked={isSelected}
                    onChange={() => handleSpaceTypeToggle(spacetype.id)}
                    className="mr-2 accent-teal-600"
                  />
                  <label
                    htmlFor={`spacetype-${spacetype.id}`}
                    className="flex items-center text-gray-700"
                  >
                    {DynamicIcon ? (
                      <FontAwesomeIcon icon={DynamicIcon} size="lg" className="mr-1" />
                    ) : (
                      <FontAwesomeIcon icon={faQuestionCircle} size="lg" className="mr-1" />
                    )}
                    {spacetype.name}
                  </label>
                </div>
              );
            })}
          </div>

          {/* GST Information */}
          <h2 className="text-xl font-semibold text-gray-800 mb-4 mt-6">GST Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-600 text-sm font-medium">GST Number</label>
              <input
                type="text"
                name="gstNumber"
                value={formData.gst.gstNumber}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    gst: { ...prev.gst, gstNumber: e.target.value },
                  }))
                }
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">GST File URL</label>
              <input
                type="text"
                name="fileUrl"
                value={formData.gst.fileUrl}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    gst: { ...prev.gst, fileUrl: e.target.value },
                  }))
                }
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">GST Status</label>
              <select
                name="status"
                value={formData.gst.status}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, gst: { ...prev.gst, status: e.target.value } }))
                }
                className="form-select"
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">GST Verified</label>
              <input
                type="checkbox"
                name="isVerified"
                checked={formData.gst.isVerified}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    gst: { ...prev.gst, isVerified: e.target.checked },
                  }))
                }
                className="form-checkbox"
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-medium">Verification Result</label>
              <input
                type="text"
                name="verificationResult"
                value={formData.gst.verificationResult}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    gst: { ...prev.gst, verificationResult: e.target.value },
                  }))
                }
                className="form-input"
              />
            </div>
          </div>

          {/* Key Highlights (Simplified for now) */}
          <h2 className="text-xl font-semibold text-gray-800 mb-4 mt-6">Key Highlights</h2>
          {/* This section would need a more complex UI for adding/editing highlights */}
          <div className="space-y-2">
            {formData.keyHighlights.map((highlight, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={highlight.name}
                  readOnly
                  className="form-input flex-grow"
                />
                {/* Add edit/delete functionality for highlights if needed */}
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full text-white py-2 bg-primary rounded button focus:ring-4 focus:ring-teal-300 text-sm sm:text-base mt-6"
          >
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminEntityDetail;
