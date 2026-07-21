import { useState, useEffect } from 'react';
import Icon from '../Icon/Icon';
import AdminPortalHeader from '../AdminPortalHeader';
import { useGetEntityQuery } from '../../store/services/adminApi';
import {
  useGetPromoCodesQuery,
  useCreatePromoCodeMutation,
  useDeletePromoCodeMutation,
  useUpdatePromoCodeMutation,
} from '../../store/services/promoCodeApi';
import toastService from '../../utils/toastService';
import { useUploadFileMutation } from '../../store/services/api';
import DeleteConfirmationModal from '../common/DeleteConfirmationModal';
import Button from '../common/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../features/BookingOverview/ui/select';

/* -------------------- CREATE MODAL -------------------- */
function CreatePromoModal({
  onClose,
  onCreate,
  entitiesLoading,
  approvedEntities,
  selectedEntityId,
  setSelectedEntityId,
}) {
  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    max_uses: '',
    valid_until: '',
  });
  const [voucherFile, setVoucherFile] = useState(null);
  const [applyToBookings, setApplyToBookings] = useState(false);
  const [applyToFBOrders, setApplyToFBOrders] = useState(true);

  // Global/Special promo state
  const [isGlobal, setIsGlobal] = useState(false);
  const [isSpecial, setIsSpecial] = useState(false);
  const [oneTimePerUser, setOneTimePerUser] = useState(false);
  const [maxBookingHours, setMaxBookingHours] = useState('');
  const [maxGuests, setMaxGuests] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    // For free_hours type, use maxBookingHours as the free hours value
    const freeHoursValue =
      formData.discount_type === 'free_hours' ? Number(maxBookingHours) || 6 : 0;

    onCreate({
      code: formData.code.toUpperCase(),
      discount_type: formData.discount_type,
      discount_value: Number(formData.discount_value) || 100,
      free_hours_value: freeHoursValue,
      max_uses: formData.max_uses ? Number(formData.max_uses) : 0,
      valid_until: formData.valid_until || null,
      is_active: true,
      voucherFile,
      applyToBookings,
      applyToFBOrders,
      is_global: isGlobal,
      special_promo_config: isSpecial
        ? {
          is_special: true,
          one_time_per_user: oneTimePerUser,
          max_booking_hours: maxBookingHours ? Number(maxBookingHours) : null,
          max_guests: maxGuests ? Number(maxGuests) : null,
        }
        : null,
    });

    onClose();
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const today = new Date().toISOString().slice(0, 10);

  return (
    <ModalWrapper
      title="Create Promo Code"
      onClose={onClose}
      entitiesLoading={entitiesLoading}
      approvedEntities={approvedEntities}
      selectedEntityId={selectedEntityId}
      setSelectedEntityId={setSelectedEntityId}
      applyToBookings={applyToBookings}
      setApplyToBookings={setApplyToBookings}
      applyToFBOrders={applyToFBOrders}
      setApplyToFBOrders={setApplyToFBOrders}
      isGlobal={isGlobal}
      setIsGlobal={setIsGlobal}
      isSpecial={isSpecial}
      setIsSpecial={setIsSpecial}
      oneTimePerUser={oneTimePerUser}
      setOneTimePerUser={setOneTimePerUser}
      maxBookingHours={maxBookingHours}
      setMaxBookingHours={setMaxBookingHours}
      maxGuests={maxGuests}
      setMaxGuests={setMaxGuests}
      discountType={formData.discount_type}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Promo Code"
            name="code"
            required
            onChange={handleChange}
            placeholder="e.g., ISTART"
            className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-[#0d9488] outline-none transition-all uppercase"
          />

          {/* Discount Type Selector */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">
              Discount Type
              <RequiredLabel />
            </label>
            <Select
              variant="modern"
              value={formData.discount_type}
              onValueChange={(val) =>
                handleChange({
                  target: { name: 'discount_type', value: val },
                })
              }
            >
              <SelectTrigger className="w-full border border-gray-200 p-3 rounded-xl bg-white shadow-sm h-[50px] hover:border-[#0d9488] transition-colors">
                <SelectValue placeholder="Select Discount Type" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="percentage">Percentage (%)</SelectItem>
                <SelectItem value="fixed_amount">Fixed Amount (₹)</SelectItem>
                <SelectItem value="free_hours">Free Hours (for booking)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.discount_type !== 'free_hours' && (
            <div className="animate-in fade-in zoom-in-95 duration-200">
              <Input
                label={
                  formData.discount_type === 'percentage' ? 'Discount Value (%)' : 'Discount Amount (₹)'
                }
                name="discount_value"
                type="number"
                min={1}
                max={formData.discount_type === 'percentage' ? 100 : 99999}
                required
                onChange={handleChange}
              />
            </div>
          )}

          <Input
            label="Total Usage Limit"
            name="max_uses"
            type="number"
            onChange={handleChange}
            placeholder="0 = unlimited"
          />
          <Input
            label="Valid Until"
            name="valid_until"
            type="date"
            onChange={handleChange}
            min={new Date().toISOString().slice(0, 10)}
          />

          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Voucher Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setVoucherFile(e.target.files[0])}
              className="w-full border border-gray-200 p-[9px] rounded-xl bg-white shadow-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#0d9488] file:text-white hover:file:bg-teal-700 transition-all cursor-pointer text-sm text-gray-500"
            />
          </div>
        </div>

        <ModalActions onClose={onClose} submitLabel="Create" />
      </form>
    </ModalWrapper>
  );
}

