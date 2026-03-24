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
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Promo Code"
          name="code"
          required
          onChange={handleChange}
          placeholder="e.g., ISTART"
        />

        {/* Discount Type Selector */}
        <div>
          <label className="text-sm font-semibold block mb-2">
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
            <SelectTrigger className="w-full border p-5 rounded-xl bg-white">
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
        )}

        <Input
          label="Total Usage Limit"
          name="max_uses"
          type="number"
          onChange={handleChange}
          placeholder="0 = unlimited"
        />
        <Input
          label="Valid Until (Date & Time)"
          name="valid_until"
          type="datetime-local"
          onChange={handleChange}
          min={new Date().toISOString().slice(0, 16)}
        />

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
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Promo Code"
          name="code"
          value={formData.code}
          onChange={handleChange}
          required
        />

        {/* Discount Type Selector */}
        <div>
          <label className="text-sm font-semibold block mb-2">Discount Type</label>
          <Select
            variant="modern"
            value={formData.discount_type}
            onValueChange={(val) =>
              handleChange({
                target: { name: 'discount_type', value: val },
              })
            }
          >
            <SelectTrigger className="w-full border p-3 rounded-xl bg-white">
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

        <label className="flex gap-2 items-center">
          <input
            type="checkbox"
            name="is_active"
            checked={formData.is_active}
            onChange={handleChange}
          />
          Active
        </label>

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
              className="bg-primary text-white px-3 py-1 rounded disabled:opacity-50"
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
          className="bg-primary text-white items-center gap-1 flex px-4 py-2 rounded-xl justify-center"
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
              className="border rounded-xl p-4 flex flex-col justify-between bg-white shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono font-bold text-lg">{promo.code}</div>
                    {promo.is_global && (
                      <span className="inline-block bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded mt-1">
                        Global
                      </span>
                    )}
                  </div>
                  <Button
                    className="rounded-full bg-primary flex items-center justify-center"
                    onClick={() => setViewPromo(promo)}
                    title="View"
                  >
                    <Icon name="EyeOutLIneWhite" className="w-5 h-5" />
                  </Button>
                </div>

                <p className="mt-2 text-sm font-medium">
                  {promo.discount_type === 'free_hours'
                    ? `${promo.free_hours_value || promo.special_promo_config?.max_booking_hours || 6} FREE Hours`
                    : promo.discount_type === 'fixed_amount'
                      ? `₹${promo.discount_value} OFF`
                      : `${promo.discount_value}% OFF`}
                </p>

                <div className="mt-2 text-sm text-gray-600 space-y-1">
                  {!promo.is_global && (
                    <div>Entity: {promo.entity_name || promo.entity_id?.name}</div>
                  )}
                  <div>
                    Uses: {promo.current_uses || 0}/{promo.max_uses || '∞'}
                  </div>
                  {promo.valid_until && (
                    <div>Expires: {new Date(promo.valid_until).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                  )}
                  {promo.special_promo_config?.one_time_per_user && (
                    <span className="text-blue-600 text-xs">One-time per user</span>
                  )}
                </div>
              </div>

              <div className="flex gap-2 mt-4 justify-end">
                <Button
                  onClick={() => setEditingPromo(promo)}
                  className="bg-blue-100 px-3 py-1 rounded-lg"
                  title="Edit"
                >
                  <Icon name="Edit" className="w-8 h-8" />
                </Button>
                <Button
                  onClick={() => openDeleteModal(promo)}
                  className="bg-red-100 px-3 py-1 rounded-lg"
                  title="Delete"
                >
                  <Icon name="Delete" className="w-8 h-8" />
                </Button>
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
    <div className="fixed inset-0 z-10 bg-black/40 backdrop-blur-sm flex items-start sm:items-center justify-center overflow-auto p-4 md:ml-52 lg:ml-64 ml-14">
      <div className="bg-white px-6 py-2 rounded-lg w-full max-w-xl md:max-w-2xl max-h-[70vh] overflow-auto">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold">{title}</h2>
          <Button onClick={onClose} title="Close">
            <Icon name="Close" className="w-12 h-12" />
          </Button>
        </div>

        {/* Global Toggle */}
        <div className="mb-4 p-3 bg-purple-50 rounded-lg">
          <label className="flex gap-2 items-center cursor-pointer">
            <input
              type="checkbox"
              checked={!!isGlobal}
              onChange={(e) => setIsGlobal(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="font-semibold text-purple-700">Global Promo Code</span>
          </label>
          <p className="text-xs text-gray-500 mt-1">Works across all entities</p>
        </div>

        {/* Entity Selection */}
        {!isGlobal && (
          <div className="mb-4">
            <label className="text-sm font-semibold block mb-1">
              Entity
              <RequiredLabel />
            </label>

            <Select
              variant="modern"
              value={selectedEntityId}
              onValueChange={(val) => setSelectedEntityId(val)}
            >
              <SelectTrigger className="border p-2 rounded-lg w-full bg-white">
                <SelectValue placeholder="Select entity" />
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

        {/* Apply To */}
        <div className="mb-4 flex items-center gap-6">
          <label className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={!!applyToBookings}
              onChange={(e) => setApplyToBookings(e.target.checked)}
            />
            <span className="text-sm">Apply to Bookings</span>
          </label>
          <label className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={!!applyToFBOrders}
              onChange={(e) => setApplyToFBOrders(e.target.checked)}
            />
            <span className="text-sm">Apply to F&B Orders</span>
          </label>
        </div>

        {/* Special Promo Config */}
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <label className="flex gap-2 items-center cursor-pointer mb-2">
            <input
              type="checkbox"
              checked={!!isSpecial}
              onChange={(e) => setIsSpecial(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="font-semibold text-blue-700">Special Promo (ISTART-type)</span>
          </label>

          {isSpecial && (
            <div className="space-y-3 mt-3 pl-4 border-l-2 border-blue-200">
              <label className="flex gap-2 items-center">
                <input
                  type="checkbox"
                  checked={!!oneTimePerUser}
                  onChange={(e) => setOneTimePerUser(e.target.checked)}
                />
                <span className="text-sm">One-time use per user</span>
              </label>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-semibold block mb-1">
                    {discountType === 'free_hours'
                      ? 'Free Hours / Max Duration'
                      : 'Max Booking Hours'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={maxBookingHours}
                    onChange={(e) => setMaxBookingHours(e.target.value)}
                    className="w-full border p-2 rounded"
                    placeholder="e.g., 6"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-semibold block mb-1">Max Guests per Booking</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={maxGuests}
                    onChange={(e) => setMaxGuests(e.target.value)}
                    className="w-full border p-2 rounded"
                    placeholder="e.g., 2"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {children}
      </div>
    </div>
  );
}

function ModalActions({ onClose, submitLabel }) {
  return (
    <div className="flex gap-2 justify-end pt-0 pb-4 w-full">
      <Button
        type="button"
        onClick={onClose}
        className="border px-8 py-1 rounded-lg"
        title="Cancel"
      >
        Cancel
      </Button>
      <Button
        type="submit"
        className="bg-primary text-white px-8 py-1 rounded-lg"
        title={submitLabel}
      >
        {submitLabel}
      </Button>
    </div>
  );
}

function Input({ label, name, required, ...props }) {
  return (
    <div>
      <label className="text-sm font-semibold block mb-2">
        {label}
        {required && <RequiredLabel />}
      </label>
      <input name={name} {...props} className="w-full border p-3 rounded-xl" />
    </div>
  );
}

export const RequiredLabel = () => <span className="text-danger ml-1">*</span>;
