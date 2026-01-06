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

/* -------------------- CREATE MODAL -------------------- */
function CreatePromoModal({ onClose, onCreate, entitiesLoading, approvedEntities, selectedEntityId, setSelectedEntityId }) {
  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    max_uses: '',
    valid_until: '',
  });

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
  const [formData, setFormData] = useState(promo);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(formData);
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
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Promo Code" name="code" value={formData.code} onChange={handleChange} />

        <Input
          label="Discount Value"
          name="discount_value"
          type="number"
          value={formData.discount_value}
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

/* -------------------- MAIN COMPONENT -------------------- */
export default function PromoCode() {
  const [promoCodes, setPromoCodes] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [selectedEntityId, setSelectedEntityId] = useState('');

  // Promo code APIs
  const { data: promoData, isLoading: promosLoading, refetch: refetchPromos } = useGetPromoCodesQuery();
  const [createPromoCode] = useCreatePromoCodeMutation();
  const [deletePromoCode] = useDeletePromoCodeMutation();
  const [updatePromoCode] = useUpdatePromoCodeMutation();

  // sync server promo list into local state and normalize id
  useEffect(() => {
    const list = promoData?.data || [];
    setPromoCodes(
      Array.isArray(list)
        ? list.map((item) => ({ ...item, id: item._id || item.id }))
        : []
    );
  }, [promoData]);

  const addPromo = async (promo) => {
    try {
      if (!selectedEntityId) {
        alert('Please select an entity for this promo code.');
        return;
      }

      if (!promo.code || !promo.discount_value) {
        alert('Promo code and discount value are required.');
        return;
      }

      const body = {
        entity_id: selectedEntityId,
        code: promo.code.toUpperCase(),
        discount_value: Number(promo.discount_value),
        max_uses: promo.max_uses ? Number(promo.max_uses) : 0,
        valid_until: promo.valid_until || null,
      };

      await createPromoCode(body).unwrap();
      await refetchPromos();
    } catch (err) {
      console.error('Create promo failed', err);
    }
  };

  const updatePromo = async (updated) => {
    try {
      const id = updated.id || updated._id;
      await updatePromoCode({ id, ...updated }).unwrap();
      await refetchPromos();
    } catch (err) {
      console.error('Update promo failed', err);
    }
  };

  const deletePromo = async (id) => {
    try {
      await deletePromoCode(id).unwrap();
      await refetchPromos();
    } catch (err) {
      console.error('Delete promo failed', err);
    }
  };

  // Fetch entities and show only approved ones in the dropdown
  const { data: entityData, isLoading: entitiesLoading } = useGetEntityQuery({ limit: 1000 });
  const entities = entityData?.data || [];
  const approvedEntities = entities.filter((e) => e.audit_status === 'Approved');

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
                <div className="font-mono font-bold break-words">{promo.code}</div>
                <p className="mt-2 text-sm">{promo.discount_value}% OFF</p>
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
    </div>
  );
}

/* -------------------- REUSABLE UI -------------------- */
function ModalWrapper({ title, children, onClose, entitiesLoading, approvedEntities, selectedEntityId, setSelectedEntityId }) {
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

