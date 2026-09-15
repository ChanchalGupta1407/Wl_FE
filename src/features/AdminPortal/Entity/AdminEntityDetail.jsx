import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
  useDownloadEntityQRCodeMutation,
} from '@/store/services/entityManagerApi';
import {
  useGetAdminAmenityMasterDataQuery,
  useGetAdminSpaceMasterDataQuery,
} from '@/store/services/adminApi';
import {
  useGetActiveServiceLocationsQuery,
} from '@/store/services/masterDataApi';
import Loading from '@/components/Loading';
import toastService from '@/utils/toastService';
import SectionHeader from '@/components/SectionHeader';
import AdminAmenityCard from '@/components/Admin/AdminAmenityCard';
import AdminSpaceTypeCard from '@/components/Admin/AdminSpaceTypeCard';
import GSTCard from '@/components/GSTCard';
import {
  useUploadDocumentMutation,
  useGetVerifiedMutation,
  useWaiveOnboardingPaymentMutation,
  useUpdateOnboardingFeeMutation,
  useGenerateOnboardingPaymentLinkMutation,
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
import { FaArrowLeft, FaDownload } from 'react-icons/fa'; // Import FaArrowLeft and FaDownload
import ConfirmationModal from '@/components/common/ConfirmationModal';
import Button from '../../../components/common/Button';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Icon from '../../../components/Icon/Icon';
import { Label } from '../../BookingOverview/ui/label';
import { downloadBase64File } from '@/utils/helperFunctions';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
import CountryPhoneInput from '@/components/common/CountryPhoneInput';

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
  const { data: locationsData } = useGetActiveServiceLocationsQuery();
  const dynamicCities = locationsData?.locations?.map(loc => loc.city) || [];

  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const [downloadEntityQRCode, { isLoading: isDownloadingQR }] = useDownloadEntityQRCodeMutation();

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
  const [originalData, setOriginalData] = useState(null);
  const [isSubmittingVerification, setIsSubmittingVerification] = useState(false);

  // Payment Link and Fee Edit States
  const [isEditingFee, setIsEditingFee] = useState(false);
  const [editedFeeAmount, setEditedFeeAmount] = useState('');
  const [generatedPaymentLink, setGeneratedPaymentLink] = useState('');

  const [updateOnboardingFee, { isLoading: isUpdatingFee }] = useUpdateOnboardingFeeMutation();
  const [generatePaymentLink, { isLoading: isGeneratingLink }] = useGenerateOnboardingPaymentLinkMutation();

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

  const handleDownloadQRCode = async () => {
    try {
      const blob = await downloadEntityQRCode(entityId).unwrap();
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64data = reader.result;
        downloadBase64File(
          base64data,
          `qr-code-${entityData?.data?.name?.replace(/\s+/g, '-').toLowerCase() || 'entity'}.png`,
        );
        toastService.success('QR Code downloaded successfully');
      };
    } catch (err) {
      console.error('Download error:', err);
      toastService.error('Failed to download QR Code');
    }
  };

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
    venueTier: 'standard',
    isFoodOrderingMandatory: false,
    minimumFoodSpend: 0,
    // Add other fields as needed
  });

  const isChanged = originalData && JSON.stringify(formData) !== JSON.stringify(originalData);

  useEffect(() => {
    if (entityData?.data) {
      const entity = entityData.data;
      const mappedData = {
        name: entity.name || '',
        email: entity.email || '',
        contact_no: entity.contact_no || '',
        address: {
          _id: entity.address?._id || (typeof entity.address === 'string' ? entity.address : undefined),
          street: entity.address?.street || '',
          city: entity.address?.city || '',
          state: entity.address?.state || '',
          pincode: entity.address?.pincode || '',
          country: entity.address?.country || '',
        },
        opening_time: entity.opening_time || '',
        closing_time: entity.closing_time || '',
        status: entity.status || '',
        activity_status: ['Active', 'Deactive'].includes(entity.activity_status)
          ? entity.activity_status
          : 'Active',
        audit_status: entity.audit_status || '',
        images: entity.images || [],
        amenities: entity.amenities?.map((a) => ({ amenity: a.amenity?._id || a.amenity || a._id, status: a.status })) || [],
        spacetypes: entity.spacetypes?.map((s) => ({ spacetype: s.spacetype?._id || s.spacetype || s._id, status: s.status })) || [],
        gst: {
          gstNumber: entity.gst_number || '',
          fileUrl: entity.gst_certificate_url || '',
          status: entity.gst?.status || '',
          isVerified: entity.gst?.isVerified || false,
          verificationResult: entity.gst?.verificationResult || '',
        },
        keyHighlights: entity.keyHighlights || [],
        pricePerHour: entity.pricePerHour ?? '',
        pricePerDay: entity.pricePerDay ?? '',
        pricePerMonth: entity.pricePerMonth ?? '',
        venueTier: ['standard', 'premium', 'vip'].includes(entity.venueTier)
          ? entity.venueTier
          : 'standard',
        isFoodOrderingMandatory: entity.isFoodOrderingMandatory || false,
        minimumFoodSpend: entity.minimumFoodSpend || 0,
      };
      setFormData(mappedData);
      setOriginalData(mappedData);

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
  }, [entityData?.data?.entity_id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalContactNo = formData.contact_no;
    if (formData.contact_no && /^\d{10}$/.test(formData.contact_no.trim())) {
      finalContactNo = '+91' + formData.contact_no.trim();
    }

    const body = {
      ...formData,
      contact_no: finalContactNo,
    };

    const toastId = toastService.loading('Updating entity...');
    try {
      await updateEntityDetails({ entityID: entityId, body }).unwrap();
      setOriginalData(body);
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
    if (isSubmittingVerification) return;

    setIsSubmittingVerification(true);

    try {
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
            description: item.verificationDetails,
          });
        } else if (item.type === 'spaceType') {
          processedResponse.verifiedSpaceType.push({
            id: item.id,
            status: item.status.toUpperCase(),
            description: item.verificationDetails,
          });
        } else if (item.type === 'gst') {
          processedResponse.gst_verification = {
            status: item.status.toUpperCase(),
            statusReason: item.verificationDetails,
          };
        }
      });

      setVerificationResponse(processedResponse);

      toastService.success('Verification request submitted successfully!');
    } catch (error) {
      console.error('Verification error:', error);
      toastService.error('Failed to submit verification request. Please try again.');
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  const [waivePayment, { isLoading: isWaivingPayment }] = useWaiveOnboardingPaymentMutation();


  const handleWaivePayment = async () => {
    try {
      await waivePayment(entityId).unwrap();
      toastService.success('Onboarding payment waived successfully.');
      refetch();
    } catch (err) {
      console.error('Failed to waive payment:', err);
      toastService.error(err?.data?.message || 'Failed to waive payment.');
    }
  };

  const handleUpdateFee = async () => {
    if (!editedFeeAmount || isNaN(editedFeeAmount) || Number(editedFeeAmount) < 0) {
      toastService.error('Please enter a valid amount');
      return;
    }
    try {
      await updateOnboardingFee({ entityId, amount: Number(editedFeeAmount) }).unwrap();
      toastService.success('Fee updated successfully');
      setIsEditingFee(false);
      refetch();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update fee');
    }
  };

  const handleGeneratePaymentLink = async () => {
    try {
      const res = await generatePaymentLink(entityId).unwrap();
      setGeneratedPaymentLink(res?.paymentLink);
      toastService.success('Payment link generated');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to generate link');
    }
  };

  if (isLoading) return <Loading />;
  if (isError)
    return (
      <div className="text-red-500">Error: {error?.data?.message || 'Failed to load entity.'}</div>
    );
  const getDisplayAmount = () => {
    const sub = entityData?.data?.subscription;
    if (sub) {
      if (sub.pricingOptionId && sub.plan?.pricingOptions?.length) {
        const option = sub.plan.pricingOptions.find(opt => opt._id === sub.pricingOptionId);
        if (option && option.price !== undefined) return option.price;
      }
      return sub.plan?.planPrice || 0;
    }
    return entityData?.data?.onboardingPayment?.amount ?? 1000;
  };

  const displayAmount = getDisplayAmount();

  return (
    <>
      <AdminPortalHeader title="Entity Details" />
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:px-4 lg:py-4">
        <div className="max-w-7xl mx-auto">
          <Button
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center bg-[#0d9488] py-1.5 px-4 text-sm font-medium transition-colors duration-200 text-white"
            title="Back"
          >
            <FaArrowLeft className="mr-2" /> Back to Entities
          </Button>
          <div className="flex flex-col md:flex-row justify-between items-center mb-6">
            <h1 className="text-2xl md:text-3xl font-extrabold text-left">
              Entity Details
            </h1>
            <Button
              onClick={handleDownloadQRCode}
              disabled={isDownloadingQR}
              className="mt-4 md:mt-0 inline-flex items-center text-white bg-[#0d9488] py-1.5 px-4 text-sm font-medium transition-colors duration-200"
              title="Download QR Code"
            >
              <FaDownload className="mr-2" />
              {isDownloadingQR ? 'Downloading...' : 'Download QR Code'}
            </Button>
          </div>

          {/* Onboarding Payment Status Card */}
          <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 mb-6">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h2 className="text-2xl font-bold text-gray-600">Onboarding Payment</h2>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                  entityData?.data?.onboardingPayment?.status === 'completed'
                    ? 'bg-green-100 text-green-800'
                    : entityData?.data?.onboardingPayment?.status === 'waived'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {entityData?.data?.onboardingPayment?.status || 'Pending'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Amount</p>
                <div className="flex items-center gap-2 mt-1">
                  {isEditingFee ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={editedFeeAmount}
                        onChange={(e) => setEditedFeeAmount(e.target.value)}
                        className="px-2 py-1 border rounded w-24 text-sm"
                        min="0"
                      />
                      <Button onClick={handleUpdateFee} disabled={isUpdatingFee} className="bg-[#0d9488] text-white px-3 py-1 text-xs">Save</Button>
                      <Button onClick={() => setIsEditingFee(false)} className="bg-gray-300 text-gray-800 px-3 py-1 text-xs">Cancel</Button>
                    </div>
                  ) : (
                    <>
                      <p className={`font-semibold text-lg ${entityData?.data?.onboardingPayment?.status === 'waived' ? 'line-through text-gray-400' : ''}`}>
                        ₹{displayAmount}
                      </p>
                      {entityData?.data?.onboardingPayment?.status === 'pending' && (
                        <button 
                          onClick={() => { setIsEditingFee(true); setEditedFeeAmount(displayAmount); }} 
                          className="text-xs text-[#0d9488] underline ml-2 cursor-pointer"
                        >
                          Edit Fee
                        </button>
                      )}
                    </>
                  )}
                  {entityData?.data?.onboardingPayment?.status === 'waived' && (
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-2 py-0.5">
                      Waived Off
                    </span>
                  )}
                </div>
              </div>
              {entityData?.data?.onboardingPayment?.paidAt && (
                <div>
                  <p className="text-sm text-gray-500">
                    {entityData?.data?.onboardingPayment?.status === 'waived' ? 'Waived At' : 'Paid At'}
                  </p>
                  <p className="font-semibold">
                    {new Date(entityData?.data?.onboardingPayment?.paidAt).toLocaleString('en-GB')}
                  </p>
                </div>
              )}
              {entityData?.data?.onboardingPayment?.orderId && (
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-mono text-sm">
                    {entityData?.data?.onboardingPayment?.orderId}
                  </p>
                </div>
              )}
            </div>
            {entityData?.data?.onboardingPayment?.status === 'pending' && (
              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  onClick={handleWaivePayment}
                  disabled={isWaivingPayment}
                  className="bg-[#0d9488] text-white px-3 py-1.5 text-sm"
                >
                  {isWaivingPayment ? 'Waiving...' : 'Waive Payment Fee'}
                </Button>
                <Button
                  onClick={handleGeneratePaymentLink}
                  disabled={isGeneratingLink}
                  className="bg-blue-600 text-white px-3 py-1.5 text-sm"
                >
                  {isGeneratingLink ? 'Generating...' : 'Generate Payment Link'}
                </Button>
              </div>
            )}
            
            {generatedPaymentLink && (
              <div className="mt-4 bg-blue-50 border border-blue-200 p-3 rounded-md">
                <p className="text-sm font-medium text-blue-800 mb-1">1-Time Payment Link Generated:</p>
                <div className="flex items-center gap-2">
                  <input type="text" readOnly value={generatedPaymentLink} className="flex-1 px-2 py-1 text-sm border rounded bg-white" />
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(generatedPaymentLink);
                      toastService.success('Copied to clipboard');
                    }}
                    className="bg-blue-600 text-white px-3 py-1 text-sm"
                  >
                    Copy
                  </Button>
                </div>
                <p className="text-xs text-blue-600 mt-1">An email has also been sent to the entity owner via Razorpay.</p>
              </div>
            )}

            {entityData?.data?.subscription && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h3 className="text-xl font-bold text-gray-600 mb-4">Subscription Plan</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Plan Name</p>
                    <p className="font-semibold capitalize">
                      {entityData.data.subscription.plan?.name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Period</p>
                    <p className="font-semibold capitalize">
                      {entityData.data.subscription.plan?.period || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tier</p>
                    <p className="font-semibold capitalize">
                      {entityData.data.subscription.plan?.planPrice > 0 ? 'Paid' : 'Free'}
                      {entityData.data.subscription.plan?.tier ? ` (Tier ${entityData.data.subscription.plan.tier})` : ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date of Purchase</p>
                    <p className="font-semibold">
                      {entityData.data.subscription.startDate 
                        ? new Date(entityData.data.subscription.startDate).toLocaleDateString('en-GB')
                        : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date of Expiry</p>
                    <p className="font-semibold">
                      {entityData.data.subscription.endDate
                        ? new Date(entityData.data.subscription.endDate).toLocaleDateString('en-GB')
                        : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span
                      className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                        entityData.data.subscription.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : entityData.data.subscription.status === 'expired'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {entityData.data.subscription.status || 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>
            )}

          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information Card */}
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 lg:px-4 lg:py-4">
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Name</Label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Email</Label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Contact No.</Label>
                  <CountryPhoneInput
                    value={formData.contact_no}
                    onChange={(value) =>
                      handleChange({ target: { name: 'contact_no', value } })
                    }
                  />
                </div>
                {/* <div>
                <Label className="block text-sm font-medium text-gray-600 mb-1">Opening Time</Label>
                <input
                  type="time"
                  name="opening_time"
                  value={formData.opening_time}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                />
              </div>
              <div>
                <Label className="block text-sm font-medium text-gray-600 mb-1">Closing Time</Label>
                <input
                  type="time"
                  name="closing_time"
                  value={formData.closing_time}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                />
              </div> */}
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Status</Label>
                  <Select
                    variant="modern"
                    value={formData.status || ''}
                    onValueChange={(val) =>
                      handleChange({
                        target: { name: 'status', value: val },
                      })
                    }
                  >
                    <SelectTrigger className="mt-1 w-full pl-3 pr-10 py-2 text-sm border border-gray-100 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]">
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">
                    Activity Status
                  </Label>
                  <Select
                    variant="modern"
                    value={formData.activity_status || 'Active'}
                    onValueChange={(val) =>
                      handleChange({
                        target: { name: 'activity_status', value: val },
                      })
                    }
                  >
                    <SelectTrigger className="mt-1 w-full pl-3 pr-10 py-2 text-sm border border-gray-100 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]">
                      <SelectValue placeholder="Select Activity Status" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Deactive">Deactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Audit Status</Label>
                  <Select
                    variant="modern"
                    value={formData.audit_status || 'Pending'}
                    onValueChange={(val) =>
                      handleChange({
                        target: { name: 'audit_status', value: val },
                      })
                    }
                  >
                    <SelectTrigger className="mt-1 w-full pl-3 pr-10 py-2 text-sm border border-gray-100 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]">
                      <SelectValue placeholder="Select Audit Status" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">
                    Price Per Hour (₹)
                  </Label>
                  <input
                    type="number"
                    name="pricePerHour"
                    value={formData.pricePerHour ?? ''}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] sm:text-sm"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">
                    Price Per Day (₹)
                  </Label>
                  <input
                    type="number"
                    name="pricePerDay"
                    value={formData.pricePerDay ?? ''}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] sm:text-sm"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">
                    Price Per Month (₹)
                  </Label>
                  <input
                    type="number"
                    name="pricePerMonth"
                    value={formData.pricePerMonth ?? ''}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] sm:text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Venue Rules & Constraints Card */}
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">
                Venue Rules & Constraints
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Venue Tier</Label>
                  <Select
                    variant="modern"
                    value={formData.venueTier || 'standard'}
                    onValueChange={(val) =>
                      handleChange({
                        target: { name: 'venueTier', value: val },
                      })
                    }
                  >
                    <SelectTrigger className="mt-1 w-full pl-3 pr-10 py-2 text-sm border border-gray-100 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]">
                      <SelectValue placeholder="Select Venue Tier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Economical</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="vip">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex flex-col justify-center">
                  <div className="flex items-center mt-6">
                    <input
                      id="isFoodOrderingMandatory"
                      name="isFoodOrderingMandatory"
                      type="checkbox"
                      checked={formData.isFoodOrderingMandatory}
                      onChange={handleChange}
                      className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                    />
                    <label htmlFor="isFoodOrderingMandatory" className="ml-2 block text-sm font-medium text-gray-700">
                      Is Food Ordering Mandatory?
                    </label>
                  </div>
                </div>

                {formData.isFoodOrderingMandatory && (
                  <div>
                    <Label className="block text-sm font-medium text-gray-600 mb-1">
                      Minimum Food Spend (₹)
                    </Label>
                    <input
                      type="number"
                      name="minimumFoodSpend"
                      min="0"
                      value={formData.minimumFoodSpend}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] sm:text-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Address Information Card */}
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">
                Address Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Street</Label>
                  <input
                    type="text"
                    name="street"
                    value={formData.address.street}
                    onChange={handleAddressChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">City</Label>
                  <Select
                    variant="modern"
                    value={formData.address.city}
                    onValueChange={(val) => handleAddressChange({ target: { name: 'city', value: val } })}
                  >
                    <SelectTrigger className="mt-1 w-full pl-3 pr-10 py-2 text-sm border border-gray-100 rounded-md focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]">
                      <SelectValue placeholder="Select City" />
                    </SelectTrigger>
                    <SelectContent>
                      {dynamicCities.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                      {/* Allow retaining existing city if not in the active list */}
                      {formData.address.city && !dynamicCities.includes(formData.address.city) && (
                        <SelectItem key={formData.address.city} value={formData.address.city}>
                          {formData.address.city}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">State</Label>
                  <input
                    type="text"
                    name="state"
                    value={formData.address.state}
                    onChange={handleAddressChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Pincode</Label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.address.pincode}
                    onChange={handleAddressChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                  />
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Country</Label>
                  <input
                    type="text"
                    name="country"
                    value={formData.address.country}
                    onChange={handleAddressChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)]  sm:text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Bank Details Card */}
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">Bank Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Beneficiary Name</Label>
                  <p className="mt-1 px-3 py-2 border border-gray-100 rounded-md bg-gray-50 sm:text-sm">
                    {entityData?.data?.bankDetails?.beneficiaryName || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">Account Number</Label>
                  <p className="mt-1 px-3 py-2 border border-gray-100 rounded-md bg-gray-50 sm:text-sm">
                    {entityData?.data?.bankDetails?.accountNumber || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">IFSC Code</Label>
                  <p className="mt-1 px-3 py-2 border border-gray-100 rounded-md bg-gray-50 sm:text-sm">
                    {entityData?.data?.bankDetails?.ifsc || 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* WiFi Details Card */}
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">WiFi Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">
                    WiFi Name (SSID)
                  </Label>
                  <p className="mt-1 px-3 py-2 border border-gray-100 rounded-md bg-gray-50 sm:text-sm">
                    {entityData?.data?.wifi?.ssid || 'Not configured'}
                  </p>
                </div>
                <div>
                  <Label className="block text-sm font-medium text-gray-600 mb-1">WiFi Password</Label>
                  <p className="mt-1 px-3 py-2 border border-gray-100 rounded-md bg-gray-50 sm:text-sm text-gray-800">
                    {entityData?.data?.wifi?.password || 'Not configured'}
                  </p>
                </div>
              </div>
            </div>

            {/* Key Highlights Card */}
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">Key Highlights</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.keyHighlights.map((highlight, index) => (
                  <div
                    key={index}
                    className="flex items-center p-3 border border-gray-100 rounded-md bg-gray-50"
                  >
                    <span className="text-gray-600 font-medium">{highlight.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Images Card */}
            <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">Images</h2>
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
              <h2 className="text-2xl font-bold text-gray-600 mb-6 border-b pb-3">
                Weekly Availability
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                  const availability = entityData?.data?.weeklyAvailability?.[day];
                  if (!availability) return null;

                  const shifts =
                    (availability.shifts && availability.shifts.length > 0
                      ? availability.shifts
                      : availability.open && availability.close
                      ? [{ open: availability.open, close: availability.close }]
                      : []
                    ).filter((s) => s.open && s.close);

                  return (
                    <div
                      key={day}
                      className="flex justify-between items-start p-3 border border-gray-100 rounded-lg shadow-sm bg-gray-50"
                    >
                      <span className="font-medium text-gray-600">{day}</span>
                      <div className="flex flex-col items-end">
                        {availability.status === 'Closed' || shifts.length === 0 ? (
                          <span className="font-semibold text-red-500">Closed</span>
                        ) : (
                          shifts.map((shift, idx) => (
                            <span key={idx} className="font-semibold text-green-500">
                              {shift.open} - {shift.close}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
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
                            bedrockResponse={amenity.verificationResult}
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
                            bedrockResponse={spaceType.verificationResult}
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
                      type="button"
                      onClick={handleSubmitAudit}
                      textColor="text-white"
                      className="px-6 py-1.5 rounded font-semibold bg-[#0d9488] flex items-center gap-2"
                      disabled={isUploading || isSubmittingVerification}
                      title="Submit for Verification"
                    >
                      <Icon name="informationwhite" alt="Status" className="h-5 w-5" />
                      <span>{isUploading ? 'Uploading...' : 'Submit for Verification'}</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!isChanged}
                textColor="text-white"
                className=" mt-4 py-1.5 px-6 rounded font-semibold bg-[#0d9488]"
                title="Save Changes"
              >
                Save Changes
              </Button>
            </div>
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
              className="w-full p-2 border border-gray-100 rounded-md focus:outline-none focus:ring-[var(--focus-color)] focus:border-[var(--focus-color)] "
              placeholder="Enter rejection reason"
              value={rejectionReasonInput}
              onChange={(e) => setRejectionReasonInput(e.target.value)}
            />
          </ConfirmationModal>
        </div>
      </div>
    </>
  );
};

export default AdminEntityDetail;
