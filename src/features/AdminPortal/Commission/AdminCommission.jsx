import React, { useState, useEffect } from 'react';
import {
  useGetCommissionRulesQuery,
  useCreateCommissionRuleMutation,
  useUpdateCommissionRuleMutation,
  useDeactivateCommissionRuleMutation,
  useSimulateCommissionRuleMutation,
  useGetPlatformRevenueQuery,
} from '../../../store/services/adminApi';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import toastService from '../../../utils/toastService';
import Loading from '../../../components/Loading';
import Icon from '../../../components/Icon/Icon';


// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtINR = (v) => `₹${((v || 0) / 100).toFixed(2)}`;
const fmtNum = (v) => (v != null ? v : '—');

const RULE_TYPES = ['Global', 'Tier', 'EntitySpecific'];
const SYSTEM_TYPES = ['Booking', 'FoodOrder', 'QRPayment', 'All'];
const CALC_TYPES = ['percentage', 'fixed', 'mixed'];
const BASE_VARS = ['gross_total', 'net_paid', 'post_gateway'];
const VENUE_TIERS = [
  { value: 'standard', label: 'Standard' },
  { value: 'premium', label: 'Premium' },
  { value: 'vip', label: 'VIP' },
];

const formatVenueTier = (tier) => {
  if (!tier) return '';
  if (tier === 'vip') return 'VIP';
  return tier.charAt(0).toUpperCase() + tier.slice(1);
};

const statusPill = (active) =>
  active ? (
    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">Active</span>
  ) : (
    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">Inactive</span>
  );

