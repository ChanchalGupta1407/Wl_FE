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

/* -------------------- CREATE MODAL -------------------- */
function CreatePromoModal({ onClose, onCreate, entitiesLoading, approvedEntities, selectedEntityId, setSelectedEntityId }) {
  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    max_uses: '',
    valid_until: '',
  });
  const [voucherFile, setVoucherFile] = useState(null);
  const [applyToBookings, setApplyToBookings] = useState(false);
  const [applyToFBOrders, setApplyToFBOrders] = useState(true); // default ticked

  const handleSubmit = (e) => {
    e.preventDefault();

    onCreate({
      id: Date.now(),
      code: formData.code.toUpperCase(),
      discount_type: 'percentage',
      discount_value: Number(formData.discount_value),
      max_uses: formData.max_uses ? Number(formData.max_uses) : 0,
      valid_until: formData.valid_until || null,
      current_uses: 0,
      is_active: true,
      created_at: new Date().toISOString(),
      voucherFile,
      applyToBookings,
      applyToFBOrders,
    });

    onClose();
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const today = new Date().toISOString().slice(0, 10);

  return (
    <ModalWrapper
      title="Create Promo Code"
      onClose={onClose}
      entitiesLoading={entitiesLoading}
      approvedEntities={approvedEntities}
      selectedEntityId={selectedEntityId}
      setSelectedEntityId={setSelectedEntityId}
      voucherFile={voucherFile}
      setVoucherFile={setVoucherFile}
      applyToBookings={applyToBookings}
      setApplyToBookings={setApplyToBookings}
      applyToFBOrders={applyToFBOrders}
      setApplyToFBOrders={setApplyToFBOrders}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Promo Code" name="code" required onChange={handleChange} />

        <Input
          label="Discount Value (%)"
          name="discount_value"
          type="number"
          min={1}
          max={100}
          step={1}
          required
          onChange={handleChange}
        />

        <Input label="Max Users" name="max_uses" type="number" onChange={handleChange} />
        <Input label="Valid Until" name="valid_until" type="date" onChange={handleChange} min={today} />

        <ModalActions onClose={onClose} submitLabel="Create" />
      </form>
    </ModalWrapper>
  );
}

