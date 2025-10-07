import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  useGetPendingAuditsQuery,
  useApproveAmenityAuditMutation,
  useRejectAmenityAuditMutation,
  useApproveSpaceTypeAuditMutation,
  useRejectSpaceTypeAuditMutation,
  useApproveGstAuditMutation,
  useRejectGstAuditMutation,
} from '@/store/services/adminApi';
import DashboardHeader from '@/components/DashboardHeader';
import toastService from '@/utils/toastService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getFontAwesomeIcon } from '@/utils/icons';

const AdminAuditPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Redirect if not admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/unauthorized');
    }
  }, [user, navigate]);

  const { data: pendingAudits, isLoading, isError, error } = useGetPendingAuditsQuery();

  const [approveAmenity] = useApproveAmenityAuditMutation();
  const [rejectAmenity] = useRejectAmenityAuditMutation();
  const [approveSpaceType] = useApproveSpaceTypeAuditMutation();
  const [rejectSpaceType] = useRejectSpaceTypeAuditMutation();
  const [approveGst] = useApproveGstAuditMutation();
  const [rejectGst] = useRejectGstAuditMutation();

  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [currentAuditItem, setCurrentAuditItem] = useState(null);

  const handleApprove = async (entityId, itemId, itemType) => {
    try {
      let result;
      if (itemType === 'amenity') {
        result = await approveAmenity({ entityId, amenityId: itemId }).unwrap();
      } else if (itemType === 'spacetype') {
        result = await approveSpaceType({ entityId, spacetypeId: itemId }).unwrap();
      } else if (itemType === 'gst') {
        result = await approveGst(entityId).unwrap();
      }
      toastService.success(`${itemType} approved successfully!`);
    } catch (err) {
      toastService.error(err?.data?.message || `Failed to approve ${itemType}.`);
    }
  };

  const handleRejectClick = (entityId, itemId, itemType) => {
    setCurrentAuditItem({ entityId, itemId, itemType });
    setShowRejectModal(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectionReason.trim()) {
      toastService.error('Rejection reason cannot be empty.');
      return;
    }
    try {
      let result;
      const { entityId, itemId, itemType } = currentAuditItem;
      if (itemType === 'amenity') {
        result = await rejectAmenity({ entityId, amenityId: itemId, rejectionReason }).unwrap();
      } else if (itemType === 'spacetype') {
        result = await rejectSpaceType({ entityId, spacetypeId: itemId, rejectionReason }).unwrap();
      } else if (itemType === 'gst') {
        result = await rejectGst({ entityId, rejectionReason }).unwrap();
      }
      toastService.success(`${itemType} rejected successfully!`);
      setShowRejectModal(false);
      setRejectionReason('');
    } catch (err) {
      toastService.error(err?.data?.message || `Failed to reject ${itemType}.`);
    }
  };

  if (isLoading) return <div>Loading pending audits...</div>;
  if (isError) return <div>Error: {error?.data?.message || 'Failed to fetch audits'}</div>;

  return (
    <div className="p-4">
      <DashboardHeader title="Admin Audit Management" />

      <div className="mt-6">
        {pendingAudits && pendingAudits.length > 0 ? (
          pendingAudits.map((entity) => (
            <div key={entity._id} className="bg-white shadow-md rounded-lg p-4 mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Entity: {entity.name}</h3>
              <p className="text-sm text-gray-600 mb-2">ID: {entity._id}</p>

              {/* Amenities Audit */}
              {entity.amenities &&
                entity.amenities.filter((a) => a.status === 'Pending').length > 0 && (
                  <div className="mt-4 border-t pt-4">
                    <h4 className="font-medium text-gray-700">Pending Amenities:</h4>
                    {entity.amenities
                      .filter((a) => a.status === 'Pending')
                      .map((amenity) => (
                        <div
                          key={amenity._id}
                          className="flex items-center justify-between bg-gray-50 p-3 rounded-md mt-2"
                        >
                          <span>{amenity.amenity?.value || 'N/A'}</span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(entity._id, amenity._id, 'amenity')}
                              className="bg-green-500 text-white px-3 py-1 rounded-md text-sm hover:bg-green-600"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectClick(entity._id, amenity._id, 'amenity')}
                              className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

              {/* Space Types Audit */}
              {entity.spacetypes &&
                entity.spacetypes.filter((s) => s.status === 'Pending').length > 0 && (
                  <div className="mt-4 border-t pt-4">
                    <h4 className="font-medium text-gray-700">Pending Space Types:</h4>
                    {entity.spacetypes
                      .filter((s) => s.status === 'Pending')
                      .map((spacetype) => (
                        <div
                          key={spacetype._id}
                          className="flex items-center justify-between bg-gray-50 p-3 rounded-md mt-2"
                        >
                          <span>{spacetype.spacetype?.value || 'N/A'}</span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(entity._id, spacetype._id, 'spacetype')}
                              className="bg-green-500 text-white px-3 py-1 rounded-md text-sm hover:bg-green-600"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() =>
                                handleRejectClick(entity._id, spacetype._id, 'spacetype')
                              }
                              className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

              {/* GST Audit */}
              {entity.gst && entity.gst.status === 'Pending' && (
                <div className="mt-4 border-t pt-4">
                  <h4 className="font-medium text-gray-700">Pending GST Verification:</h4>
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-md mt-2">
                    <span>GST Number: {entity.gst.gstNumber}</span>
                    {entity.gst.fileUrl && (
                      <a
                        href={entity.gst.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline text-sm"
                      >
                        View Certificate
                      </a>
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(entity._id, null, 'gst')}
                        className="bg-green-500 text-white px-3 py-1 rounded-md text-sm hover:bg-green-600"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectClick(entity._id, null, 'gst')}
                        className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-gray-600">No pending audits found.</div>
        )}
      </div>

      {/* Rejection Reason Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Reason for Rejection</h3>
            <textarea
              className="w-full p-2 border rounded-md mb-4"
              rows="4"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter reason for rejection..."
            ></textarea>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAuditPage;