/* -------------------- EDIT MODAL -------------------- */
function EditPromoModal({
  promo,
  onClose,
  onUpdate,
  entitiesLoading,
  approvedEntities,
  selectedEntityId,
  setSelectedEntityId,
}) {
  const [formData, setFormData] = useState({
    ...promo,
    discount_value: promo.discount_value ?? '',
    discount_type: promo.discount_type ?? 'percentage',
    max_uses: promo.max_uses ?? '',
    valid_until: promo.valid_until ? promo.valid_until.slice(0, 16) : '',
    is_active: promo.is_active ?? true,
  });
  const [voucherFile, setVoucherFile] = useState(null);
  const [applyToBookings, setApplyToBookings] = useState(
    promo.apply_to_bookings ?? promo.applyToBookings ?? false,
  );
  const [applyToFBOrders, setApplyToFBOrders] = useState(
    promo.apply_to_fnb_orders ?? promo.applyToFBOrders ?? true,
  );

  // Global/Special promo state
  const [isGlobal, setIsGlobal] = useState(promo.is_global ?? false);
  const [isSpecial, setIsSpecial] = useState(promo.special_promo_config?.is_special ?? false);
  const [oneTimePerUser, setOneTimePerUser] = useState(
    promo.special_promo_config?.one_time_per_user ?? false,
  );
  const [maxBookingHours, setMaxBookingHours] = useState(
    promo.special_promo_config?.max_booking_hours ?? promo.free_hours_value ?? '',
  );
  const [maxGuests, setMaxGuests] = useState(promo.special_promo_config?.max_guests ?? '');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const freeHoursValue =
      formData.discount_type === 'free_hours' ? Number(maxBookingHours) || 6 : 0;

    onUpdate({
      ...formData,
      voucherFile,
      applyToBookings,
      applyToFBOrders,
      discount_type: formData.discount_type || 'percentage',
      discount_value: Number(formData.discount_value) || 100,
      free_hours_value: freeHoursValue,
      max_uses: formData.max_uses ? Number(formData.max_uses) : 0,
      valid_until: formData.valid_until || null,
      is_active: formData.is_active,
      is_global: isGlobal,
      special_promo_config: isSpecial
        ? {
          is_special: true,
          one_time_per_user: oneTimePerUser,
          max_booking_hours: maxBookingHours ? Number(maxBookingHours) : null,
          max_guests: maxGuests ? Number(maxGuests) : null,
        }
        : null,
    });
    onClose();
  };

  return (
    <ModalWrapper
      title="Edit Promo Code"
      onClose={onClose}
      entitiesLoading={entitiesLoading}
      approvedEntities={approvedEntities}
      selectedEntityId={selectedEntityId}
      setSelectedEntityId={setSelectedEntityId}
      applyToBookings={applyToBookings}
      setApplyToBookings={setApplyToBookings}
      applyToFBOrders={applyToFBOrders}
      setApplyToFBOrders={setApplyToFBOrders}
      isGlobal={isGlobal}
      setIsGlobal={setIsGlobal}
      isSpecial={isSpecial}
      setIsSpecial={setIsSpecial}
      oneTimePerUser={oneTimePerUser}
      setOneTimePerUser={setOneTimePerUser}
      maxBookingHours={maxBookingHours}
      setMaxBookingHours={setMaxBookingHours}
      maxGuests={maxGuests}
      setMaxGuests={setMaxGuests}
      discountType={formData.discount_type}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="Promo Code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            required
            className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-[#0d9488] outline-none transition-all uppercase"
          />

          {/* Discount Type Selector */}
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Discount Type</label>
            <Select
              variant="modern"
              value={formData.discount_type}
              onValueChange={(val) =>
                handleChange({
                  target: { name: 'discount_type', value: val },
                })
              }
            >
              <SelectTrigger className="w-full border border-gray-200 p-3 rounded-xl bg-white shadow-sm h-[50px] hover:border-[#0d9488] transition-colors">
                <SelectValue placeholder="Select Discount Type" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="percentage">Percentage (%)</SelectItem>
                <SelectItem value="fixed_amount">Fixed Amount (₹)</SelectItem>
                <SelectItem value="free_hours">Free Hours (for booking)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.discount_type !== 'free_hours' && (
            <div className="animate-in fade-in zoom-in-95 duration-200">
              <Input
                label={
                  formData.discount_type === 'percentage' ? 'Discount Value (%)' : 'Discount Amount (₹)'
                }
                name="discount_value"
                type="number"
                min={1}
                max={formData.discount_type === 'percentage' ? 100 : 99999}
                value={formData.discount_value}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <Input
            label="Total Usage Limit"
            name="max_uses"
            type="number"
            value={formData.max_uses}
            onChange={handleChange}
            placeholder="0 = unlimited"
          />
          
          <Input
            label="Valid Until (Date & Time)"
            name="valid_until"
            type="datetime-local"
            value={formData.valid_until}
            onChange={handleChange}
            min={new Date().toISOString().slice(0, 16)}
          />

          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Voucher Image</label>
            <div className="flex gap-3 items-center">
              {(promo.voucher_image_url || promo.voucher_image) && (
                <div className="w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                  <img 
                    src={promo.voucher_image_url || promo.voucher_image} 
                    alt="Voucher" 
                    className="w-full h-full object-cover" 
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setVoucherFile(e.target.files[0])}
                className="flex-1 w-full border border-gray-200 p-[9px] rounded-xl bg-white shadow-sm file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#0d9488] file:text-white hover:file:bg-teal-700 transition-all cursor-pointer text-sm text-gray-500"
              />
            </div>
          </div>
        </div>

        <div className="pt-4">
          <label className="flex gap-3 items-center w-max cursor-pointer bg-white px-5 py-3 rounded-xl border border-gray-200 shadow-sm hover:border-[#0d9488] transition-colors">
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-5 h-5 accent-[#0d9488] rounded"
            />
            <span className="font-semibold text-gray-800">Promo Code is Active</span>
          </label>
        </div>

        <ModalActions onClose={onClose} submitLabel="Update" />
      </form>
    </ModalWrapper>
  );
}

/* -------------------- DETAILS MODAL -------------------- */
function PromoDetailsModal({ promo, onClose, onReplaceImage }) {
  const [newFile, setNewFile] = useState(null);

  const handleFileChange = (e) => {
    setNewFile(e.target.files[0]);
  };

  const handleReplace = () => {
    if (newFile) {
      onReplaceImage(newFile);
      setNewFile(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl max-w-lg w-full p-6 relative">
        <Button onClick={onClose} className="absolute top-3 right-3 p-2" title="Close">
          <Icon name="Close" className="w-10 h-10" />
        </Button>
        <h2 className="text-xl font-bold mb-4">Promo Details</h2>
        <div className="mb-3">
          <div className="font-mono font-bold break-words text-lg">{promo.code}</div>
          {promo.is_global ? (
            <span className="inline-block bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded mt-1">
              Global Promo
            </span>
          ) : (
            <div className="text-sm text-gray-700 mt-1">
              <span className="font-semibold">Entity:</span>{' '}
              {promo.entity_id?.name || promo.entity_name}
            </div>
          )}
        </div>

        {promo.special_promo_config?.is_special && (
          <div className="mb-3 p-3 bg-blue-50 rounded-lg">
            <div className="font-semibold text-blue-700 mb-2">Special Promo Configuration</div>
            <div className="text-sm space-y-1">
              {promo.special_promo_config.one_time_per_user && <div>✓ One-time use per user</div>}
              {promo.special_promo_config.max_booking_hours && (
                <div>✓ Max {promo.special_promo_config.max_booking_hours} hours per booking</div>
              )}
              {promo.special_promo_config.max_guests && (
                <div>✓ Max {promo.special_promo_config.max_guests} guests per booking</div>
              )}
            </div>
          </div>
        )}

        <div className="mb-4">
          <div className="font-semibold mb-1">Voucher Image:</div>
          {promo.voucher_image ? (
            <img src={promo.voucher_image} alt="Voucher" className="max-h-40 rounded mb-1" />
          ) : (
            <div className="text-gray-400">No voucher image</div>
          )}
          <div className="flex flex-col gap-4 mt-2">
            <input type="file" accept="image/*" onChange={handleFileChange} />
            <Button
              className="bg-[#0d9488] text-white px-3 py-1 rounded disabled:opacity-50"
              onClick={handleReplace}
              disabled={!newFile}
              title={promo.voucher_image ? 'Replace Image' : 'Add Image'}
            >
              {promo.voucher_image ? 'Replace Image' : 'Add Image'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- MAIN COMPONENT -------------------- */
export default function PromoCode() {
  const [promoCodes, setPromoCodes] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [viewPromo, setViewPromo] = useState(null);
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });

  const {
    data: promoData,
    isLoading: promosLoading,
    refetch: refetchPromos,
  } = useGetPromoCodesQuery();
  const [createPromoCode] = useCreatePromoCodeMutation();
  const [deletePromoCode] = useDeletePromoCodeMutation();
  const [updatePromoCode] = useUpdatePromoCodeMutation();
  const [uploadFile] = useUploadFileMutation();

  useEffect(() => {
    const list = promoData?.data || [];
    setPromoCodes(
      Array.isArray(list)
        ? list.map((item) => ({
          ...item,
          id: item._id || item.id,
          entity_name:
            (item.entity_id && (item.entity_id.name || item.entity_id.entity_name)) ||
            item.entity_name ||
            '',
        }))
        : [],
    );
  }, [promoData]);

  const addPromo = async (promo) => {
    try {
      if (!promo.is_global && !selectedEntityId) {
        toastService.error('Please select an entity or mark as Global.');
        return;
      }

      if (!promo.code) {
        toastService.error('Promo code is required.');
        return;
      }

      let voucherImageUrl = null;
      if (promo.voucherFile) {
        try {
          const formData = new FormData();
          formData.append('file', promo.voucherFile);
          const uploadRes = await uploadFile(formData).unwrap();
          voucherImageUrl = uploadRes?.data?.fileUrl || null;
        } catch (err) {
          toastService.error('Voucher upload failed.');
          return;
        }
      }

      const body = {
        entity_id: promo.is_global ? null : selectedEntityId,
        code: promo.code.toUpperCase(),
        discount_type: promo.discount_type || 'percentage',
        discount_value: Number(promo.discount_value) || 100,
        free_hours_value: Number(promo.free_hours_value) || 0,
        max_uses: promo.max_uses ? Number(promo.max_uses) : 0,
        valid_until: promo.valid_until || null,
        apply_to_bookings: !!promo.applyToBookings,
        apply_to_fnb_orders: !!promo.applyToFBOrders,
        voucher_image_url: voucherImageUrl,
        is_global: !!promo.is_global,
        special_promo_config: promo.special_promo_config || null,
      };

      await createPromoCode(body).unwrap();
      await refetchPromos();
      toastService.success('Promo code created!');
    } catch (err) {
      toastService.error('Create failed: ' + (err?.data?.message || err?.message || 'Error'));
    }
  };

  const updatePromo = async (updated) => {
    try {
      const id = updated.id || updated._id;
      let entityIdToUse = updated.is_global ? null : updated.entity_id || selectedEntityId;

      if (entityIdToUse && typeof entityIdToUse === 'object') {
        entityIdToUse = entityIdToUse._id;
      }

      if (!updated.is_global && !entityIdToUse) {
        toastService.error('Please select an entity or mark as Global.');
        return;
      }

      let voucherImageUrl = null;
      if (updated.voucherFile) {
        try {
          const formData = new FormData();
          formData.append('file', updated.voucherFile);
          const uploadRes = await uploadFile(formData).unwrap();
          voucherImageUrl = uploadRes?.data?.fileUrl || null;
        } catch (err) {
          toastService.error('Voucher upload failed.');
          return;
        }
      }

      const body = {
        entity_id: entityIdToUse,
        code: updated.code,
        discount_type: updated.discount_type || 'percentage',
        discount_value: Number(updated.discount_value) || 100,
        free_hours_value: Number(updated.free_hours_value) || 0,
        max_uses: updated.max_uses ? Number(updated.max_uses) : 0,
        valid_until: updated.valid_until || null,
        is_active: updated.is_active,
        apply_to_bookings: !!updated.applyToBookings,
        apply_to_fnb_orders: !!updated.applyToFBOrders,
        is_global: !!updated.is_global,
        special_promo_config: updated.special_promo_config || null,
        ...(voucherImageUrl ? { voucher_image_url: voucherImageUrl } : {}),
      };

      await updatePromoCode({ id, body }).unwrap();
      await refetchPromos();
      toastService.success('Promo updated!');
    } catch (err) {
      toastService.error('Update failed: ' + (err?.data?.message || err?.message || 'Error'));
    }
  };

  const openDeleteModal = (promo) => {
    setDeleteModal({ isOpen: true, id: promo.id, name: promo.code });
  };

  const confirmDeletePromo = async () => {
    try {
      await deletePromoCode(deleteModal.id).unwrap();
      await refetchPromos();
      toastService.success('Promo deleted!');
    } catch (err) {
      toastService.error('Delete failed');
    } finally {
      setDeleteModal({ isOpen: false, id: null, name: '' });
    }
  };

  const { data: entityData, isLoading: entitiesLoading } = useGetEntityQuery({ limit: 1000 });
  const approvedEntities = (entityData?.data || []).filter((e) => e.audit_status === 'Approved');

  const handleReplaceImage = async (file) => {
    if (!viewPromo) return;
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await uploadFile(formData).unwrap();
      const voucherImageUrl = uploadRes?.data?.fileUrl || null;
      if (voucherImageUrl) {
        await updatePromoCode({
          id: viewPromo.id || viewPromo._id,
          body: { voucher_image_url: voucherImageUrl },
        }).unwrap();
        await refetchPromos();
        toastService.success('Image replaced!');
        setViewPromo(null);
      }
    } catch (err) {
      toastService.error('Failed to replace image');
    }
  };

  return (
    <div className="overflow-y-hidden">
      <AdminPortalHeader title="Promo Codes Management" />
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 mx-auto px-4 sm:px-6 lg:px-6 py-6">
        <div className="mb-3 md:mb-0">
          <h1 className="text-2xl sm:text-3xl font-bold">Promo Codes Management</h1>
          <p className="text-sm text-gray-600 mt-1">Manage promotional codes and discounts.</p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          className="bg-[#0d9488] text-white items-center gap-1 flex px-4 py-2 rounded-xl justify-center"
          title="Create Promo"
        >
          <Icon name="PlusWhite" className="w-6 h-6" /> Create
        </Button>
      </div>

      {promoCodes.length === 0 ? (
        <p className="text-gray-500 px-4 sm:px-6 lg:px-6 py-6">No promo codes yet</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 sm:px-6 lg:px-6">
          {promoCodes.map((promo) => (
            <div
              key={promo.id}
              className="group border border-gray-100 rounded-2xl overflow-hidden flex flex-col justify-between bg-white shadow-sm hover:shadow-xl transition-all duration-300"
            >
              {/* Image Section */}
              <div className="relative h-40 bg-gray-50 flex items-center justify-center overflow-hidden border-b">
                {(promo.voucher_image_url || promo.voucher_image) ? (
                  <img src={promo.voucher_image_url || promo.voucher_image} alt={promo.code} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <span className="text-sm font-medium">No voucher image available</span>
                  </div>
                )}
                {promo.is_global && (
                  <span className="absolute top-3 left-3 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md backdrop-blur-sm bg-opacity-90">
                    Global Promo
                  </span>
                )}
                <div className={`absolute top-3 right-3 text-xs font-bold px-3 py-1 rounded-full shadow-md backdrop-blur-sm bg-opacity-90 ${promo.is_active ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                  {promo.is_active ? 'Active' : 'Inactive'}
                </div>
              </div>

              {/* Content Section */}
              <div className="p-5 flex flex-col flex-grow justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-mono font-black text-xl tracking-wider text-gray-800 bg-gray-100 px-3 py-1 rounded-lg">
                      {promo.code}
                    </div>
                  </div>

                  <p className="text-lg font-bold text-[#0d9488] mb-4">
                    {promo.discount_type === 'free_hours'
                      ? `${promo.free_hours_value || promo.special_promo_config?.max_booking_hours || 6} FREE Hours`
                      : promo.discount_type === 'fixed_amount'
                        ? `₹${promo.discount_value} OFF`
                        : `${promo.discount_value}% OFF`}
                  </p>

                  <div className="space-y-2 text-sm text-gray-600 border-t pt-4">
                    {!promo.is_global && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Entity:</span>
                        <span className="font-medium text-gray-700 truncate ml-2">
                          {promo.entity_name || promo.entity_id?.name || 'N/A'}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-400">Uses:</span>
                      <span className="font-medium text-gray-700">
                        {promo.current_uses || 0} / {promo.max_uses || '∞'}
                      </span>
                    </div>
                    {promo.valid_until && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Expires:</span>
                        <span className="font-medium text-gray-700">
                          {new Date(promo.valid_until).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    )}
                    {promo.special_promo_config?.one_time_per_user && (
                      <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-md w-max mt-2">
                        <span className="text-xs font-semibold">✓ One-time per user</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-5 pt-4 border-t border-gray-100">
                  <Button
                    onClick={() => setViewPromo(promo)}
                    className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium py-2 rounded-xl transition-colors flex items-center justify-center gap-2"
                    title="View Details"
                  >
                    View
                  </Button>
                  <Button
                    onClick={() => setEditingPromo(promo)}
                    className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-2 rounded-xl transition-colors flex items-center justify-center gap-2"
                    title="Edit"
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={() => openDeleteModal(promo)}
                    className="flex-shrink-0 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl transition-colors flex items-center justify-center"
                    title="Delete"
                  >
                    <Icon name="Delete" className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreatePromoModal
          onClose={() => setShowCreate(false)}
          onCreate={addPromo}
          entitiesLoading={entitiesLoading}
          approvedEntities={approvedEntities}
          selectedEntityId={selectedEntityId}
          setSelectedEntityId={setSelectedEntityId}
        />
      )}

      {editingPromo && (
        <EditPromoModal
          promo={editingPromo}
          onClose={() => setEditingPromo(null)}
          onUpdate={updatePromo}
          entitiesLoading={entitiesLoading}
          approvedEntities={approvedEntities}
          selectedEntityId={selectedEntityId}
          setSelectedEntityId={setSelectedEntityId}
        />
      )}

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
        onConfirm={confirmDeletePromo}
        itemType="promo code"
        itemName={` ${deleteModal.name} `}
      />

      {viewPromo && (
        <PromoDetailsModal
          promo={viewPromo}
          onClose={() => setViewPromo(null)}
          onReplaceImage={handleReplaceImage}
        />
      )}
    </div>
  );
}

/* -------------------- MODAL WRAPPER -------------------- */
function ModalWrapper({
  title,
  children,
  onClose,
  entitiesLoading,
  approvedEntities,
  selectedEntityId,
  setSelectedEntityId,
  applyToBookings,
  setApplyToBookings,
  applyToFBOrders,
  setApplyToFBOrders,
  isGlobal,
  setIsGlobal,
  isSpecial,
  setIsSpecial,
  oneTimePerUser,
  setOneTimePerUser,
  maxBookingHours,
  setMaxBookingHours,
  maxGuests,
  setMaxGuests,
  discountType,
}) {
  return (
    <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 md:ml-52 lg:ml-64 ml-14">
      <div className="bg-white rounded-2xl w-full max-w-3xl lg:max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden relative">
        <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center flex-shrink-0 bg-white z-10">
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          <Button onClick={onClose} className="hover:bg-gray-100 rounded-full p-2 transition-colors" title="Close">
            <Icon name="Close" className="w-8 h-8" />
          </Button>
        </div>

        <div className="overflow-y-auto flex-grow relative">
          <div className="px-8 pt-6 pb-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mb-8">
          {/* Left Column: Scope & Entity */}
          <div className="space-y-5">
            <div className="p-4 bg-purple-50 border border-purple-100 rounded-xl transition-all hover:shadow-sm">
              <label className="flex gap-3 items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!isGlobal}
                  onChange={(e) => setIsGlobal(e.target.checked)}
                  className="w-5 h-5 accent-purple-600 rounded"
                />
                <span className="font-semibold text-purple-800">Global Promo Code</span>
              </label>
              <p className="text-xs text-purple-600 mt-1.5 ml-8">Applies across all entities automatically</p>
            </div>

            {!isGlobal && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="text-sm font-semibold text-gray-700 block mb-2">
                  Target Entity
                  <RequiredLabel />
                </label>
                <Select
                  variant="modern"
                  value={selectedEntityId}
                  onValueChange={(val) => setSelectedEntityId(val)}
                >
                  <SelectTrigger className="border p-3 rounded-xl w-full bg-white shadow-sm hover:border-[#0d9488] transition-colors h-[50px]">
                    <SelectValue placeholder="Select an entity..." />
                  </SelectTrigger>
                  <SelectContent>
                    {approvedEntities.map((en) => (
                      <SelectItem key={en._id} value={en._id}>
                        {en.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-3">Applicable Areas</label>
              <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <label className="flex gap-2 items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!applyToBookings}
                    onChange={(e) => setApplyToBookings(e.target.checked)}
                    className="w-5 h-5 accent-[#0d9488] rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Bookings</span>
                </label>
                <label className="flex gap-2 items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!applyToFBOrders}
                    onChange={(e) => setApplyToFBOrders(e.target.checked)}
                    className="w-5 h-5 accent-[#0d9488] rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">F&B Orders</span>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Special Rules */}
          <div>
            <div className={`p-5 rounded-xl border transition-all duration-300 h-full ${isSpecial ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-gray-50 border-gray-100 hover:shadow-sm'}`}>
              <label className="flex gap-3 items-center cursor-pointer mb-5">
                <input
                  type="checkbox"
                  checked={!!isSpecial}
                  onChange={(e) => setIsSpecial(e.target.checked)}
                  className="w-5 h-5 accent-blue-600 rounded"
                />
                <span className={`font-semibold ${isSpecial ? 'text-blue-800' : 'text-gray-600'}`}>
                  Special Promo Config (ISTART)
                </span>
              </label>

              {isSpecial && (
                <div className="space-y-4 mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="flex gap-3 items-center cursor-pointer bg-white p-3.5 rounded-xl border border-blue-100 shadow-sm">
                    <input
                      type="checkbox"
                      checked={!!oneTimePerUser}
                      onChange={(e) => setOneTimePerUser(e.target.checked)}
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">One-time use per user</span>
                  </label>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 block mb-1.5">
                        {discountType === 'free_hours'
                          ? 'Free Hrs / Duration'
                          : 'Max Booking Hrs'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="24"
                        value={maxBookingHours}
                        onChange={(e) => setMaxBookingHours(e.target.value)}
                        className="w-full border border-blue-100 p-2.5 rounded-xl bg-white focus:ring-2 focus:ring-blue-200 outline-none transition-shadow shadow-sm"
                        placeholder="e.g., 6"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-600 block mb-1.5">Max Guests</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={maxGuests}
                        onChange={(e) => setMaxGuests(e.target.value)}
                        className="w-full border border-blue-100 p-2.5 rounded-xl bg-white focus:ring-2 focus:ring-blue-200 outline-none transition-shadow shadow-sm"
                        placeholder="e.g., 2"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50/80 px-8 py-6 border-t border-gray-100 flex-grow relative">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-5 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#0d9488]"></span>
          Promo Details
        </h3>
        {children}
      </div>
    </div>
  </div>
</div>
  );
}

function ModalActions({ onClose, submitLabel }) {
  return (
    <div className="sticky bottom-0 flex gap-3 justify-end py-4 px-8 -mx-8 -mb-6 w-[calc(100%+4rem)] bg-gray-50/95 backdrop-blur-md border-t border-gray-200 mt-6 z-20">
      <Button
        type="button"
        onClick={onClose}
        className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900 font-semibold px-8 py-2.5 rounded-xl transition-all shadow-sm focus:ring-2 focus:ring-gray-200 outline-none"
        title="Cancel"
      >
        Cancel
      </Button>
      <Button
        type="submit"
        className="bg-[#0d9488] hover:bg-teal-700 text-white font-semibold px-10 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 outline-none"
        title={submitLabel}
      >
        {submitLabel}
      </Button>
    </div>
  );
}

function Input({ label, name, required, className, ...props }) {
  return (
    <div>
      <label className="text-sm font-semibold text-gray-700 block mb-2">
        {label}
        {required && <RequiredLabel />}
      </label>
      <input name={name} {...props} className={className || "w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-[#0d9488] outline-none transition-all"} />
    </div>
  );
}

export const RequiredLabel = () => <span className="text-red-500 ml-1">*</span>;
