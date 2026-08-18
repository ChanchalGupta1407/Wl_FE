import { useState } from 'react';
import Icon from '../../Icon/Icon';
import Button from '../../common/Button';
import { RequiredLabel } from '../PromoCode';
import PromoCodePreview from './PromoCodePreview';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../features/BookingOverview/ui/select';

const DEFAULT_FORM = {
  code: '',
  discount_type: 'percentage',
  discount_value: '',
  free_hours_value: '',
  max_uses: '',
  valid_until: '',
  applyToBookings: false,
  applyToFBOrders: true,
  isGlobal: false,
  isSpecial: false,
  oneTimePerUser: false,
  firstBookingOnly: false,
  maxBookingHours: '',
  maxGuests: '',
  isHidden: false,
};

/**
 * PromoCodeBuilder — two-panel admin builder for creating or editing a promo code.
 * Left panel: form with all fields.
 * Right panel: live static preview across 3 surfaces.
 *
 * Props:
 *  - mode              'create' | 'edit'
 *  - initialData       Existing promo object (for edit mode)
 *  - approvedEntities  Array of entity objects for the entity selector
 *  - entitiesLoading   boolean
 *  - selectedEntityId  string — controlled by parent
 *  - setSelectedEntityId fn
 *  - onSubmit          fn(formPayload) — called on valid submit
 *  - onClose           fn — cancel/close
 *  - isSubmitting      boolean
 */
