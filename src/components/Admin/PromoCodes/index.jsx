import { useState, useEffect } from 'react';
import AdminPortalHeader from '../../AdminPortalHeader';
import Icon from '../../Icon/Icon';
import Button from '../../common/Button';
import DeleteConfirmationModal from '../../common/DeleteConfirmationModal';
import PromoCodeBuilder from './PromoCodeBuilder';
import PromoCodeCloneModal from './PromoCodeCloneModal';
import { PromoCodeBadge } from '../../common/promo';
import { useGetEntityQuery } from '../../../store/services/adminApi';
import {
  useGetPromoCodesQuery,
  useCreatePromoCodeMutation,
  useDeletePromoCodeMutation,
  useUpdatePromoCodeMutation,
  useClonePromoCodeMutation,
} from '../../../store/services/promoCodeApi';
import { useUploadFileMutation } from '../../../store/services/api';
import toastService from '../../../utils/toastService';

// ─── Filters ─────────────────────────────────────────────────────────────────
const STATUS_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Expired', value: 'expired' },
];

const SCOPE_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Global', value: 'global' },
  { label: 'Entity', value: 'entity' },
];

export default function PromoCodesPage() {
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [cloneSource, setCloneSource] = useState(null);
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [scopeFilter, setScopeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: promoData, isLoading: promosLoading, refetch: refetchPromos } = useGetPromoCodesQuery();
  const [createPromoCode, { isLoading: creating }] = useCreatePromoCodeMutation();
  const [deletePromoCode] = useDeletePromoCodeMutation();
  const [updatePromoCode, { isLoading: updating }] = useUpdatePromoCodeMutation();
  const [clonePromoCode, { isLoading: cloning }] = useClonePromoCodeMutation();
  const [uploadFile] = useUploadFileMutation();
  const { data: entityData, isLoading: entitiesLoading } = useGetEntityQuery({ limit: 1000 });

  const approvedEntities = (entityData?.data || []).filter((e) => e.audit_status === 'Approved');
  const allPromos = (promoData?.data || []).map((item) => ({
    ...item,
    id: item._id || item.id,
    entity_name:
      (item.entity_id && (item.entity_id.name || item.entity_id.entity_name)) ||
      item.entity_name ||
      '',
  }));

  // ── Client-side filtering ─────────────────────────────────────────────────
  const now = new Date();
  const filteredPromos = allPromos.filter((p) => {
    // Status filter
    if (statusFilter === 'active' && (!p.is_active || (p.valid_until && new Date(p.valid_until) < now))) return false;
    if (statusFilter === 'inactive' && p.is_active) return false;
    if (statusFilter === 'expired' && !(p.valid_until && new Date(p.valid_until) < now)) return false;

    // Scope filter
    if (scopeFilter === 'global' && !p.is_global) return false;
    if (scopeFilter === 'entity' && p.is_global) return false;

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matches =
        p.code?.toLowerCase().includes(q) ||
        p.entity_name?.toLowerCase().includes(q);
      if (!matches) return false;
    }

    return true;
  });

  // ── Handlers ─────────────────────────────────────────────────────────────
  const uploadVoucherImage = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await uploadFile(fd).unwrap();
    return res?.data?.fileUrl || null;
  };

  const handleCreate = async (payload) => {
    try {
      if (!payload.is_global && !selectedEntityId) {
        toastService.error('Please select an entity or mark as Global.');
        return;
      }
      await createPromoCode({
        ...payload,
        entity_id: payload.is_global ? null : selectedEntityId,
      }).unwrap();
      await refetchPromos();
      setShowBuilder(false);
      setSelectedEntityId('');
      toastService.success('Promo code created!');
    } catch (err) {
      toastService.error('Create failed: ' + (err?.data?.message || err?.message || 'Error'));
    }
  };

  const handleUpdate = async (payload) => {
    if (!editingPromo) return;
    try {
      const id = editingPromo.id || editingPromo._id;
      let entityIdToUse = payload.is_global ? null : editingPromo.entity_id || selectedEntityId;
      if (entityIdToUse && typeof entityIdToUse === 'object') entityIdToUse = entityIdToUse._id;

      if (!payload.is_global && !entityIdToUse) {
        toastService.error('Please select an entity or mark as Global.');
        return;
      }

      await updatePromoCode({ id, body: { ...payload, entity_id: entityIdToUse } }).unwrap();
      await refetchPromos();
      setEditingPromo(null);
      toastService.success('Promo updated!');
    } catch (err) {
      toastService.error('Update failed: ' + (err?.data?.message || err?.message || 'Error'));
    }
  };

  const handleClone = async (newCode) => {
    if (!cloneSource) return;
    try {
      await clonePromoCode({ id: cloneSource.id || cloneSource._id, new_code: newCode }).unwrap();
      await refetchPromos();
      setCloneSource(null);
      toastService.success(`Cloned as ${newCode}!`);
    } catch (err) {
      toastService.error('Clone failed: ' + (err?.data?.message || err?.message || 'Error'));
    }
  };

  const confirmDelete = async () => {
    try {
      await deletePromoCode(deleteModal.id).unwrap();
      await refetchPromos();
      toastService.success('Promo deleted!');
    } catch {
      toastService.error('Delete failed');
    } finally {
      setDeleteModal({ isOpen: false, id: null, name: '' });
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="overflow-y-hidden">
      <AdminPortalHeader title="Promo Codes" />

      <div className="px-4 sm:px-6 py-6">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Promo Codes</h1>
            <p className="text-sm text-gray-500 mt-1">
              {filteredPromos.length} code{filteredPromos.length !== 1 ? 's' : ''}
              {searchQuery || statusFilter || scopeFilter ? ' (filtered)' : ''}
            </p>
          </div>
          <Button
            onClick={() => setShowBuilder(true)}
            className="bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-all"
            title="Create Promo Code"
          >
            <Icon name="PlusWhite" className="w-5 h-5" />
            Create Promo
          </Button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          {/* Search */}
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-[180px] max-w-xs shadow-sm">
            <Icon name="Search" className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code or entity..."
              className="flex-1 text-sm outline-none bg-transparent text-gray-700 placeholder-gray-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600">
                <Icon name="Close" className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Status pills */}
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  statusFilter === f.value
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-teal-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Scope pills */}
          <div className="flex gap-1.5 flex-wrap">
            {SCOPE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setScopeFilter(f.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  scopeFilter === f.value
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {promosLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredPromos.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <span className="text-4xl mb-4 block">🔖</span>
            <p className="font-medium text-gray-500">No promo codes found</p>
            {(searchQuery || statusFilter || scopeFilter) && (
              <button
                onClick={() => { setSearchQuery(''); setStatusFilter(''); setScopeFilter(''); }}
                className="mt-2 text-sm text-teal-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPromos.map((promo) => (
              <PromoCodeCard
                key={promo.id}
                promo={promo}
                onEdit={() => {
                  setEditingPromo(promo);
                  setSelectedEntityId(
                    promo.entity_id
                      ? typeof promo.entity_id === 'object'
                        ? promo.entity_id._id
                        : promo.entity_id
                      : '',
                  );
                }}
                onClone={() => setCloneSource(promo)}
                onDelete={() => setDeleteModal({ isOpen: true, id: promo.id, name: promo.code })}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create builder */}
      {showBuilder && (
        <PromoCodeBuilder
          mode="create"
          approvedEntities={approvedEntities}
          entitiesLoading={entitiesLoading}
          selectedEntityId={selectedEntityId}
          setSelectedEntityId={setSelectedEntityId}
          onSubmit={handleCreate}
          onClose={() => { setShowBuilder(false); setSelectedEntityId(''); }}
          isSubmitting={creating}
        />
      )}

      {/* Edit builder */}
      {editingPromo && (
        <PromoCodeBuilder
          mode="edit"
          initialData={editingPromo}
          approvedEntities={approvedEntities}
          entitiesLoading={entitiesLoading}
          selectedEntityId={selectedEntityId}
          setSelectedEntityId={setSelectedEntityId}
          onSubmit={handleUpdate}
          onClose={() => { setEditingPromo(null); setSelectedEntityId(''); }}
          isSubmitting={updating}
        />
      )}

      {/* Clone modal */}
      {cloneSource && (
        <PromoCodeCloneModal
          sourcePromo={cloneSource}
          onConfirm={handleClone}
          onClose={() => setCloneSource(null)}
          isLoading={cloning}
        />
      )}

      {/* Delete confirmation */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
        onConfirm={confirmDelete}
        itemType="promo code"
        itemName={` ${deleteModal.name} `}
      />
    </div>
  );
}

// ─── PromoCodeCard ────────────────────────────────────────────────────────────
function PromoCodeCard({ promo, onEdit, onClone, onDelete }) {
  const isExpired = promo.valid_until && new Date(promo.valid_until) < new Date();

  return (
    <div className="group border border-gray-100 rounded-2xl overflow-hidden flex flex-col bg-white shadow-sm hover:shadow-xl transition-all duration-300">
      {/* Image / banner */}
      <div className="relative h-36 bg-gray-50 flex items-center justify-center overflow-hidden border-b">
        {promo.voucher_image || promo.voucher_image_url ? (
          <img
            src={promo.voucher_image || promo.voucher_image_url}
            alt={promo.code}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex flex-col items-center text-gray-300">
            <span className="text-4xl">🎟</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
          {promo.is_global && (
            <span className="bg-purple-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
              Global
            </span>
          )}
          {promo.is_hidden && (
            <span className="bg-gray-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
              🔒 Hidden
            </span>
          )}
        </div>
        <div
          className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full shadow ${
            isExpired
              ? 'bg-orange-500 text-white'
              : promo.is_active
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
          }`}
        >
          {isExpired ? 'Expired' : promo.is_active ? 'Active' : 'Inactive'}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-grow justify-between">
        <div>
          {/* Code + discount */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="font-mono font-black text-lg tracking-wider text-gray-800 bg-gray-100 px-3 py-1 rounded-lg">
              {promo.code}
            </div>
            <PromoCodeBadge
              code={promo.code}
              discountType={promo.discount_type}
              discountValue={promo.discount_value}
              freeHoursValue={promo.free_hours_value}
              applyTo={{ bookings: promo.apply_to_bookings, fnb: promo.apply_to_fnb_orders }}
              isExpired={isExpired}
              size="md"
            />
          </div>

          {/* Meta */}
          <div className="space-y-1.5 text-sm text-gray-500 border-t border-gray-100 pt-3">
            {!promo.is_global && promo.entity_name && (
              <div className="flex justify-between">
                <span className="text-gray-400">Entity</span>
                <span className="font-medium text-gray-700 truncate ml-2 max-w-[60%]">{promo.entity_name}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-400">Uses</span>
              <span className="font-medium text-gray-700">
                {promo.current_uses || 0} / {promo.max_uses || '∞'}
              </span>
            </div>
            {promo.valid_until && (
              <div className="flex justify-between">
                <span className="text-gray-400">Expires</span>
                <span className={`font-medium ${isExpired ? 'text-red-500' : 'text-gray-700'}`}>
                  {new Date(promo.valid_until).toLocaleDateString('en-IN', {
                    day: '2-digit', month: 'short', year: 'numeric',
                  })}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
          <Button
            onClick={onEdit}
            className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold py-2 rounded-xl transition-colors text-sm"
            title="Edit"
          >
            Edit
          </Button>
          <Button
            onClick={onClone}
            className="flex-1 bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold py-2 rounded-xl transition-colors text-sm"
            title="Clone"
          >
            Clone
          </Button>
          <Button
            onClick={onDelete}
            className="flex-shrink-0 bg-red-50 hover:bg-red-100 text-red-500 px-3 py-2 rounded-xl transition-colors"
            title="Delete"
          >
            <Icon name="Delete" className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
