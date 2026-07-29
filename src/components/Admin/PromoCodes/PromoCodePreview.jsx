import { useState, useCallback } from 'react';
import Icon from '../../Icon/Icon';
import { PromoCodeBadge, VoucherCard, PromoCodeInput, PromoDiscountRow } from '../../common/promo';

// ─── Preview Tab Keys ────────────────────────────────────────────────────────
const TABS = [
  { key: 'card', label: 'Workspace Card', icon: '🏢' },
  { key: 'booking', label: 'WP Booking Page', icon: '📅' },
  { key: 'voucher', label: 'Gift / Popup', icon: '🎟' },
];

/**
 * PromoCodePreview — a static multi-surface preview panel.
 * Renders the promo code as it will appear across 3 surfaces:
 *  1. Workspace Card badge
 *  2. WP Booking Modal (price breakdown)
 *  3. Gift gallery / Pre-login popup VoucherCard
 *
 * All preview data comes from the parent form state (no API calls).
 */
export default function PromoCodePreview({ formData, entityName }) {
  const [activeTab, setActiveTab] = useState('card');

  // Build a synthetic promo object from form fields for preview components
  const previewPromo = buildPreviewPromo(formData, entityName);
  const isValid = previewPromo.code.length >= 2;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="mb-4">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-500 inline-block" />
          Live Preview
        </h3>
        <p className="text-xs text-gray-400 mt-1">See how this promo looks to users</p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-4 flex-shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-semibold transition-all
              ${activeTab === tab.key
                ? 'bg-white shadow-sm text-gray-800'
                : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Preview surfaces */}
      <div className="flex-1 min-h-0">
        {!isValid ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-12">
            <span className="text-3xl mb-3">🔖</span>
            <p className="text-sm font-medium">Enter a code to preview</p>
            <p className="text-xs mt-1">The preview will update live as you fill in the form</p>
          </div>
        ) : (
          <div className="h-full overflow-y-auto">
            {activeTab === 'card' && <WorkspaceCardPreview promo={previewPromo} />}
            {activeTab === 'booking' && <BookingPagePreview promo={previewPromo} />}
            {activeTab === 'voucher' && <GiftPreview promo={previewPromo} />}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Surface 1: Workspace Card ───────────────────────────────────────────────
function WorkspaceCardPreview({ promo }) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
        On the workspace listing page
      </p>

      {/* Mocked workspace card */}
      <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-sm">
        {/* Card image placeholder */}
        <div className="h-28 bg-gradient-to-br from-teal-50 to-blue-50 flex items-center justify-center relative">
          <span className="text-4xl opacity-20">🏢</span>
          <div className="absolute bottom-0 left-0 right-0 p-2 flex flex-wrap gap-1">
            {(promo.apply_to_bookings || promo.apply_to_fnb_orders) && (
              <PromoCodeBadge
                code={promo.code}
                discountType={promo.discount_type}
                discountValue={promo.discount_value}
                freeHoursValue={promo.free_hours_value}
                applyTo={{
                  bookings: promo.apply_to_bookings,
                  fnb: promo.apply_to_fnb_orders,
                }}
                isHidden={promo.is_hidden}
                size="sm"
              />
            )}
          </div>
        </div>

        <div className="p-3">
          <div className="h-3 w-32 bg-gray-200 rounded-full mb-1.5" />
          <div className="h-2.5 w-20 bg-gray-100 rounded-full mb-3" />
          <div className="flex justify-between items-center">
            <div className="h-2.5 w-16 bg-gray-100 rounded-full" />
            <div className="h-7 w-20 bg-teal-100 rounded-xl" />
          </div>
        </div>
      </div>

      <PreviewNote>
        Badges appear at the bottom of the card image. Up to 2 badges are shown when the code is
        active and not hidden.
      </PreviewNote>
    </div>
  );
}