const typePill = (t) => {
  const cfg = {
    Global: 'bg-blue-50 text-blue-700',
    Tier: 'bg-purple-50 text-purple-700',
    EntitySpecific: 'bg-orange-50 text-orange-700',
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg[t] || 'bg-gray-100 text-gray-600'}`}>{t}</span>;
};

// ─── Empty form ───────────────────────────────────────────────────────────────
const emptyForm = {
  name: '',
  ruleType: 'Tier',
  systemType: 'Booking',
  venueTier: 'standard',
  entityId: '',
  calculationType: 'percentage',
  baseVariable: 'gross_total',
  percentageValue: '',
  fixedFee: '',
  subscriptionSubsidyRate: '',
  notes: '',
  isActive: true,
};

// ─── Simulate Panel ───────────────────────────────────────────────────────────
const SimulatePanel = () => {
  const [simulate] = useSimulateCommissionRuleMutation();
  const [form, setForm] = useState({ entityId: '', systemType: 'Booking', grossAmount: '', discountAmount: '', pgFee: '', subscriptionHours: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    if (!form.entityId || !form.grossAmount) {
      toastService.error('Entity ID and Gross Amount are required');
      return;
    }
    setLoading(true);
    try {
      const res = await simulate({
        entityId: form.entityId,
        systemType: form.systemType,
        grossAmount: parseFloat(form.grossAmount),
        discountAmount: parseFloat(form.discountAmount || 0),
        pgFee: parseFloat(form.pgFee || 0),
        subscriptionHours: parseFloat(form.subscriptionHours || 0),
      }).unwrap();
      setResult(res.data);
    } catch (err) {
      toastService.error(err?.data?.message || 'Simulation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <h3 className="text-base font-semibold text-gray-800 mb-2 flex items-center gap-2">
        <Icon name="Idea" className="w-6 h-6 flex-shrink-0" /> Commission Simulator
      </h3>
      <p className="text-sm text-gray-500 mb-6 max-w-3xl">
        Use this tool to test how your active commission rules will apply to a specific venue (Entity). 
        This is a safe sandbox — <strong>no real money is moved and no data is saved.</strong>
        <br/><br/>
        <em>Tip:</em> If you enter a PG Fee or Discount, watch how it affects the calculation depending on the rule's "Base Variable" (e.g. Net Paid vs Gross Total).
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <div>
          <label className="text-xs font-bold text-gray-700 mb-1 block">Entity ID (MongoDB ObjectId) *</label>
          <input
            type="text"
            value={form.entityId}
            onChange={(e) => setForm((f) => ({ ...f, entityId: e.target.value }))}
            placeholder="e.g. 64a1b2c3d4e5f6..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          />
          <p className="text-[10px] text-gray-400 mt-1">The unique ID of the venue you want to test against.</p>
        </div>
        
        <div>
          <label className="text-xs font-bold text-gray-700 mb-1 block">System Type *</label>
          <select
            value={form.systemType}
            onChange={(e) => setForm((f) => ({ ...f, systemType: e.target.value }))}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          >
            {['Booking', 'FoodOrder'].map((t) => <option key={t}>{t}</option>)}
          </select>
          <p className="text-[10px] text-gray-400 mt-1">Which module is this transaction from?</p>
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 mb-1 block">Gross Amount (₹) *</label>
          <input
            type="number"
            value={form.grossAmount}
            onChange={(e) => setForm((f) => ({ ...f, grossAmount: e.target.value }))}
            placeholder="e.g. 500"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          />
          <p className="text-[10px] text-gray-400 mt-1">Total price paid by the user before any deductions.</p>
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 mb-1 block">Discount Amount (₹) (Optional)</label>
          <input
            type="number"
            value={form.discountAmount}
            onChange={(e) => setForm((f) => ({ ...f, discountAmount: e.target.value }))}
            placeholder="e.g. 50"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          />
          <p className="text-[10px] text-gray-400 mt-1">Promo codes or platform discounts applied.</p>
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 mb-1 block">Payment Gateway Fee (₹) (Optional)</label>
          <input
            type="number"
            value={form.pgFee}
            onChange={(e) => setForm((f) => ({ ...f, pgFee: e.target.value }))}
            placeholder="e.g. 10"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          />
          <p className="text-[10px] text-gray-400 mt-1">Razorpay/Stripe processing fee deducted.</p>
        </div>

        <div>
          <label className="text-xs font-bold text-gray-700 mb-1 block">Subscription Hours Used</label>
          <input
            type="number"
            value={form.subscriptionHours}
            onChange={(e) => setForm((f) => ({ ...f, subscriptionHours: e.target.value }))}
            placeholder="e.g. 6"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          />
          <p className="text-[10px] text-gray-400 mt-1">Simulates a booking fully or partially paid by subscription.</p>
        </div>
      </div>

      <button
        onClick={handleSimulate}
        disabled={loading}
        className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 disabled:opacity-60 transition-colors shadow-sm"
      >
        {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
        Run Simulation
      </button>

      {result && (
        <div className="mt-8 pt-6 border-t border-gray-100">
          <h4 className="text-sm font-bold text-gray-800 mb-4">Simulation Results</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Rule Applied', value: result.appliedRule?.name || 'No Rule Found', cls: 'text-gray-800' },
              { label: 'Calculation Base (Cash)', value: result.baseAmount, cls: 'text-gray-800' },
              { label: 'Platform Cut (Cash)', value: result.platformCommission, cls: 'text-orange-600 font-bold' },
              { label: 'Venue Payout (Cash)', value: result.entityPayout, cls: 'text-green-600 font-bold' },
              ...(result.subsidyPayout ? [{ label: 'Platform Subsidy (Hours)', value: result.subsidyPayout, cls: 'text-purple-600 font-bold' }] : []),
            ].map(({ label, value, cls }) => (
              <div key={label} className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm">
                <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1.5">{label}</p>
                <p className={`text-lg ${cls}`}>{value}</p>
              </div>
            ))}
          </div>
          {result.breakdown && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 text-sm text-blue-800 shadow-sm leading-relaxed">
              <strong className="block mb-1 text-blue-900">Step-by-step Breakdown:</strong>
              {result.breakdown}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Field = ({ label, children, required, helperText }) => (
  <div className="mb-4">
    <label className="text-sm font-bold text-gray-800 mb-1.5 block">
      {label}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {helperText && <p className="text-[11px] text-gray-500 mt-1.5 leading-snug">{helperText}</p>}
  </div>
);

// ─── Rule Form Modal ──────────────────────────────────────────────────────────
const RuleFormModal = ({ initial, onClose, onSaved }) => {
  const [form, setForm] = useState(initial || emptyForm);
  const [createRule, { isLoading: creating }] = useCreateCommissionRuleMutation();
  const [updateRule, { isLoading: updating }] = useUpdateCommissionRuleMutation();
  const isEdit = !!initial?._id;
  const saving = creating || updating;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      percentageValue: parseFloat(form.percentageValue) || 0,
      fixedFee: Math.round((parseFloat(form.fixedFee) || 0) * 100), // convert INR → paise
      subscriptionSubsidyRate: Math.round((parseFloat(form.subscriptionSubsidyRate) || 0) * 100),
    };
    try {
      if (isEdit) {
        await updateRule({ id: initial._id, ...payload }).unwrap();
        toastService.success('Rule updated');
      } else {
        await createRule(payload).unwrap();
        toastService.success('Rule created');
      }
      onSaved?.();
      onClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to save rule');
    }
  };

  const inp = (key, opts = {}) => (
    <input
      {...opts}
      value={form[key]}
      onChange={(e) => set(key, e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow"
    />
  );

  const sel = (key, options) => (
    <select
      value={form[key]}
      onChange={(e) => set(key, e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-shadow bg-white"
    >
      {options.map((o) => (
        <option key={typeof o === 'string' ? o : o.value} value={typeof o === 'string' ? o : o.value}>
          {typeof o === 'string' ? o : o.label}
        </option>
      ))}
    </select>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50 rounded-t-2xl flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{isEdit ? 'Edit Commission Rule' : 'Create Commission Rule'}</h2>
            <p className="text-xs text-gray-500 mt-0.5">Define how the platform takes a cut from transactions.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800 text-2xl font-bold leading-none p-2 rounded-full hover:bg-gray-200 transition-colors">×</button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 overflow-y-auto flex-1">
          
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
            <h4 className="text-sm font-bold text-blue-900 mb-1">How rules work:</h4>
            <ul className="text-xs text-blue-800 list-disc list-inside space-y-1">
              <li><strong>Global:</strong> Applies to everyone by default.</li>
              <li><strong>Tier:</strong> Applies to all venues in a specific tier (e.g., all Premium venues). Overrides Global.</li>
              <li><strong>EntitySpecific:</strong> Applies to exactly ONE venue. Overrides Tier and Global.</li>
            </ul>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
            <div className="md:col-span-2">
              <Field label="Rule Name" required helperText="A friendly, descriptive name (e.g. 'Standard 10% Booking Fee' or 'Special Deal for XYZ Cafe')">
                {inp('name', { required: true, placeholder: 'e.g. Standard Tier Booking 10%' })}
              </Field>
            </div>

            <Field label="Rule Type (Scope)" required helperText="How broadly should this apply?">
              {isEdit ? (
                <div className="px-3 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-600 font-medium">{form.ruleType} <span className="font-normal italic">(cannot be changed)</span></div>
              ) : sel('ruleType', RULE_TYPES)}
            </Field>

            <Field label="System Type" required helperText="Does this apply to Workspace Bookings or F&B Orders?">
              {sel('systemType', SYSTEM_TYPES)}
            </Field>

            {form.ruleType === 'Tier' && (
              <Field label="Venue Tier" required helperText="Select which tier this rule applies to.">
                {sel('venueTier', VENUE_TIERS)}
              </Field>
            )}
            {form.ruleType === 'EntitySpecific' && (
              <Field label="Entity ID" required helperText="The exact database ID (ObjectId) of the venue.">
                {inp('entityId', { placeholder: 'e.g. 64a1b2c3d4...' })}
              </Field>
            )}

            <div className="md:col-span-2 border-t border-gray-100 my-2 pt-4">
              <h3 className="text-sm font-bold text-gray-800 mb-4">Calculation Formula</h3>
            </div>

            <Field label="Base Variable" required helperText={
              <span className="block mt-1">
                <strong>gross_total:</strong> Calculate cut based on full price before discounts.<br/>
                <strong>net_paid:</strong> Calculate cut based on amount paid after discounts.<br/>
                <strong>post_gateway:</strong> Calculate cut based on amount left after PG fees.
              </span>
            }>
              {sel('baseVariable', BASE_VARS)}
            </Field>

            {form.baseVariable === 'gross_total' && form.systemType === 'Booking' && (
              <div className="md:col-span-2 mb-4 bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex items-start gap-4 shadow-sm">
                <span className="text-red-500 text-2xl mt-0.5">⚠️</span>
                <div>
                  <h4 className="text-sm font-bold text-red-900 mb-1">Danger: Subscription Waivers</h4>
                  <p className="text-xs text-red-800 leading-relaxed">
                    Because this rule uses <strong>gross_total</strong>, you must ensure your checkout logic separates <em>Marketing Discounts</em> from <em>Subscription Waivers</em> before calling the Commission Engine. If you send a ₹0 subscription booking to the engine as a normal "discount", the venue will be paid the full cash amount instead of the Subsidy Rate!
                  </p>
                </div>
              </div>
            )}

            {form.baseVariable === 'gross_total' && form.systemType === 'QRPayment' && (
              <div className="md:col-span-2 mb-4 bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-4 flex items-start gap-4 shadow-sm">
                <span className="text-yellow-500 text-2xl mt-0.5">⚠️</span>
                <div>
                  <h4 className="text-sm font-bold text-yellow-900 mb-1">Warning: QR Payments include Credits</h4>
                  <p className="text-xs text-yellow-800 leading-relaxed">
                    For <strong>QRPayment</strong>, the <strong>gross_total</strong> includes both the Cash amount paid via Razorpay and any Wallet Credits redeemed by the user. The commission will be calculated on this combined total amount.
                  </p>
                </div>
              </div>
            )}

            <Field label="Calculation Type" required helperText="Take a flat amount, a percentage, or both?">
              {sel('calculationType', CALC_TYPES)}
            </Field>

            {(form.calculationType === 'percentage' || form.calculationType === 'mixed') && (
              <Field label="Commission %" required helperText="e.g. enter 10 for 10%.">
                {inp('percentageValue', { type: 'number', min: 0, max: 100, step: 0.01, placeholder: 'e.g. 10' })}
              </Field>
            )}

            {(form.calculationType === 'fixed' || form.calculationType === 'mixed') && (
              <Field label="Fixed Fee (₹)" helperText="A flat amount in Rupees to take per transaction.">
                {inp('fixedFee', { type: 'number', min: 0, step: 0.01, placeholder: 'e.g. 50' })}
              </Field>
            )}

            <div className="md:col-span-2 border-t border-gray-100 my-2 pt-4">
              <h3 className="text-sm font-bold text-gray-800 mb-4">Special Rules</h3>
            </div>

            <div className="md:col-span-2">
              <Field label="Subscription Subsidy Rate (₹ / hr)" helperText="If a booking is fully paid for via a User's Subscription (₹0 cash collected), the platform pays the venue this exact amount per hour (e.g. 25 = ₹25/hr).">
                {inp('subscriptionSubsidyRate', { type: 'number', min: 0, step: 0.01, placeholder: 'e.g. 150' })}
              </Field>
            </div>

            <div className="md:col-span-2">
              <Field label="Admin Notes" helperText="Internal notes for why this rule was created.">
                {inp('notes', { placeholder: 'Internal admin notes…' })}
              </Field>
            </div>

            <div className="md:col-span-2 flex items-center gap-3 mt-2 p-4 bg-gray-50 border border-gray-200 rounded-xl">
              <input
                id="isActive"
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => set('isActive', e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <label htmlFor="isActive" className="text-sm font-semibold text-gray-800 cursor-pointer select-none">
                Rule is Active
                <span className="block text-xs font-normal text-gray-500 mt-0.5">If unchecked, this rule is paused and won't apply to any new transactions.</span>
              </label>
            </div>
          </div>
        </form>
        
        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 rounded-b-2xl flex-shrink-0">
          <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 rounded-lg transition-colors">
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm rounded-lg font-bold flex items-center gap-2 disabled:opacity-60 shadow-md transition-all"
          >
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Rule'}
          </button>
        </div>

      </div>
    </div>
  );
};

// ─── Platform Revenue Tab ─────────────────────────────────────────────────────
const PlatformRevenueTab = () => {
  const [filters, setFilters] = useState({ sourceType: '', startDate: '', endDate: '', page: 1 });
  const { data, isLoading } = useGetPlatformRevenueQuery(filters);

  const records = data?.records || [];
  const summary = data?.summary;
  const pagination = data?.pagination;
  const dailyBreakdown = data?.dailyBreakdown || [];

  const columns = [
    {
      label: 'Date',
      field: 'createdAt',
      render: (d) => <span className="text-xs text-gray-500">{new Date(d).toLocaleDateString('en-GB')}</span>,
    },
    {
      label: 'Entity',
      field: 'entityId',
      render: (e) => <div><div className="text-sm font-medium">{e?.name || 'N/A'}</div><div className="text-xs text-gray-400">{formatVenueTier(e?.venueTier)}</div></div>,
    },
    {
      label: 'Source',
      field: 'sourceType',
      render: (t) => <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t === 'Booking' ? 'bg-teal-50 text-teal-700' : 'bg-orange-50 text-orange-700'}`}>{t}</span>,
    },
    {
      label: 'Gross',
      field: 'grossAmount',
      render: (v) => <span className="text-sm">{fmtINR(v)}</span>,
    },
    {
      label: 'Commission',
      field: 'platformCommission',
      render: (v, row) =>
        row.isSubsidyPayment ? (
          <span className="text-purple-600 text-xs font-medium">No Commission (Subsidy)</span>
        ) : (
          <span className="text-orange-600 font-semibold text-sm">{fmtINR(v)}</span>
        ),
    },
    {
      label: 'Entity Payout',
      field: 'entityPayout',
      render: (v) => <span className="text-green-600 font-semibold text-sm">{fmtINR(v)}</span>,
    },
  ];

  return (
    <div>
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Gross Revenue', value: `₹${summary.totalGrossINR}`, cls: 'text-gray-800' },
            { label: 'Platform Commission', value: `₹${summary.totalCommissionINR}`, cls: 'text-orange-600 font-bold' },
            { label: 'Entity Payouts', value: `₹${summary.totalEntityPayoutsINR}`, cls: 'text-green-600 font-bold' },
            { label: 'Subsidies Paid Out', value: `₹${summary.totalSubsidiesINR}`, cls: 'text-purple-600 font-bold' },
          ].map(({ label, value, cls }) => (
            <div key={label} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{label}</p>
              <p className={`text-xl ${cls}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Commission Earned Per Day */}
      {dailyBreakdown.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="px-5 py-3 border-b border-gray-100">
            <h4 className="text-sm font-bold text-gray-700">Commission Earned Per Day</h4>
            <p className="text-xs text-gray-400">
              Last {dailyBreakdown.length} days (within current filters)
            </p>
          </div>
          <div className="max-h-72 overflow-y-auto">
            <table className="min-w-full text-sm">
              <tbody>
                {dailyBreakdown.map((d) => (
                  <tr key={d.date} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-2 text-gray-500 text-xs">
                      {new Date(d.date).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-5 py-2 text-right text-orange-600 font-semibold">
                      ₹{d.commissionINR}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <select
          value={filters.sourceType}
          onChange={(e) => setFilters((f) => ({ ...f, sourceType: e.target.value, page: 1 }))}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Sources</option>
          <option value="Booking">Bookings</option>
          <option value="FoodOrder">F&B Orders</option>
        </select>
        <input type="date" value={filters.startDate} onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value, page: 1 }))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
        <input type="date" value={filters.endDate} onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value, page: 1 }))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
        <button onClick={() => setFilters({ sourceType: '', startDate: '', endDate: '', page: 1 })} className="px-3 py-2 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
          Reset
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loading /></div>
      ) : (
        <DataTable
          columns={columns}
          data={records}
          keyField="_id"
          itemsPerPage={50}
          page={filters.page}
          totalCount={pagination?.total || 0}
          onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
          emptyMessage="No revenue records found."
        />
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminCommission = () => {
  const [activeTab, setActiveTab] = useState('rules'); // rules | revenue | simulate
  const [modal, setModal] = useState(null); // null | { mode: 'create' | 'edit', rule?: {} }
  const [ruleFilters, setRuleFilters] = useState({ isActive: 'true', ruleType: '', systemType: '' });

  const { data: rulesData, isLoading: rulesLoading } = useGetCommissionRulesQuery(ruleFilters);
  const [deactivateRule] = useDeactivateCommissionRuleMutation();

  const rules = rulesData?.rules || [];

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate rule "${name}"? It will no longer apply to new transactions.`)) return;
    try {
      await deactivateRule(id).unwrap();
      toastService.success('Rule deactivated');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to deactivate');
    }
  };

  const ruleColumns = [
    {
      label: 'Name',
      field: 'name',
      render: (name, row) => (
        <div>
          <div className="font-medium text-sm text-gray-800">{name}</div>
          {row.notes && <div className="text-xs text-gray-400 mt-0.5 truncate max-w-[200px]">{row.notes}</div>}
        </div>
      ),
    },
    { label: 'Type', field: 'ruleType', render: typePill },
    {
      label: 'Scope',
      field: 'venueTier',
      render: (tier, row) => {
        if (row.ruleType === 'Tier') return <span className="text-sm font-medium text-purple-700">{formatVenueTier(tier)}</span>;
        if (row.ruleType === 'EntitySpecific') return <span className="text-xs font-mono text-orange-600">{String(row.entityId?._id || row.entityId).slice(-8)}</span>;
        return <span className="text-xs text-gray-400">All Entities</span>;
      },
    },
    {
      label: 'System',
      field: 'systemType',
      render: (s) => <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs">{s}</span>,
    },
    {
      label: 'Formula',
      field: 'calculationType',
      render: (ct, row) => {
        const parts = [];
        if (ct === 'percentage' || ct === 'mixed') parts.push(`${row.percentageValue}%`);
        if (ct === 'fixed' || ct === 'mixed') parts.push(`₹${(row.fixedFee / 100).toFixed(0)}`);
        return (
          <div>
            <div className="text-sm font-semibold text-gray-700">{parts.join(' + ')}</div>
            <div className="text-xs text-gray-400">of {row.baseVariable?.replace('_', ' ')}</div>
          </div>
        );
      },
    },
    {
      label: 'Subsidy',
      field: 'subscriptionSubsidyRate',
      render: (v) => v > 0 ? <span className="text-purple-600 text-sm font-medium">{fmtINR(v)}</span> : <span className="text-gray-300 text-xs">—</span>,
    },
    { label: 'Status', field: 'isActive', render: statusPill },
    {
      label: '',
      field: '_id',
      render: (id, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setModal({ mode: 'edit', rule: { ...row, fixedFee: (row.fixedFee / 100).toFixed(2), subscriptionSubsidyRate: (row.subscriptionSubsidyRate / 100).toFixed(2) } })}
            className="text-xs text-teal-600 hover:text-teal-800 font-medium border border-teal-200 px-2 py-1 rounded hover:bg-teal-50 transition-colors"
          >
            Edit
          </button>
          {row.isActive && (
            <button
              onClick={() => handleDeactivate(id, row.name)}
              className="text-xs text-red-500 hover:text-red-700 font-medium border border-red-200 px-2 py-1 rounded hover:bg-red-50 transition-colors"
            >
              Deactivate
            </button>
          )}
        </div>
      ),
    },
  ];

  const tabs = [
    { id: 'rules', label: <span className="flex items-center gap-2"><Icon name="Setting" className="w-6 h-6" /> Rules</span>, desc: 'Manage commission rules' },
    { id: 'revenue', label: <span className="flex items-center gap-2"><Icon name="Wallet" className="w-6 h-6" /> Revenue Ledger</span>, desc: 'Platform earnings audit log' },
    { id: 'simulate', label: <span className="flex items-center gap-2"><Icon name="Idea" className="w-6 h-6" /> Simulator</span>, desc: 'Test rules without affecting data' },
  ];

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col">
      <AdminPortalHeader title="Commission Engine" />

      <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">

        {/* Header */}
        <div className="mb-6">
          <p className="text-sm text-gray-500">Configure how the platform takes its cut from entity bookings and F&B orders.</p>
        </div>

        {/* Tab Nav */}
        <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1.5 mb-6 shadow-sm w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === t.id ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ─── Rules Tab ─── */}
        {activeTab === 'rules' && (
          <div>
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <button
                onClick={() => setModal({ mode: 'create' })}
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm"
              >
                + New Rule
              </button>
              <select
                value={ruleFilters.isActive}
                onChange={(e) => setRuleFilters((f) => ({ ...f, isActive: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
              >
                <option value="true">Active Rules</option>
                <option value="false">Inactive Rules</option>
                <option value="">All Rules</option>
              </select>
              <select
                value={ruleFilters.ruleType}
                onChange={(e) => setRuleFilters((f) => ({ ...f, ruleType: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">All Types</option>
                {RULE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <select
                value={ruleFilters.systemType}
                onChange={(e) => setRuleFilters((f) => ({ ...f, systemType: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">All Systems</option>
                {SYSTEM_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>

            {/* Priority explanation */}
            <div className="mb-5 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex items-start gap-4 shadow-sm">
              <span className="text-amber-500 text-2xl mt-0.5">⚡</span>
              <div>
                <h4 className="text-sm font-bold text-amber-900 mb-1">How rules are applied (Priority Order)</h4>
                <p className="text-sm text-amber-800 leading-relaxed mb-2">
                  When a transaction happens, the system checks rules from top to bottom. It stops at the <strong>first matching active rule</strong> it finds:
                </p>
                <ol className="list-decimal list-inside text-xs font-semibold text-amber-900 space-y-1">
                  <li><strong>EntitySpecific:</strong> Is there a rule explicitly for this exact venue? <span className="font-normal text-amber-700">(Highest priority)</span></li>
                  <li><strong>Tier:</strong> If not, is there a rule for this venue's tier (e.g., Premium)?</li>
                  <li><strong>Global:</strong> If not, apply the universal default rule. <span className="font-normal text-amber-700">(Lowest priority)</span></li>
                </ol>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {rulesLoading ? (
                <div className="flex justify-center py-20"><Loading /></div>
              ) : (
                <DataTable
                  columns={ruleColumns}
                  data={rules}
                  keyField="_id"
                  itemsPerPage={20}
                  emptyMessage="No commission rules found. Create one to start capturing platform revenue."
                />
              )}
            </div>
          </div>
        )}

        {/* ─── Revenue Ledger Tab ─── */}
        {activeTab === 'revenue' && <PlatformRevenueTab />}

        {/* ─── Simulator Tab ─── */}
        {activeTab === 'simulate' && <SimulatePanel />}
      </div>

      {/* Modal */}
      {modal && (
        <RuleFormModal
          initial={modal.mode === 'edit' ? modal.rule : null}
          onClose={() => setModal(null)}
          onSaved={() => setModal(null)}
        />
      )}
    </div>
  );
};

export default AdminCommission;
