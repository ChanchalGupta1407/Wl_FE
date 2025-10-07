import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { getFontAwesomeIcon } from '../../../utils/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  useGetEntityAuditByIdQuery,
  useApproveRejectEntityMutation,
  useApproveAmenityAuditMutation,
  useRejectAmenityAuditMutation,
  useApproveSpaceTypeAuditMutation,
  useRejectSpaceTypeAuditMutation,
  useApproveGstAuditMutation,
  useRejectGstAuditMutation,
  useGetAdminAmenityMasterDataQuery,
  useGetAdminSpaceMasterDataQuery,
} from '@/store/services/adminApi';
import Loading from '../../../components/Loading';
import { ErrorBoundary } from 'react-error-boundary';
import toastService from '@/utils/toastService';
import AuditItemDetails from './AuditItemDetails';

export function AuditDetail() {
  const { entityId, auditType, auditItemId } = useParams();
  const navigate = useNavigate();

  const {
    data: entityAuditData,
    error: auditsError,
    isLoading: isAuditsLoading,
  } = useGetEntityAuditByIdQuery(entityId);

  console.log('AuditDetail - entityAuditData:', entityAuditData);
  console.log('AuditDetail - auditsError:', auditsError);
  console.log('AuditDetail - isAuditsLoading:', isAuditsLoading);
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
  const [approveAmenity] = useApproveAmenityAuditMutation();
  const [rejectAmenity] = useRejectAmenityAuditMutation();
  const [approveSpaceType] = useApproveSpaceTypeAuditMutation();
  const [rejectSpaceType] = useRejectSpaceTypeAuditMutation();
  const [approveGst] = useApproveGstAuditMutation();
  const [rejectGst] = useRejectGstAuditMutation();

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [enlargedImage, setEnlargedImage] = useState(null);

  const handleReject = () => setShowRejectModal(true);
  const handleCloseModal = () => {
    setShowRejectModal(false);
    setRejectReason('');
  };

  const handleSubmitReject = async (e) => {
    e.preventDefault();
    try {
      if (auditType === 'Amenity' && auditItemId) {
        const amenityId = auditItemId.split('-')[2];
        await rejectAmenity({ entityId, amenityId, rejectionReason: rejectReason }).unwrap();
      } else if (auditType === 'SpaceType' && auditItemId) {
        const spacetypeId = auditItemId.split('-')[2];
        await rejectSpaceType({ entityId, spacetypeId, rejectionReason: rejectReason }).unwrap();
      } else if (auditType === 'GST') {
        await rejectGst({ entityId, rejectionReason: rejectReason }).unwrap();
      }

      toastService.success(`${auditType} rejected successfully!`);
      setShowRejectModal(false);
      setRejectReason('');
      navigate('/admin/entityAudits');
    } catch (error) {
      console.error('Failed to reject audit item:', error);
      toastService.error(error?.data?.message || `Failed to reject ${auditType}.`);
    }
  };

  const handleApprove = async () => {
    try {
      if (auditType === 'Amenity' && auditItemId) {
        const amenityId = auditItemId.split('-')[2];
        await approveAmenity({ entityId, amenityId }).unwrap();
      } else if (auditType === 'SpaceType' && auditItemId) {
        const spacetypeId = auditItemId.split('-')[2];
        await approveSpaceType({ entityId, spacetypeId }).unwrap();
      } else if (auditType === 'GST') {
        await approveGst(entityId).unwrap();
      }

      toastService.success(`${auditType} approved successfully!`);

      navigate('/admin/entityAudits');
    } catch (error) {
      console.error('Failed to approve audit item:', error);
      toastService.error(error?.data?.message || `Failed to approve ${auditType}.`);
    }
  };

  if (isAuditsLoading || isAmenitiesLoading || isSpaceTypesLoading) {
    return <Loading />;
  }

  if (auditsError || amenitiesError || spaceTypesError) {
    return <div>Error loading data.</div>;
  }

  if (!entityAuditData || !entityAuditData.body) {
    return <div>Entity not found.</div>;
  }

  const {
    name,
    email,
    contact_no,
    address,
    amenities = [],
    spaceTypes = [],
  } = entityAuditData.body;
  const masterAmenities = amenitiesData.data || [];
  const masterSpaceTypes = spaceTypesData.data || [];

  const auditItem =
    auditType === 'Amenity'
      ? amenities.find((a) => a._id === auditItemId.split('-')[2])
      : auditType === 'SpaceType'
        ? spaceTypes.find((s) => s._id === auditItemId.split('-')[2])
        : null;

  return (
    <div className="w-full h-full min-h-screen">
      <Link
        to="/admin/entityAudits"
        className="flex items-center gap-2 text-sm text-teal-700 hover:underline px-6 mt-2 py-1"
      >
        <FiArrowLeft />
        <span>Back</span>
      </Link>

      <div className="min-h-screen bg-gray-50 px-2 py-4 md:p-6 space-y-8">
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
        {auditItem && (
          <AuditItemDetails
            item={auditItem}
            masterData={auditType === 'Amenity' ? masterAmenities : masterSpaceTypes}
            enlargedImage={enlargedImage}
            setEnlargedImage={setEnlargedImage}
          />
        )}
        {auditType === 'Amenity' && (
          <div className="bg-white border border-gray-200 rounded-[20px] p-5">
            <h2
              className={`text-xl font-semibold mb-6 ${auditType === 'Amenity' ? 'text-teal-600' : 'text-gray-900'}`}
            >
              Amenities {auditType === 'Amenity' && '(Selected for Audit)'}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {masterAmenities.map((amenity) => {
                const DynamicIcon = getFontAwesomeIcon(amenity.icon);
                const isSelected = amenities.some(
                  (a) => a.amenity && a.amenity.value === amenity.value,
                );

                return (
                  <div
                    key={amenity.value}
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
                          {DynamicIcon && (
                            <FontAwesomeIcon
                              icon={DynamicIcon}
                              className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-600'}`}
                            />
                          )}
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
        )}

        {auditType === 'SpaceType' && (
          <div className="bg-white border border-gray-200 rounded-[20px] p-5">
            <h2
              className={`text-xl font-semibold mb-6 ${auditType === 'SpaceType' ? 'text-teal-600' : 'text-gray-900'}`}
            >
              Space Types {auditType === 'SpaceType' && '(Selected for Audit)'}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {masterSpaceTypes.map((space) => {
                const DynamicIcon = getFontAwesomeIcon(space.icon);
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
                          {DynamicIcon && (
                            <FontAwesomeIcon
                              icon={DynamicIcon}
                              className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-600'}`}
                            />
                          )}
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
        )}

        {auditType === 'GST' && entityAuditData.body.gst && (
          <div className="bg-white border border-gray-200 rounded-[20px] p-5">
            <h2 className="text-xl font-semibold mb-6 text-teal-600">
              GST Verification (Selected for Audit)
            </h2>
            <div className="flex items-center justify-between bg-gray-50 p-3 rounded-md mt-2">
              <span>GST Number: {entityAuditData.body.gst.gstNumber}</span>
              {entityAuditData.body.gst.fileUrl && (
                <a
                  href={entityAuditData.body.gst.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline text-sm"
                >
                  View Certificate
                </a>
              )}
            </div>
          </div>
        )}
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