// ─── Surface 2: WP Booking Page ──────────────────────────────────────────────
function BookingPagePreview({ promo }) {
  // Calculate a demo discount against a ₹500 dummy booking
  const dummyBasePrice = 500;
  const discountAmount = calcDemoDiscount(promo, dummyBasePrice);
  const finalAmount = Math.max(0, dummyBasePrice - discountAmount);

  return (
    <div className="space-y-3">
      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
        In the workspace booking modal
      </p>

      {/* Mocked booking panel */}
      <div className="border border-gray-200 rounded-2xl bg-white shadow-sm overflow-hidden">
        <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-100">
          <p className="text-xs font-bold text-gray-600">Have a promo code?</p>
        </div>
        <div className="p-4 space-y-3">
          {/* The shared input in applied state */}
          <PromoCodeInput
            value={promo.code}
            appliedPromo={{ promo_code: promo.code }}
            onRemove={() => {}}
          />

          {/* Mocked price breakdown */}
          <div className="border border-gray-100 rounded-xl p-3 space-y-2 mt-3">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
              Price Breakdown
            </p>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Booking amount</span>
              <span className="font-medium">₹{dummyBasePrice}</span>
            </div>
            <PromoDiscountRow
              code={promo.code}
              discountAmount={discountAmount}
            />
            <div className="flex justify-between text-sm font-bold text-gray-800 border-t border-gray-100 pt-2">
              <span>You pay</span>
              <span>₹{finalAmount}</span>
            </div>
          </div>

          {/* Savings banner */}
          {discountAmount > 0 && (
            <div className="bg-teal-50 border border-teal-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-teal-700 flex items-center gap-2 animate-in fade-in duration-200">
              🎉 You save ₹{discountAmount} on this booking!
            </div>
          )}
          {promo.discount_type === 'free_hours' && (
            <div className="bg-teal-50 border border-teal-100 rounded-xl px-4 py-2.5 text-xs font-semibold text-teal-700 flex items-center gap-2">
              🎉 Booking waived via promo!
            </div>
          )}
        </div>
      </div>

      <PreviewNote>
        The discount is calculated against a sample ₹500 booking. Actual discounts depend on the
        final booking amount.
      </PreviewNote>
    </div>
  );
}

// ─── Surface 3: Gift / Pre-login Popup ──────────────────────────────────────
function GiftPreview({ promo }) {
  return (
    <div className="space-y-3">
      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
        In the Gift Vouchers page & Pre-login popup
      </p>

      <div className="max-w-xs">
        <VoucherCard
          promo={promo}
          showActions={true}
          onCopy={() => {}}
        />
      </div>

      <PreviewNote>
        This is how the voucher appears in the dashboard Gift Vouchers gallery and in the
        pre-login offers carousel shown to new visitors.
      </PreviewNote>
    </div>
  );
}

// ─── Helper components ───────────────────────────────────────────────────────
function PreviewNote({ children }) {
  return (
    <p className="text-[10px] text-gray-400 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 leading-relaxed">
      ℹ {children}
    </p>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildPreviewPromo(formData, entityName) {
  return {
    code: (formData.code || '').toUpperCase(),
    discount_type: formData.discount_type || 'percentage',
    discount_value: Number(formData.discount_value) || 0,
    free_hours_value: Number(formData.free_hours_value || formData.maxBookingHours) || 0,
    apply_to_bookings: !!formData.applyToBookings,
    apply_to_fnb_orders: !!formData.applyToFBOrders,
    apply_to_events: false,
    is_active: true,
    is_hidden: !!formData.isHidden,
    is_global: !!formData.isGlobal,
    valid_until: formData.valid_until || null,
    max_uses: formData.max_uses ? Number(formData.max_uses) : 0,
    current_uses: 0,
    voucher_image: null,
    voucher_image_url: null,
    entity_name: formData.isGlobal ? 'All Entities (Global)' : entityName || '',
  };
}

function calcDemoDiscount(promo, baseAmount) {
  if (promo.discount_type === 'free_hours') return baseAmount; // full waiver
  if (promo.discount_type === 'percentage') {
    return Math.min(baseAmount, Math.round((baseAmount * promo.discount_value) / 100));
  }
  if (promo.discount_type === 'fixed_amount') {
    return Math.min(baseAmount, promo.discount_value);
  }
  return 0;
}