/* -------------------- EDIT MODAL -------------------- */
function EditPromoModal({ promo, onClose, onUpdate, entitiesLoading, approvedEntities, selectedEntityId, setSelectedEntityId }) {
  // Ensure formData is initialized with correct keys and values
  const [formData, setFormData] = useState({
    ...promo,
    discount_value: promo.discount_value ?? '',
    discount_type: promo.discount_type ?? 'percentage',
    max_uses: promo.max_uses ?? '',
    valid_until: promo.valid_until ? promo.valid_until.slice(0, 10) : '',
    is_active: promo.is_active ?? true,
  });
  const [voucherFile, setVoucherFile] = useState(null);
  const [applyToBookings, setApplyToBookings] = useState(
    promo.apply_to_bookings ?? promo.applyToBookings ?? false
  );
  const [applyToFBOrders, setApplyToFBOrders] = useState(
    promo.apply_to_fnb_orders ?? promo.applyToFBOrders ?? true
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Pass correct keys for API
    onUpdate({
      ...formData,
      voucherFile,
      applyToBookings,
      applyToFBOrders,
      discount_type: formData.discount_type || 'percentage',
      discount_value: Number(formData.discount_value),
      max_uses: formData.max_uses ? Number(formData.max_uses) : 0,
      valid_until: formData.valid_until || null,
      is_active: formData.is_active,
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
      voucherFile={voucherFile}
      setVoucherFile={setVoucherFile}
      applyToBookings={applyToBookings}
      setApplyToBookings={setApplyToBookings}
      applyToFBOrders={applyToFBOrders}
      setApplyToFBOrders={setApplyToFBOrders}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Promo Code" name="code" value={formData.code} onChange={handleChange} required />

        <Input
          label="Discount Value (%)"
          name="discount_value"
          type="number"
          min={1}
          max={100}
          step={1}
          value={formData.discount_value}
          onChange={handleChange}
          required
        />

        <Input
          label="Max Users"
          name="max_uses"
          type="number"
          value={formData.max_uses}
          onChange={handleChange}
        />
        <Input
          label="Valid Until"
          name="valid_until"
          type="date"
          value={formData.valid_until}
          onChange={handleChange}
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full p-6 relative">
        <button onClick={onClose} className="absolute top-3 right-3 bg-gray-100 rounded-full p-2">
          <Icon name="Close" className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold mb-4">Promo Details</h2>
        <div className="mb-3">
          <div className="font-mono font-bold break-words">{promo.code}</div>
          <div className="text-sm text-gray-700 mb-2">
            <span className="font-semibold">Entity:</span> {promo.entity_id?.name || promo.entity_name}
          </div>
        </div>
        <div className="mb-4">
          <div className="font-semibold mb-1">Voucher Image:</div>
          {promo.voucher_image ? (
            <img src={promo.voucher_image} alt="Voucher" className="max-h-40 rounded mb-2" />
          ) : (
            <div className="text-gray-400">No voucher image</div>
          )}
          <div className="flex flex-col gap-2">
            <input type="file" accept="image/*" onChange={handleFileChange} />
            <button
              className="bg-primary text-white px-3 py-1 rounded disabled:opacity-50"
              onClick={handleReplace}
              disabled={!newFile}
              type="button"
            >
              {promo.voucher_image ? 'Replace Image' : 'Add Image'}
            </button>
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

  // Promo code APIs
  const { data: promoData, isLoading: promosLoading, refetch: refetchPromos } = useGetPromoCodesQuery();
  const [createPromoCode] = useCreatePromoCodeMutation();
  const [deletePromoCode] = useDeletePromoCodeMutation();
  const [updatePromoCode] = useUpdatePromoCodeMutation();
  const [uploadFile] = useUploadFileMutation();

  // sync server promo list into local state and normalize id
  useEffect(() => {
    const list = promoData?.data || [];
    setPromoCodes(
      Array.isArray(list)
        ? list.map((item) => ({
          ...item,
          id: item._id || item.id,
          entity_name: (item.entity_id && (item.entity_id.name || item.entity_id.entity_name)) || item.entity_name || '',
        }))
        : []
    );
  }, [promoData]);

  const addPromo = async (promo) => {
    try {
      if (!selectedEntityId) {
        toastService.error('Please select an entity for this promo code.');
        return;
      }

      if (!promo.code || !promo.discount_value) {
        toastService.error('Promo code and discount value are required.');
        return;
      }

      // If a voucher file was provided, upload it first and get a URL
      let voucherImageUrl = null;
      try {
        if (promo.voucherFile) {
          const formData = new FormData();
          formData.append('file', promo.voucherFile);
          const uploadRes = await uploadFile(formData).unwrap();
          voucherImageUrl = uploadRes?.data?.fileUrl || null;
        }
      } catch (err) {
        console.error('Voucher upload failed', err);
        toastService.error('Voucher upload failed. Promo not created.');
        return;
      }

      const body = {
        entity_id: selectedEntityId,
        code: promo.code.toUpperCase(),
        discount_value: Number(promo.discount_value),
        max_uses: promo.max_uses ? Number(promo.max_uses) : 0,
        valid_until: promo.valid_until || null,
        apply_to_bookings: !!promo.applyToBookings,
        apply_to_fnb_orders: !!promo.applyToFBOrders,
        voucher_image_url: voucherImageUrl,
      };

      await createPromoCode(body).unwrap();
      await refetchPromos();
    } catch (err) {
      toastService.error('Create promo failed: ' + (err?.message || 'Something went wrong'));
    }
  };

  const updatePromo = async (updated) => {
    try {
      const id = updated.id || updated._id;

      // Determine entity_id: prefer updated.entity_id, then selectedEntityId, then fallback to promo entity_id
      let entityIdToUse = updated.entity_id || selectedEntityId;
      if (!entityIdToUse && editingPromo && (editingPromo.entity_id || editingPromo.id)) {
        entityIdToUse = editingPromo.entity_id || editingPromo.id;
      }
      // If entity_id is an object (from select or API), extract its _id
      if (entityIdToUse && typeof entityIdToUse === 'object' && entityIdToUse._id) {
        entityIdToUse = entityIdToUse._id;
      }

      if (!entityIdToUse) {
        toastService.error('Please select an entity for this promo code.');
        return;
      }

      // If a voucher file is present, upload and replace
      let voucherImageUrl = null;
      try {
        if (updated.voucherFile) {
          const formData = new FormData();
          formData.append('file', updated.voucherFile);
          const uploadRes = await uploadFile(formData).unwrap();
          voucherImageUrl = uploadRes?.data?.fileUrl || null;
        }
      } catch (err) {
        console.error('Voucher upload failed', err);
        toastService.error('Voucher upload failed. Promo not updated.');
        return;
      }

      // Always use updated.code for promo_code in payload
      const body = {
        entity_id: entityIdToUse,
        code: updated.code, 
        discount_type: updated.discount_type || 'percentage',
        discount_value: Number(updated.discount_value),
        max_uses: updated.max_uses ? Number(updated.max_uses) : 0,
        valid_until: updated.valid_until || null,
        is_active: updated.is_active,
        apply_to_bookings: !!updated.applyToBookings,
        apply_to_fnb_orders: !!updated.applyToFBOrders,
        ...(voucherImageUrl ? { voucher_image_url: voucherImageUrl } : {}),
      };

      await updatePromoCode({ id, body }).unwrap();
      await refetchPromos();
    } catch (err) {
      toastService.error('Update promo failed: ' + (err?.message || 'Something went wrong'));
    }
  };

  const deletePromo = async (id) => {
    try {
      await deletePromoCode(id).unwrap();
      await refetchPromos();
    } catch (err) {
      toastService.error('Delete promo failed: ' + (err?.message || 'Something went wrong'));
    }
  };

  // Fetch entities and show only approved ones in the dropdown
  const { data: entityData, isLoading: entitiesLoading } = useGetEntityQuery({ limit: 1000 });
  const entities = entityData?.data || [];
  const approvedEntities = entities.filter((e) => e.audit_status === 'Approved');

  // Add handler for replacing voucher image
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
          body: {
            voucher_image_url: voucherImageUrl,
          },
        }).unwrap();
        await refetchPromos();
        toastService.success('Voucher image replaced!');
        setViewPromo(null);
      }
    } catch (err) {
      toastService.error('Failed to replace image');
    }
  };

  return (
    <div className="overflow-y-hidden">
      <AdminPortalHeader title="Promo Codes Management" />
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-3 md:mb-0">
          <h1 className="text-2xl sm:text-3xl font-bold flex gap-2 items-center ">
            Promo Codes Management
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Monitor and manage all promotional code usage and discounts.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setShowCreate(true)}
            className="bg-primary text-white items-center gap-1 flex px-4 py-2 rounded-xl w-full md:w-auto justify-center"
          >
            <Icon name="PlusWhite" className="w-6 h-6" /> Create
          </button>
        </div>
      </div>

      {promoCodes.length === 0 ? (
        <p className="text-gray-500 px-4 sm:px-6 lg:px-8 py-6">No promo codes yet</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 sm:px-6 lg:px-8">
          {promoCodes.map((promo) => (
            <div key={promo.id} className="border rounded-xl p-4 flex flex-col justify-between h-full bg-white shadow-md">
              <div>
                <div className="flex items-center justify-between">
                  <div className="font-mono font-bold text-lg break-words">{promo.code}</div>
                  <button
                    className="rounded-full bg-primary"
                    onClick={() => setViewPromo(promo)}
                    title="View Details"
                  >
                    <Icon name="EyeOutLIneWhite" className="w-7 h-7" />
                  </button>
                </div>
                <p className="mt-2 text-sm">{promo.discount_value}% OFF</p>

                {promo.apply_to_fnb_orders && (
                  <div className="mt-3 text-sm text-gray-700 space-y-1">
                    <div><span className="font-semibold">Entity:</span> {promo.entity_name || (promo.entity_id && (promo.entity_id.name || promo.entity_id.entity_name))}</div>
                    <div><span className="font-semibold">Max Uses:</span> {promo.max_uses ?? promo.maxUses ?? '—'}</div>
                    <div><span className="font-semibold">Valid Until:</span> {promo.valid_until ? new Date(promo.valid_until).toLocaleDateString() : '—'}</div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-4 justify-end">
                <button
                  onClick={() => setEditingPromo(promo)}
                  className="bg-blue-100 px-3 py-1 rounded flex items-center justify-center"
                >
                  <Icon name="Edit" className="w-6 h-6" />
                </button>
                <button
                  onClick={() => deletePromo(promo.id)}
                  className="bg-red-100 px-3 py-1 rounded flex items-center justify-center"
                >
                  <Icon name="Delete" className="w-6 h-6" />
                </button>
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

/* -------------------- REUSABLE UI -------------------- */
function ModalWrapper({ title, children, onClose, entitiesLoading, approvedEntities, selectedEntityId, setSelectedEntityId, voucherFile, setVoucherFile, applyToBookings, setApplyToBookings, applyToFBOrders, setApplyToFBOrders }) {
  return (
    <div className="fixed inset-0 z-10 bg-black/40 flex items-start sm:items-center justify-center overflow-auto p-4 md:ml-52 lg:ml-64 ml-14">

      <div className="bg-white p-6 rounded-xl w-full max-w-xl sm:max-w-xl md:max-w-3xl max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center gap-3 mb-3">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose}>
            <Icon name="Close" className="w-7 h-7" />
          </button>
        </div>
        <div className="mb-4 gap-4">
          <div className="flex-1">
            <label className="text-sm font-semibold block mb-1 w-full">Entity<RequiredLabel /></label>
            <select
              value={selectedEntityId}
              onChange={(e) => setSelectedEntityId && setSelectedEntityId(e.target.value)}
              className="border p-2 rounded-xl bg-white w-full"
              disabled={entitiesLoading || !(approvedEntities && approvedEntities.length)}
            >
              <option value="">{entitiesLoading ? 'Loading entities...' : (!approvedEntities || approvedEntities.length === 0 ? 'No approved entities' : 'Select entity')}</option>
              {(approvedEntities || []).map((en) => (
                <option key={en._id || en.id} value={en._id || en.id}>
                  {en.name || en.entity_name}
                </option>
              ))}
            </select>
          </div>


        </div>
        {/* These handlers/state are passed from parent modals (Create/Edit) */}
        <div className="mb-4 space-y-3">

          <div className="flex items-center gap-6">
            <label className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={!!applyToBookings}
                onChange={(e) => setApplyToBookings && setApplyToBookings(e.target.checked)}
              />
              <span className="text-sm">Apply to Bookings</span>
            </label>

            <label className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={!!applyToFBOrders}
                onChange={(e) => setApplyToFBOrders && setApplyToFBOrders(e.target.checked)}
              />
              <span className="text-sm">Apply to F &amp; B orders</span>
            </label>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}

function ModalActions({ onClose, submitLabel }) {
  return (
    <div className="flex flex-col sm:flex-row gap-2 pt-4">
      <button type="button" onClick={onClose} className="border px-4 py-2 rounded w-full sm:w-auto">
        Cancel
      </button>
      <button type="submit" className="bg-primary text-white px-4 py-2 rounded w-full sm:w-auto">
        {submitLabel}
      </button>
    </div>
  );
}

function Input({ label, name, ...props }) {
  return (
    <div>
      <label className="text-sm font-semibold block mb-2">
        {label}
        {name !== 'max_uses' && <RequiredLabel />}
      </label>
      <input name={name} {...props} className="w-full border p-3 rounded-xl" />
    </div>
  );
}

export const RequiredLabel = () => {
  return <span className="text-danger ml-1">*</span>;
};

