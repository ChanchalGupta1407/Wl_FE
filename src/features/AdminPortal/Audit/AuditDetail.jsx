import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import { FaCar, FaUserClock, FaWifi, FaHouse, FaMapPin } from 'react-icons/fa6';
import { FiArrowLeft, FiCoffee, FiZap } from 'react-icons/fi';
import { LuDroplets, LuUser } from 'react-icons/lu';
import { IoAccessibility } from 'react-icons/io5';
import { BiCoffee } from 'react-icons/bi';
import {
  useEntityGetAuditsQuery,
  useApproveRejectEntityMutation,
  useGetAdminAmenityMasterDataQuery,
  useGetAdminSpaceMasterDataQuery,
} from '@/store/services/adminApi';
import Loading from '../../../components/Loading';
import ErrorBoundary from '../../../components/ErrorBoundary';

function AuditDetail() {
  const { id: entityId } = useParams();
  const navigate = useNavigate();
  const {
    data: auditsData,
    error: auditsError,
    isLoading: isAuditsLoading,
  } = useEntityGetAuditsQuery({});
  const {
    data: amenitiesData,
    error: amenitiesError,
    isLoading: isAmenitiesLoading,
  } = useGetAdminAmenityMasterDataQuery();
  const {
    data: spaceTypesData,
    error: spaceTypesError,
    isLoading: isSpaceTypesLoading,
  } = useGetAdminSpaceMasterDataQuery();
  const [approveRejectEntity, { isLoading: isUpdating }] = useApproveRejectEntityMutation();

  const [entityData, setEntityData] = useState(null);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [enlargedImage, setEnlargedImage] = useState(null);

  useEffect(() => {
    if (auditsData && auditsData.data && auditsData.data.data) {
      const entity = auditsData.data.data.find((e) => e._id === entityId);
      setEntityData(entity);
      if (entity && entity.amenities) {
        setSelectedAmenities(entity.amenities.map((a) => a.amenity.value));
      }
    }
  }, [auditsData, entityId]);

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity],
    );
  };

  const handleReject = () => setShowRejectModal(true);
  const handleCloseModal = () => {
    setShowRejectModal(false);
    setRejectReason('');
  };

  const handleSubmitReject = async (e) => {
    e.preventDefault();
    await approveRejectEntity({ entityId, status: 'rejected', rejectReason });
    setShowRejectModal(false);
    setRejectReason('');
    navigate('/admin/entityAudits');
  };

  const handleApprove = async () => {
    await approveRejectEntity({ entityId, status: 'approved' });
    navigate('/admin/entityAudits');
  };

  if (isAuditsLoading || isAmenitiesLoading || isSpaceTypesLoading) {
    return <Loading />;
  }

  if (auditsError || amenitiesError || spaceTypesError) {
    return <div>Error loading data.</div>;
  }

  if (!entityData) {
    return <div>Entity not found.</div>;
  }

  const { name, email, contact_no, address, amenities = [], spaceTypes = [] } = entityData;
  const masterAmenities = amenitiesData.data || [];
  const masterSpaceTypes = spaceTypesData.data || [];

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Audit Detail" />
      <Link
        to="/admin/entityAudits"
        className="flex items-center gap-2 text-sm text-teal-700 hover:underline px-6 mt-2 py-1"
      >
        <FiArrowLeft />
        <span>Back</span>
      </Link>

      <div className="min-h-screen bg-gray-50 px-2 py-4 md:p-6 space-y-8">
        <pre>{JSON.stringify(amenities, null, 2)}</pre>
        <pre>{JSON.stringify(spaceTypes, null, 2)}</pre>
        <div className="">
          <div className="space-y-8">
            {/* Contact Information Card */}
            <div className="bg-white border-[0.5px] rounded-[20px] border-gray-200 p-5">
              <div className="grid md:grid-cols-1 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-[#000000CC] w-16">Name</span>
                    <span className="text-[#00000099]">{name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-[#000000CC] w-16">Email</span>
                    <span className="text-[#00000099]">{email}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-medium text-[#000000CC] w-16">Contact</span>
                    <span className="text-[#00000099]">{contact_no}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="font-medium text-[#000000CC] w-16">Address</span>
                    <span className="text-[#00000099]">{address}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Amenities Section */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Amenities</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {masterAmenities.map((amenity) => {
              const IconComponent = FaWifi; // Replace with dynamic icon mapping if available
              const isSelected = amenities.some(
                (a) => a.amenity && a.amenity.value === amenity.value,
              );

              return (
                <div
                  key={amenity.value}
                  onClick={() => toggleAmenity(amenity.value)}
                  className={`group cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  <div className="p-4">
                    <div
                      className="relative mb-4 overflow-hidden rounded-lg cursor-zoom-in"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEnlargedImage(amenity.icon);
                      }}
                    >
                      <img
                        src={amenity.icon}
                        alt={amenity.value}
                        className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <div
                        className={`absolute top-3 left-3 p-2 rounded-lg ${
                          isSelected ? 'bg-green-600' : 'bg-white'
                        }`}
                      >
                        <IconComponent
                          className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-600'}`}
                        />
                      </div>
                    </div>
                    <h3
                      className={`font-semibold mb-1 ${
                        isSelected ? 'text-green-900' : 'text-gray-900'
                      }`}
                    >
                      {amenity.value}
                    </h3>
                    <p className={`text-sm ${isSelected ? 'text-green-700' : 'text-gray-600'}`}>
                      {amenity.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Space Types Section */}
        <div className="bg-white border border-gray-200 rounded-[20px] p-5">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Space Types</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {masterSpaceTypes.map((space) => {
              const IconComponent = LuUser; // Replace with dynamic icon mapping if available
              const isSelected = spaceTypes.some(
                (s) => s.spacetype && s.spacetype.value === space.value,
              );
              return (
                <div
                  key={space.value}
                  className={`group cursor-pointer rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  <div className="p-4">
                    <div
                      className="relative mb-4 cursor-zoom-in"
                      onClick={() => setEnlargedImage(space.icon)}
                    >
                      <img
                        src={space.icon}
                        alt={space.value}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <div className="absolute top-3 left-3 p-2 bg-white rounded-lg">
                        <IconComponent className="w-5 h-5 text-gray-600" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{space.value}</h3>
                    <p className="text-sm text-gray-600">{space.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end items-center">
          <button
            className="px-4 py-2 font-semibold text-red-600 border-2 border-gray-200 bg-white hover:border-gray-300 rounded-md"
            onClick={handleReject}
            disabled={isUpdating}
          >
            {isUpdating ? 'Rejecting...' : 'Reject'}
          </button>
          <button
            className="px-4 py-2 font-semibold text-green-700 border-2 border-gray-200 bg-white hover:border-gray-300 rounded-md"
            onClick={handleApprove}
            disabled={isUpdating}
          >
            {isUpdating ? 'Approving...' : 'Approve'}
          </button>
        </div>
      </div>

      {/* Reject Reason Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={handleCloseModal} />
          <div className="relative bg-white rounded-xl shadow-xl p-4 w-[80%] max-w-md mx-auto">
            <form onSubmit={handleSubmitReject}>
              <label className="block text-gray-600 mb-2">Reason / Comment</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-3 min-h-[100px] mb-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Write your reason/comment here"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-semibold"
                  disabled={isUpdating}
                >
                  {isUpdating ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enlarged Image Modal */}
      {enlargedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Blurred background */}
          <div className="absolute inset-0 backdrop-blur-sm bg-black/50"></div>

          {/* Modal content */}
          <div className="relative flex items-center justify-center p-4">
            <img
              src={enlargedImage}
              alt="Enlarged preview"
              className="max-w-[90vw] max-h-[90vh] rounded-lg shadow-lg object-contain"
              style={{
                width: 'auto',
                height: 'auto',
                minWidth: '300px',
                minHeight: '200px',
              }}
            />
            {/* Close button */}
            <button
              onClick={() => setEnlargedImage(null)}
              className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-2 shadow-md transition transform hover:scale-110 hover:bg-green-600 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const AuditDetailWithErrorBoundary = (props) => (
  <ErrorBoundary>
    <AuditDetail {...props} />
  </ErrorBoundary>
);

export default AuditDetailWithErrorBoundary;