export default function PromoCodeBuilder({
  mode = 'create',
  initialData,
  approvedEntities = [],
  entitiesLoading = false,
  selectedEntityId,
  setSelectedEntityId,
  onSubmit,
  onClose,
  isSubmitting = false,
}) {
  const [form, setForm] = useState(() => {
    if (mode === 'edit' && initialData) {
      return {
        code: initialData.code || '',
        discount_type: initialData.discount_type || 'percentage',
        discount_value: initialData.discount_value ?? '',
        free_hours_value: initialData.free_hours_value ?? '',
        max_uses: initialData.max_uses ?? '',
        valid_until: initialData.valid_until ? initialData.valid_until.slice(0, 10) : '',
        applyToBookings: initialData.apply_to_bookings ?? false,
        applyToFBOrders: initialData.apply_to_fnb_orders ?? true,
        isGlobal: initialData.is_global ?? false,
        isSpecial: initialData.special_promo_config?.is_special ?? false,
        oneTimePerUser: initialData.special_promo_config?.one_time_per_user ?? false,
        firstBookingOnly: initialData.special_promo_config?.first_booking_only ?? false,
        maxBookingHours: initialData.special_promo_config?.max_booking_hours ?? '',
        maxGuests: initialData.special_promo_config?.max_guests ?? '',
        isHidden: initialData.is_hidden ?? false,
        is_active: initialData.is_active ?? true,
      };
    }
    return { ...DEFAULT_FORM };
  });

  const selectedEntity = approvedEntities.find((e) => e._id === selectedEntityId);
  const entityName = selectedEntity?.name || selectedEntity?.business_name || '';

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    set(name, type === 'checkbox' ? checked : value);
  };

  const handleGenerateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const random = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    set('code', random);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const freeHoursValue = form.discount_type === 'free_hours'
      ? Number(form.maxBookingHours) || 6
      : 0;

    onSubmit({
      code: form.code.toUpperCase().trim(),
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value) || 100,
      free_hours_value: freeHoursValue,
      max_uses: form.max_uses ? Number(form.max_uses) : 0,
      valid_until: form.valid_until || null,
      apply_to_bookings: !!form.applyToBookings,
      apply_to_fnb_orders: !!form.applyToFBOrders,
      is_global: !!form.isGlobal,
      is_hidden: !!form.isHidden,
      is_active: mode === 'edit' ? !!form.is_active : true,
      special_promo_config: form.isSpecial || form.firstBookingOnly
        ? {
            is_special: !!form.isSpecial,
            one_time_per_user: !!(form.oneTimePerUser || form.firstBookingOnly),
            first_booking_only: !!form.firstBookingOnly,
            max_booking_hours: form.maxBookingHours ? Number(form.maxBookingHours) : null,
            max_guests: form.maxGuests ? Number(form.maxGuests) : null,
          }
        : null,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-start sm:items-center justify-center p-0 sm:p-4 md:ml-52 lg:ml-64 sm:ml-14 ml-0">
      <div className="bg-white sm:rounded-2xl w-full h-full sm:h-auto sm:max-h-[95vh] max-w-6xl flex flex-col sm:shadow-2xl overflow-hidden">
        
        {/* ── Header ── */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex justify-between items-center flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {mode === 'edit' ? 'Edit Promo Code' : 'Create Promo Code'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Fill in the form — the preview updates live as you type
            </p>
          </div>
          <Button onClick={onClose} className="hover:bg-gray-100 rounded-full p-2 transition-colors" title="Close">
            <Icon name="Close" className="w-7 h-7" />
          </Button>
        </div>

        {/* ── Body: two panels ── */}
        <div className="flex flex-1 min-h-0 overflow-hidden">

          {/* Left: Form panel */}
          <div className="flex-1 overflow-y-auto border-r border-gray-100">
            <form id="promo-builder-form" onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6">

              {/* ── Scope section ── */}
              <section className="space-y-4">
                <SectionHeading>Scope & Entity</SectionHeading>

                {/* Global toggle */}
                <div className={`p-4 rounded-xl border transition-all ${form.isGlobal ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-100'}`}>
                  <label className="flex gap-3 items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="isGlobal"
                      checked={form.isGlobal}
                      onChange={handleChange}
                      className="w-5 h-5 accent-purple-600 rounded flex-shrink-0"
                    />
                    <div>
                      <span className="font-semibold text-purple-800 text-sm">Global Promo Code</span>
                      <p className="text-xs text-purple-600 mt-0.5">Applies across all entities automatically</p>
                    </div>
                  </label>
                </div>

                {/* Entity selector */}
                {!form.isGlobal && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                    <label className="text-sm font-semibold text-gray-700 block mb-2">
                      Target Entity <RequiredLabel />
                    </label>
                    <Select
                      variant="modern"
                      value={selectedEntityId}
                      onValueChange={setSelectedEntityId}
                    >
                      <SelectTrigger className="border p-3 rounded-xl w-full bg-white shadow-sm hover:border-teal-400 transition-colors h-[50px]">
                        <SelectValue placeholder="Select an entity..." />
                      </SelectTrigger>
                      <SelectContent>
                        {entitiesLoading ? (
                          <SelectItem value="_loading" disabled>Loading...</SelectItem>
                        ) : (
                          approvedEntities.map((en) => (
                            <SelectItem key={en._id} value={en._id}>{en.name || en.business_name}</SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Apply-to */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Applicable Areas</label>
                  <div className="flex items-center gap-4 sm:gap-6 flex-wrap p-4 bg-gray-50 rounded-xl border border-gray-100">
                    {[
                      { name: 'applyToBookings', label: 'Bookings' },
                      { name: 'applyToFBOrders', label: 'F&B Orders' },
                    ].map(({ name, label }) => (
                      <label key={name} className="flex gap-2 items-center cursor-pointer">
                        <input
                          type="checkbox"
                          name={name}
                          checked={!!form[name]}
                          onChange={handleChange}
                          className="w-5 h-5 accent-teal-600 rounded"
                        />
                        <span className="text-sm font-medium text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </section>

              {/* ── Code & Discount section ── */}
              <section className="space-y-4">
                <SectionHeading>Code & Discount</SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Code field */}
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 block mb-2">
                      Promo Code <RequiredLabel />
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        name="code"
                        value={form.code}
                        onChange={(e) => set('code', e.target.value.toUpperCase())}
                        placeholder="e.g., SUMMER25"
                        required
                        className="flex-1 min-w-0 border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-teal-300 outline-none transition-all uppercase font-mono tracking-wider text-sm"
                      />
                      <Button
                        type="button"
                        onClick={handleGenerateCode}
                        title="Generate random code"
                        className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs font-semibold transition-colors flex-shrink-0"
                      >
                        Generate
                      </Button>
                    </div>
                  </div>

                  {/* Discount type */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">
                      Discount Type <RequiredLabel />
                    </label>
                    <Select
                      variant="modern"
                      value={form.discount_type}
                      onValueChange={(val) => set('discount_type', val)}
                    >
                      <SelectTrigger className="w-full border border-gray-200 p-3 rounded-xl bg-white shadow-sm h-[50px] hover:border-teal-400 transition-colors">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage (%)</SelectItem>
                        <SelectItem value="fixed_amount">Fixed Amount (₹)</SelectItem>
                        <SelectItem value="free_hours">Free Hours (booking waiver)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Discount value (hidden for free_hours) */}
                  {form.discount_type !== 'free_hours' && (
                    <div className="animate-in fade-in duration-200">
                      <FormInput
                        label={form.discount_type === 'percentage' ? 'Discount Value (%)' : 'Discount Amount (₹)'}
                        name="discount_value"
                        type="number"
                        value={form.discount_value}
                        onChange={handleChange}
                        min={1}
                        max={form.discount_type === 'percentage' ? 100 : 99999}
                        required
                      />
                    </div>
                  )}

                  {/* Usage limit */}
                  <FormInput
                    label="Max Total Uses"
                    name="max_uses"
                    type="number"
                    value={form.max_uses}
                    onChange={handleChange}
                    placeholder="0 = unlimited"
                    min={0}
                  />

                  {/* Valid until */}
                  <FormInput
                    label="Valid Until"
                    name="valid_until"
                    type="date"
                    value={form.valid_until}
                    onChange={handleChange}
                    min={new Date().toISOString().slice(0, 10)}
                  />
                </div>
              </section>

              {/* ── Visibility ── */}
              <section className="space-y-4">
                <SectionHeading>Visibility</SectionHeading>
                <div className="flex flex-col gap-3">
                  <label className="flex gap-3 items-center cursor-pointer p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-gray-200 transition-colors">
                    <input
                      type="checkbox"
                      name="isHidden"
                      checked={!!form.isHidden}
                      onChange={handleChange}
                      className="w-5 h-5 accent-gray-600 rounded flex-shrink-0"
                    />
                    <div>
                      <span className="font-semibold text-gray-700 text-sm">🔒 Hidden / Invite-only</span>
                      <p className="text-xs text-gray-400 mt-0.5">Not shown in the public voucher listing or booking page promos list</p>
                    </div>
                  </label>

                  {mode === 'edit' && (
                    <label className="flex gap-3 items-center cursor-pointer p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-gray-200 transition-colors">
                      <input
                        type="checkbox"
                        name="is_active"
                        checked={!!form.is_active}
                        onChange={handleChange}
                        className="w-5 h-5 accent-teal-600 rounded flex-shrink-0"
                      />
                      <span className="font-semibold text-gray-700 text-sm">Active</span>
                    </label>
                  )}
                </div>
              </section>

              {/* ── Special / ISTART config ── */}
              <section>
                <div className={`p-5 rounded-xl border transition-all duration-300 ${form.isSpecial ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-100'}`}>
                  <label className="flex gap-3 items-center cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      name="isSpecial"
                      checked={!!form.isSpecial}
                      onChange={handleChange}
                      className="w-5 h-5 accent-blue-600 rounded flex-shrink-0"
                    />
                    <div>
                      <span className={`font-semibold text-sm ${form.isSpecial ? 'text-blue-800' : 'text-gray-600'}`}>
                        Special Promo Config (ISTART)
                      </span>
                      <p className={`text-xs mt-0.5 ${form.isSpecial ? 'text-blue-600' : 'text-gray-400'}`}>
                        Advanced rules: professional users only, no subscription stacking
                      </p>
                    </div>
                  </label>

                  {form.isSpecial && (
                    <div className="space-y-3 mt-4 animate-in fade-in duration-200">
                      <label className="flex gap-3 items-center cursor-pointer bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
                        <input
                          type="checkbox"
                          name="oneTimePerUser"
                          checked={!!form.oneTimePerUser}
                          onChange={handleChange}
                          className="w-4 h-4 accent-blue-600 rounded"
                        />
                        <span className="text-sm font-medium text-gray-700">One-time use per user</span>
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-gray-600 block mb-1.5">
                            {form.discount_type === 'free_hours' ? 'Free Hours / Duration' : 'Max Booking Hrs'}
                          </label>
                          <input
                            type="number"
                            name="maxBookingHours"
                            value={form.maxBookingHours}
                            onChange={handleChange}
                            min="1"
                            max="24"
                            placeholder="e.g., 6"
                            className="w-full border border-blue-100 p-2.5 rounded-xl bg-white focus:ring-2 focus:ring-blue-200 outline-none text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600 block mb-1.5">Max Guests</label>
                          <input
                            type="number"
                            name="maxGuests"
                            value={form.maxGuests}
                            onChange={handleChange}
                            min="1"
                            max="20"
                            placeholder="e.g., 2"
                            className="w-full border border-blue-100 p-2.5 rounded-xl bg-white focus:ring-2 focus:ring-blue-200 outline-none text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* ── First booking free ── */}
              <section>
                <div
                  className={`p-5 rounded-xl border transition-all duration-300 ${form.firstBookingOnly ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-100'}`}
                >
                  <label className="flex gap-3 items-center cursor-pointer mb-2">
                    <input
                      type="checkbox"
                      name="firstBookingOnly"
                      checked={!!form.firstBookingOnly}
                      onChange={handleChange}
                      className="w-5 h-5 accent-emerald-600 rounded flex-shrink-0"
                    />
                    <div>
                      <span
                        className={`font-semibold text-sm ${form.firstBookingOnly ? 'text-emerald-800' : 'text-gray-600'}`}
                      >
                        First booking free (one-time per user)
                      </span>
                      <p
                        className={`text-xs mt-0.5 ${form.firstBookingOnly ? 'text-emerald-600' : 'text-gray-400'}`}
                      >
                        Only users with no prior confirmed booking can use this promo. Eligibility is
                        validated by the backend.
                      </p>
                    </div>
                  </label>
                </div>
              </section>
            </form>
          </div>

          {/* Right: Preview panel */}
          <div className="hidden lg:flex flex-col w-96 xl:w-[420px] flex-shrink-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50/60">
              <PromoCodePreview formData={form} entityName={entityName} />
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex gap-3 justify-end px-4 sm:px-6 py-4 bg-gray-50/95 backdrop-blur-md border-t border-gray-200 flex-shrink-0">
          <Button
            type="button"
            onClick={onClose}
            className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold px-6 py-2.5 rounded-xl transition-all shadow-sm"
            title="Cancel"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="promo-builder-form"
            disabled={isSubmitting}
            className="bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold px-8 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-2"
            title={mode === 'edit' ? 'Update Promo Code' : 'Create Promo Code'}
          >
            {isSubmitting && (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            )}
            {mode === 'edit' ? 'Update' : 'Create'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Local helpers ────────────────────────────────────────────────────────────
function SectionHeading({ children }) {
  return (
    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 inline-block" />
      {children}
    </h3>
  );
}

function FormInput({ label, name, required, ...props }) {
  return (
    <div>
      <label className="text-sm font-semibold text-gray-700 block mb-2">
        {label}
        {required && <RequiredLabel />}
      </label>
      <input
        name={name}
        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-teal-300 outline-none transition-all text-sm"
        {...props}
      />
    </div>
  );
}
