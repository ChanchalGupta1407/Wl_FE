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
import SectionHeader from '@/components/SectionHeader';
import AdminAmenityCard from '@/components/Admin/AdminAmenityCard';
import AdminSpaceTypeCard from '@/components/Admin/AdminSpaceTypeCard';
import GSTCard from '@/components/GSTCard';
import {
  useUploadDocumentMutation,
  useGetVerifiedMutation,
} from '@/store/services/entityManagerApi';
import {
  useApproveAmenityAuditMutation,
  useRejectAmenityAuditMutation,
  useApproveSpaceTypeAuditMutation,
  useRejectSpaceTypeAuditMutation,
  useApproveGstAuditMutation,
  useRejectGstAuditMutation,
} from '@/store/services/adminApi';
import { processEntityData } from '@/utils/auditHelpers';
import { Button } from '@mui/material';
import { FaArrowLeft } from 'react-icons/fa'; // Import FaArrowLeft
import ConfirmationModal from '@/components/common/ConfirmationModal';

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

  // Audit states
  const [isAmenitiesOpen, setIsAmenitiesOpen] = useState(true);
  const [isSpaceTypeOpen, setIsSpaceTypeOpen] = useState(true);
  const [isGSTOpen, setIsGSTOpen] = useState(true);
  const [isAuditVerificationOpen, setIsAuditVerificationOpen] = useState(false);
  const [uploadedAmenities, setUploadedAmenities] = useState({});
  const [uploadedSpaceTypes, setUploadedSpaceTypes] = useState({});
  const [uploadedGST, setUploadedGST] = useState(false);
  const [gstFileName, setGstFileName] = useState('');
  const [uploadedGstUrl, setUploadedGstUrl] = useState('');
  const [verificationResponse, setVerificationResponse] = useState(null);
  const [displayAmenities, setDisplayAmenities] = useState([]);
  const [displaySpaceTypes, setDisplaySpaceTypes] = useState([]);
  const [gstNumber, setGstNumber] = useState('');

  // Modal states for rejection reason
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalConfirmAction, setModalConfirmAction] = useState(() => () => {});
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [currentVerificationItem, setCurrentVerificationItem] = useState(null);

  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();
  const [getVerified] = useGetVerifiedMutation();

  const [approveAmenityAudit] = useApproveAmenityAuditMutation();
  const [rejectAmenityAudit] = useRejectAmenityAuditMutation();
  const [approveSpaceTypeAudit] = useApproveSpaceTypeAuditMutation();
  const [rejectSpaceTypeAudit] = useRejectSpaceTypeAuditMutation();
  const [approveGstAudit] = useApproveGstAuditMutation();
  const [rejectGstAudit] = useRejectGstAuditMutation();

  const handleManualVerifyAmenity = async (amenityId, status) => {
    if (status === 'Approved') {
      try {
        await approveAmenityAudit({ entityId, amenityId }).unwrap();
        toastService.success('Amenity approved successfully!');
        refetch();
      } catch (err) {
        toastService.error(err?.data?.message || 'Failed to update amenity status.');
      }
    } else {
      // For rejection, open the modal to get a reason
      setIsModalOpen(true);
      setModalTitle('Reject Amenity');
      setModalMessage('Please provide a reason for rejecting this amenity:');
      setRejectionReasonInput(''); // Clear previous input
      setCurrentVerificationItem({ type: 'amenity', id: amenityId, status: 'Rejected' });
      setModalConfirmAction(() => async (reason) => {
        if (!reason.trim()) {
          toastService.error('Rejection reason is required.');
          return;
        }
        try {
          await rejectAmenityAudit({ entityId, amenityId, rejectionReason: reason }).unwrap();
          toastService.success('Amenity rejected successfully!');
          refetch();
          setIsModalOpen(false);
        } catch (err) {
          toastService.error(err?.data?.message || 'Failed to update amenity status.');
        }
      });
    }
  };

  const handleManualVerifySpaceType = async (spaceTypeId, status) => {
    if (status === 'Approved') {
      try {
        await approveSpaceTypeAudit({ entityId, spacetypeId: spaceTypeId }).unwrap();
        toastService.success('Space Type approved successfully!');
        refetch();
      } catch (err) {
        toastService.error(err?.data?.message || 'Failed to update space type status.');
      }
    } else {
      // For rejection, open the modal to get a reason
      setIsModalOpen(true);
      setModalTitle('Reject Space Type');
      setModalMessage('Please provide a reason for rejecting this space type:');
      setRejectionReasonInput(''); // Clear previous input
      setCurrentVerificationItem({ type: 'spaceType', id: spaceTypeId, status: 'Rejected' });
      setModalConfirmAction(() => async (reason) => {
        if (!reason.trim()) {
          toastService.error('Rejection reason is required.');
          return;
        }
        try {
          await rejectSpaceTypeAudit({
            entityId,
            spacetypeId: spaceTypeId,
            rejectionReason: reason,
          }).unwrap();
          toastService.success('Space Type rejected successfully!');
          refetch();
          setIsModalOpen(false);
        } catch (err) {
          toastService.error(err?.data?.message || 'Failed to update space type status.');
        }
      });
    }
  };

  const handleManualVerifyGst = async (status) => {
    if (status === 'Approved') {
      try {
        await approveGstAudit(entityId).unwrap();
        toastService.success('GST approved successfully!');
        refetch();
      } catch (err) {
        toastService.error(err?.data?.message || 'Failed to update GST status.');
      }
    } else {
      // For rejection, open the modal to get a reason
      setIsModalOpen(true);
      setModalTitle('Reject GST Certificate');
      setModalMessage('Please provide a reason for rejecting this GST certificate:');
      setRejectionReasonInput(''); // Clear previous input
      setCurrentVerificationItem({ type: 'gst', id: 'gst', status: 'Rejected' });
      setModalConfirmAction(() => async (reason) => {
        if (!reason.trim()) {
          toastService.error('Rejection reason is required.');
          return;
        }
        try {
          await rejectGstAudit({ entityId, rejectionReason: reason }).unwrap();
          toastService.success('GST rejected successfully!');
          refetch();
          setIsModalOpen(false);
        } catch (err) {
          toastService.error(err?.data?.message || 'Failed to update GST status.');
        }
      });
    }
  };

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

      // Populate audit-related states
      if (entity.gst?.gstNumber) {
        setGstNumber(entity.gst.gstNumber);
      }
      if (entity.gst?.fileUrl) {
        setUploadedGstUrl(entity.gst.fileUrl);
        setUploadedGST(true);
        if (entity.gst?.fileName) {
          setGstFileName(entity.gst.fileName);
        } else {
          const urlParts = entity.gst.fileUrl.split('/');
          const filename = urlParts[urlParts.length - 1] || 'gst_certificate.pdf';
          setGstFileName(filename);
        }
      }

      // Use processEntityData for consistent display data
      const { displayData: processedAmenities, existingUploads: initialUploadedAmenities } =
        processEntityData(entity.amenities, masterDataAmenities.masterData || [], 'amenity');
      setDisplayAmenities(processedAmenities);
      setUploadedAmenities(initialUploadedAmenities);

      const { displayData: processedSpaceTypes, existingUploads: initialUploadedSpaceTypes } =
        processEntityData(entity.spacetypes, masterDataSpaceTypes.masterData || [], 'spacetype');
      setDisplaySpaceTypes(processedSpaceTypes);
      setUploadedSpaceTypes(initialUploadedSpaceTypes);
    }
  }, [entityData, masterDataAmenities, masterDataSpaceTypes]);

  const amenitiesMaster = (masterDataAmenities?.data?.masterData || []).map((amenity) => {
    const entityAmenity = formData.amenities.find((a) => a.amenity === amenity.id);
    return {
      ...amenity,
      id: amenity._id || amenity.id,
      name: amenity.name || amenity.title || 'Unnamed Amenity',
      imageUrl: entityAmenity?.imageUrl,
      status: entityAmenity?.status,
      verificationResult: entityAmenity?.verificationResult,
    };
  });

  const spaceTypesMaster = (masterDataSpaceTypes?.data?.masterData || []).map((space) => {
    const entitySpaceType = formData.spacetypes.find((s) => s.spacetype === space.id);
    return {
      ...space,
      id: space._id || space.id,
      name: space.name || space.title || 'Unnamed Space',
      imageUrl: entitySpaceType?.imageUrl,
      status: entitySpaceType?.status,
      verificationResult: entitySpaceType?.verificationResult,
    };
  });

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

  // Generic upload handler
  const handleDocumentUpload = async (file, id, type, documentType = null) => {
    if (!file) return null;

    try {
      const response = await uploadDocument({
        file,
        entityId: id,
        entityType: type,
        documentType,
      }).unwrap();
      refetch();
      return response;
    } catch (err) {
      console.error(`${type} upload failed:`, err);
      throw err;
    }
  };

  const handleAmenitiesUpload = async (e, amenityId) => {
    const file = e.target.files[0];
    if (!file) return;
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (!validImageTypes.includes(file.type)) {
      toastService.error('Please upload only JPEG, JPG, or PNG images');
      return;
    }
    const toastId = toastService.loading('Uploading amenity image...');

    try {
      const response = await handleDocumentUpload(file, entityId, 'amenity');

      setUploadedAmenities((prev) => ({
        ...prev,
        [amenityId]: {
          url: response.imageUrl || response.fileUrl,
          uploaded: true,
          fileName: file.name,
        },
      }));

      setDisplayAmenities((prev) =>
        prev.map((a) =>
          a.id === amenityId ? { ...a, imageUrl: response.imageUrl || response.fileUrl } : a,
        ),
      );

      toastService.update(toastId, {
        render: 'Amenity image uploaded successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error('Amenity upload error:', err);
      toastService.update(toastId, {
        render: 'Failed to upload amenity image. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    }
  };

  const handleSpaceTypesUpload = async (e, spaceTypeId) => {
    const file = e.target.files[0];
    if (!file) return;
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (!validImageTypes.includes(file.type)) {
      toastService.error('Please upload only JPEG, JPG, or PNG images');
      return;
    }
    const toastId = toastService.loading('Uploading space type image...');

    try {
      const response = await handleDocumentUpload(file, entityId, 'spaceType');

      setUploadedSpaceTypes((prev) => ({
        ...prev,
        [spaceTypeId]: {
          url: response.imageUrl || response.fileUrl,
          uploaded: true,
          fileName: file.name,
        },
      }));

      setDisplaySpaceTypes((prev) =>
        prev.map((s) =>
          s.id === spaceTypeId ? { ...s, imageUrl: response.imageUrl || response.fileUrl } : s,
        ),
      );

      toastService.update(toastId, {
        render: 'Space type image uploaded successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error('Space Type upload error:', err);
      toastService.update(toastId, {
        render: 'Failed to upload space type image. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    }
  };

  // GST Upload Handler
  const handleGSTUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const validDocumentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (![...validImageTypes, ...validDocumentTypes].includes(file.type)) {
      toastService.error(
        'Invalid file format. Please upload JPEG, JPG, PNG images or PDF/DOC/DOCX documents',
      );
      return;
    }
    const toastId = toastService.loading('Uploading GST certificate...');

    try {
      const response = await handleDocumentUpload(file, entityId, 'gst', 'gst_certificate');
      setUploadedGST(true);
      setGstFileName(response.fileName || file.name);
      setUploadedGstUrl(response.fileUrl);
      toastService.update(toastId, {
        render: 'GST certificate uploaded successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error('GST upload error:', err);
      toastService.update(toastId, {
        render: 'Failed to upload GST certificate. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    }
  };

  // Create request body for audit verification
  const createRequestBody = () => {
    const verifications = [];

    displayAmenities.forEach((amenity) => {
      const isPendingOrRejected = amenity.status !== 'Approved';
      const hasNewUpload = !!uploadedAmenities[amenity.id]?.url;
      const imageUrlToSend = uploadedAmenities[amenity.id]?.url || amenity.imageUrl;

      if (isPendingOrRejected && hasNewUpload && imageUrlToSend) {
        verifications.push({
          type: 'amenity',
          id: amenity.id,
          imageUrl: imageUrlToSend,
        });
      }
    });

    displaySpaceTypes.forEach((spaceType) => {
      const isPendingOrRejected = spaceType.status !== 'Approved';
      const hasNewUpload = !!uploadedSpaceTypes[spaceType.id]?.url;
      const imageUrlToSend = uploadedSpaceTypes[spaceType.id]?.url || spaceType.imageUrl;

      if (isPendingOrRejected && hasNewUpload && imageUrlToSend) {
        verifications.push({
          type: 'spaceType',
          id: spaceType.id,
          imageUrl: imageUrlToSend,
        });
      }
    });

    if (gstNumber && uploadedGstUrl) {
      const isGstPendingOrRejected = entityData?.data?.gst?.status?.toLowerCase() !== 'approved';
      const hasNewGstUpload = uploadedGST;

      if (isGstPendingOrRejected && hasNewGstUpload) {
        verifications.push({
          type: 'gst',
          gstNumber: gstNumber,
          imageUrl: uploadedGstUrl,
        });
      }
    }

    return {
      entityId: entityId,
      verifications: verifications,
    };
  };

  // Submit for verification
  const handleSubmitAudit = async () => {
    const requestBody = createRequestBody();

    const gstVerification = requestBody.verifications.find((v) => v.type === 'gst');

    if (gstVerification) {
      if (!gstVerification.gstNumber || !gstVerification.gstNumber.trim()) {
        toastService.error('Please enter GST number.');
        return;
      }

      const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (!gstRegex.test(gstVerification.gstNumber)) {
        toastService.error('Invalid GST number format.');
        return;
      }

      if (!gstVerification.imageUrl) {
        toastService.error('Please upload GST certificate.');
        return;
      }
    }

    const missingAmenityImage = requestBody.verifications.find(
      (v) => v.type === 'amenity' && !v.imageUrl,
    );
    if (missingAmenityImage) {
      const amenityName =
        displayAmenities.find((a) => a.id === missingAmenityImage.id)?.title || 'an amenity';
      toastService.error(`Please upload an image for amenity: ${amenityName}`);
      return;
    }

    const missingSpaceTypeImage = requestBody.verifications.find(
      (v) => v.type === 'spaceType' && !v.imageUrl,
    );
    if (missingSpaceTypeImage) {
      const spaceTypeName =
        displaySpaceTypes.find((s) => s.id === missingSpaceTypeImage.id)?.title || 'a space type';
      toastService.error(`Please upload an image for space type: ${spaceTypeName}`);
      return;
    }

    try {
      const response = await getVerified(requestBody).unwrap();
      const processedResponse = {
        verifiedAmenities: [],
        verifiedSpaceType: [],
        gst_verification: null,
      };

      response.data.map((item) => {
        if (item.type === 'amenity') {
          processedResponse.verifiedAmenities.push({
            id: item.id,
            status: item.status.toUpperCase(),
            description: item.verificationDetails, // Corrected from verificationResults
          });
        } else if (item.type === 'spaceType') {
          processedResponse.verifiedSpaceType.push({
            id: item.id,
            status: item.status.toUpperCase(),
            description: item.verificationDetails, // Corrected from verificationResults
          });
        } else if (item.type === 'gst') {
          processedResponse.gst_verification = {
            status: item.status.toUpperCase(),
            statusReason: item.verificationDetails, // Corrected from verificationResults
          };
        }
      });

      setVerificationResponse(processedResponse);
      toastService.success('Verification request submitted successfully!');
    } catch (error) {
      console.error('Verification error:', error);
      toastService.error('Failed to submit verification request. Please try again.');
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
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center text-gray-600 hover:text-gray-800 text-sm font-medium transition-colors duration-200"
          aria-label="back"
        >
          <FaArrowLeft className="mr-2" /> Back to Entities
        </button>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-8">Entity Details</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information Card */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">
              Basic Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact No.</label>
                <input
                  type="text"
                  name="contact_no"
                  value={formData.contact_no}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Opening Time</label>
                <input
                  type="time"
                  name="opening_time"
                  value={formData.opening_time}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Closing Time</label>
                <input
                  type="time"
                  name="closing_time"
                  value={formData.closing_time}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Activity Status
                </label>
                <select
                  name="activity_status"
                  value={formData.activity_status}
                  onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  <option value="Active">Active</option>
                  <option value="Deactive">Deactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Audit Status</label>
                <select
                  name="audit_status"
                  value={formData.audit_status}
                  onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Address Information Card */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">
              Address Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street</label>
                <input
                  type="text"
                  name="street"
                  value={formData.address.street}
                  onChange={handleAddressChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.address.city}
                  onChange={handleAddressChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.address.state}
                  onChange={handleAddressChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.address.pincode}
                  onChange={handleAddressChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                <input
                  type="text"
                  name="country"
                  value={formData.address.country}
                  onChange={handleAddressChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Key Highlights Card */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">Key Highlights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formData.keyHighlights.map((highlight, index) => (
                <div
                  key={index}
                  className="flex items-center p-3 border border-gray-200 rounded-md bg-gray-50"
                >
                  <span className="text-gray-700 font-medium">{highlight.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Images Card */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">Images</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {formData.images.map((imageUrl, index) => (
                <div
                  key={index}
                  className="relative w-full h-32 rounded-lg overflow-hidden shadow-md group"
                >
                  <img
                    src={imageUrl}
                    alt={`Entity Image ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <a
                      href={imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white text-xl"
                    >
                      &#x1F50D; {/* Magnifying Glass Icon */}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Availability Card */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">
              Weekly Availability
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(entityData?.data?.weeklyAvailability || {}).map(
                ([day, availability]) => (
                  <div
                    key={day}
                    className="flex justify-between items-center p-3 border border-gray-200 rounded-lg shadow-sm bg-gray-50"
                  >
                    <span className="font-medium text-gray-700">{day}</span>
                    <span
                      className={`font-semibold ${availability.status === 'Open' ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {availability.status === 'Open'
                        ? `${availability.open} - ${availability.close}`
                        : 'Closed'}
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Audit Verification Section Card */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            <SectionHeader
              title="Audit Verification"
              isOpen={isAuditVerificationOpen}
              onToggle={() => setIsAuditVerificationOpen(!isAuditVerificationOpen)}
              infoText="Manage verification status of amenities, space types, and GST"
            />
            {isAuditVerificationOpen && (
              <div className="space-y-6 mt-6">
                {/* Amenities */}
                <SectionHeader
                  title="Amenities"
                  isOpen={isAmenitiesOpen}
                  onToggle={() => setIsAmenitiesOpen(!isAmenitiesOpen)}
                  infoText="Upload valid images to get each of your selected amenities verified"
                />
                {isAmenitiesOpen && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {displayAmenities.map((amenity) => {
                      const rejectionReason =
                        amenity.status === 'Rejected' ? amenity.verificationResult : null;
                      const approvalMessage =
                        amenity.status === 'Approved' ? amenity.verificationResult : null;
                      const uploaded =
                        uploadedAmenities[amenity.id]?.uploaded || !!amenity.imageUrl;
                      const fileName = uploadedAmenities[amenity.id]?.fileName;

                      return (
                        <AdminAmenityCard
                          key={amenity.id}
                          title={amenity.title}
                          description={amenity.description} // Pass description
                          uploaded={uploaded}
                          icon={amenity.icon}
                          imageUrl={amenity.imageUrl}
                          fileName={fileName}
                          rejectionReason={rejectionReason}
                          approvalMessage={approvalMessage}
                          auditStatus={amenity.status} // Pass the actual audit status
                          amenityId={amenity.id}
                          onManualVerify={handleManualVerifyAmenity} // Pass manual verification handler
                        />
                      );
                    })}
                  </div>
                )}

                {/* Space Types */}
                <SectionHeader
                  title="Space Types"
                  isOpen={isSpaceTypeOpen}
                  onToggle={() => setIsSpaceTypeOpen(!isSpaceTypeOpen)}
                  infoText="Upload valid images to get each of your selected space types verified"
                />
                {isSpaceTypeOpen && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {displaySpaceTypes.map((spaceType) => {
                      const rejectionReason =
                        spaceType.status === 'Rejected' ? spaceType.verificationResult : null;
                      const approvalMessage =
                        spaceType.status === 'Approved' ? spaceType.verificationResult : null;
                      const uploaded =
                        uploadedSpaceTypes[spaceType.id]?.uploaded || !!spaceType.imageUrl;
                      const fileName = uploadedSpaceTypes[spaceType.id]?.fileName;

                      return (
                        <AdminSpaceTypeCard
                          key={`spacetype-${spaceType.id}`}
                          title={spaceType.title}
                          description={spaceType.description} // Pass description
                          uploaded={uploaded}
                          fileName={fileName}
                          rejectionReason={rejectionReason}
                          approvalMessage={approvalMessage}
                          icon={spaceType.icon}
                          imageUrl={spaceType.imageUrl}
                          auditStatus={spaceType.status} // Pass the actual audit status
                          spaceTypeId={spaceType.id}
                          onManualVerify={handleManualVerifySpaceType} // Pass manual verification handler
                        />
                      );
                    })}
                  </div>
                )}
                {/* GST Section */}
                <SectionHeader
                  title="GST Certificate"
                  isOpen={isGSTOpen}
                  onToggle={() => setIsGSTOpen(!isGSTOpen)}
                  infoText="Upload your GST certificate for verification"
                />
                {isGSTOpen && (
                  <div className="mb-8">
                    <GSTCard
                      handleGstUpload={handleGSTUpload}
                      gstUploaded={uploadedGST}
                      gstFileName={gstFileName}
                      isUploading={isUploading}
                      rejectionReason={
                        entityData?.data?.gst?.status?.toLowerCase() === 'rejected'
                          ? entityData?.data?.gst?.verificationResult
                          : null
                      }
                      approvalMessage={
                        entityData?.data?.gst?.status?.toLowerCase() === 'approved'
                          ? 'Successfully approved'
                          : null
                      }
                      setGstNumber={setGstNumber}
                      gstNumber={gstNumber}
                      onManualVerify={handleManualVerifyGst} // Pass manual verification handler
                      auditStatus={entityData?.data?.gst?.status} // Pass GST audit status
                      entityId={entityId} // Pass entityId
                    />
                  </div>
                )}
                <div className="flex items-center justify-center mt-8 md:mt-0 md:justify-end">
                  <Button
                    onClick={handleSubmitAudit}
                    variant="contained"
                    sx={{ bgcolor: '#4F46E5', '&:hover': { bgcolor: '#4338CA' } }}
                    disabled={isUploading}
                  >
                    {isUploading ? 'Uploading...' : 'Submit for Verification'}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            sx={{
              mt: 4,
              py: 2,
              fontSize: '1.125rem',
              fontWeight: 'bold',
              bgcolor: '#10B981',
              '&:hover': { bgcolor: '#059669' },
            }}
            fullWidth
          >
            Save Changes
          </Button>
        </form>

        <ConfirmationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onConfirm={() => {
            modalConfirmAction(rejectionReasonInput);
            setRejectionReasonInput(''); // Clear input after confirm
          }}
          title={modalTitle}
          message={modalMessage}
          confirmButtonText="Submit Reason"
        >
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Enter rejection reason"
            value={rejectionReasonInput}
            onChange={(e) => setRejectionReasonInput(e.target.value)}
          />
        </ConfirmationModal>
      </div>
    </div>
  );
};

export default AdminEntityDetail;
