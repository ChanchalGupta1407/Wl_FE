import { describe, it, expect } from 'vitest';
import {
  formatPrice,
  getCouponDiscountAmount,
  getCouponDiscountLabel,
  getCouponExpiryDateTime,
  isCouponRedeemable,
} from './eventPageUtils';

/** camelCase — how the form authors coupons and how a GET returns them */
const eventCoupon = (overrides = {}) => ({
  code: 'SAVE',
  discountType: 'Percentage',
  discountValue: 20,
  isActive: true,
  isHidden: false,
  ...overrides,
});

/** snake_case — the raw PromoCode document, e.g. `couponDetails` from calculate-price */
const promoCoupon = (overrides = {}) => ({
  code: 'SAVE',
  discount_type: 'percentage',
  discount_value: 20,
  is_active: true,
  ...overrides,
});

const isoDaysFromNow = (days) => new Date(Date.now() + days * 86400000).toISOString();

// A date-only expiry means "end of that day in IST", so the calendar date has to be resolved in IST
// too — deriving it from toISOString() makes these cases flip during the 18:30–00:00 UTC window.
const dateOnlyDaysFromNow = (days) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(Date.now() + days * 86400000));

describe('getCouponDiscountAmount', () => {
  it('applies a percentage to the order subtotal', () => {
    expect(getCouponDiscountAmount(eventCoupon({ discountValue: 20 }), 500)).toBe(100);
    expect(getCouponDiscountAmount(eventCoupon({ discountValue: 20 }), 1500)).toBe(300);
  });

  it('takes a flat discount off the order subtotal, not off each seat', () => {
    const coupon = eventCoupon({ discountType: 'Value', discountValue: 100 });
    expect(getCouponDiscountAmount(coupon, 500)).toBe(100);
    expect(getCouponDiscountAmount(coupon, 1500)).toBe(100);
  });

  it('reads the snake_case PromoCode shape too', () => {
    // Regression: the booking page stored the server promo here and used to compute Rs. 0 off.
    expect(getCouponDiscountAmount(promoCoupon({ discount_value: 20 }), 500)).toBe(100);
    expect(
      getCouponDiscountAmount(
        promoCoupon({ discount_type: 'fixed_amount', discount_value: 100 }),
        500,
      ),
    ).toBe(100);
  });

  it('treats Flat as a synonym for Value', () => {
    expect(
      getCouponDiscountAmount(eventCoupon({ discountType: 'Flat', discountValue: 100 }), 500),
    ).toBe(100);
  });

  it('never discounts more than the subtotal', () => {
    expect(
      getCouponDiscountAmount(eventCoupon({ discountType: 'Value', discountValue: 1000 }), 500),
    ).toBe(500);
    expect(getCouponDiscountAmount(eventCoupon({ discountValue: 100 }), 500)).toBe(500);
  });

  it('clamps a percentage above 100 instead of overcharging the discount', () => {
    expect(getCouponDiscountAmount(eventCoupon({ discountValue: 500 }), 500)).toBe(500);
  });

  it('returns 0 for a missing coupon, a zero value, or a zero subtotal', () => {
    expect(getCouponDiscountAmount(null, 500)).toBe(0);
    expect(getCouponDiscountAmount(undefined, 500)).toBe(0);
    expect(getCouponDiscountAmount(eventCoupon({ discountValue: 0 }), 500)).toBe(0);
    expect(getCouponDiscountAmount(eventCoupon(), 0)).toBe(0);
  });

  it('rounds a fractional percentage to whole rupees', () => {
    expect(getCouponDiscountAmount(eventCoupon({ discountValue: 15 }), 333)).toBe(50);
  });
});

describe('getCouponDiscountLabel', () => {
  it('labels both discount types and both field shapes', () => {
    expect(getCouponDiscountLabel(eventCoupon({ discountValue: 20 }))).toBe('20% OFF');
    expect(getCouponDiscountLabel(eventCoupon({ discountType: 'Value', discountValue: 100 }))).toBe(
      'Rs. 100 OFF',
    );
    expect(
      getCouponDiscountLabel(promoCoupon({ discount_type: 'fixed_amount', discount_value: 50 })),
    ).toBe('Rs. 50 OFF');
  });
});

describe('getCouponExpiryDateTime', () => {
  it('pins a date-only expiry to end of day IST', () => {
    expect(getCouponExpiryDateTime({ expiryDate: '2030-01-15' })).toBe('2030-01-15T23:59:00+05:30');
  });

  it('honours an explicit expiryTime', () => {
    expect(getCouponExpiryDateTime({ expiryDate: '2030-01-15', expiryTime: '18:00' })).toBe(
      '2030-01-15T18:00:00+05:30',
    );
  });

  it('prefers valid_until, then expiryDateTime, then a full ISO expiryDate', () => {
    expect(getCouponExpiryDateTime({ valid_until: '2030-01-15T10:00:00Z' })).toBe(
      '2030-01-15T10:00:00Z',
    );
    expect(getCouponExpiryDateTime({ expiryDateTime: '2030-01-15T10:00:00' })).toBe(
      '2030-01-15T10:00:00',
    );
    expect(getCouponExpiryDateTime({ expiryDate: '2030-01-15T10:00:00Z' })).toBe(
      '2030-01-15T10:00:00Z',
    );
  });

  it('returns null when there is no expiry', () => {
    expect(getCouponExpiryDateTime({})).toBeNull();
    expect(getCouponExpiryDateTime(null)).toBeNull();
  });
});

describe('isCouponRedeemable', () => {
  it('accepts an active, visible, unexpired coupon', () => {
    expect(isCouponRedeemable(eventCoupon())).toBe(true);
    expect(isCouponRedeemable(eventCoupon({ expiryDate: isoDaysFromNow(5) }))).toBe(true);
  });

  it('still accepts a coupon whose last day is today', () => {
    // Regression: a date-only expiry used to be read as midnight UTC, expiring it a day early.
    expect(isCouponRedeemable(eventCoupon({ expiryDate: dateOnlyDaysFromNow(0) }))).toBe(true);
  });

  it('rejects hidden, inactive and expired coupons', () => {
    expect(isCouponRedeemable(eventCoupon({ isHidden: true }))).toBe(false);
    expect(isCouponRedeemable(eventCoupon({ isActive: false }))).toBe(false);
    expect(isCouponRedeemable(eventCoupon({ expiryDate: dateOnlyDaysFromNow(-1) }))).toBe(false);
  });

  it('ignores an unparseable expiry rather than hiding the coupon', () => {
    expect(isCouponRedeemable(eventCoupon({ expiryDateTime: 'not-a-date' }))).toBe(true);
  });
});

describe('formatPrice', () => {
  const paid = (overrides = {}) => ({ pricingType: 'Paid', price: 500, ...overrides });

  it('shows Free for free events and the flat price when nothing discounts it', () => {
    expect(formatPrice({ pricingType: 'Free', price: 0 })).toBe('Free');
    expect(formatPrice(paid())).toBe('Rs. 500');
  });

  it('advertises the best coupon price', () => {
    expect(formatPrice(paid({ coupons: [eventCoupon({ discountValue: 20 })] }))).toBe(
      'Starting from Rs. 400',
    );
    expect(
      formatPrice(paid({ coupons: [eventCoupon({ discountType: 'Value', discountValue: 100 })] })),
    ).toBe('Starting from Rs. 400');
  });

  it('includes a coupon that expires later today', () => {
    expect(
      formatPrice(
        paid({ coupons: [eventCoupon({ discountValue: 30, expiryDate: dateOnlyDaysFromNow(0) })] }),
      ),
    ).toBe('Starting from Rs. 350');
  });

  it('picks the lowest across group offers and coupons', () => {
    expect(
      formatPrice(
        paid({
          groupingOffers: [{ people: 3, price: 300 }],
          coupons: [eventCoupon({ discountValue: 20 })],
        }),
      ),
    ).toBe('Starting from Rs. 300');
  });

  it('ignores hidden, inactive and expired coupons', () => {
    expect(
      formatPrice(paid({ coupons: [eventCoupon({ discountValue: 90, isHidden: true })] })),
    ).toBe('Rs. 500');
    expect(
      formatPrice(paid({ coupons: [eventCoupon({ discountValue: 90, isActive: false })] })),
    ).toBe('Rs. 500');
    expect(
      formatPrice(
        paid({
          coupons: [eventCoupon({ discountValue: 90, expiryDate: dateOnlyDaysFromNow(-1) })],
        }),
      ),
    ).toBe('Rs. 500');
  });

  it('reads a snake_case coupon rather than silently ignoring it', () => {
    expect(formatPrice(paid({ coupons: [promoCoupon({ discount_value: 50 })] }))).toBe(
      'Starting from Rs. 250',
    );
  });

  it('never advertises a negative price when a flat coupon exceeds the seat price', () => {
    expect(
      formatPrice(paid({ coupons: [eventCoupon({ discountType: 'Value', discountValue: 1000 })] })),
    ).toBe('Starting from Rs. 0');
  });

  describe('with ticket tiers', () => {
    const tiered = (overrides = {}) => ({
      pricingType: 'Paid',
      // Stale on purpose: the base-price field is hidden once tiers are enabled
      // (CreateEvent.jsx), so this must never leak into the displayed price.
      price: 1962,
      ticketTiers: [
        { categoryName: 'Supper', price: 1555, groupingOffers: [] },
        { categoryName: 'VIP', price: 5000, groupingOffers: [] },
      ],
      ...overrides,
    });

    it('advertises the cheapest tier, ignoring the stale legacy price entirely', () => {
      // Regression for the reported case: card showed Rs. 1962 (legacy `price`) while the
      // cheapest real tier (Supper) was Rs. 1555.
      expect(formatPrice(tiered())).toBe('Starting from Rs. 1555');
    });

    it('falls back to the plain price when every tier costs the same', () => {
      expect(
        formatPrice(
          tiered({
            ticketTiers: [
              { categoryName: 'General', price: 500, groupingOffers: [] },
              { categoryName: 'General Late', price: 500, groupingOffers: [] },
            ],
          }),
        ),
      ).toBe('Rs. 500');
    });

    it('a single tier priced BELOW the stale legacy price is not clamped down to it', () => {
      // getFloorSeatPrice must not take Math.min with the legacy `price` once tiers exist —
      // that would let a stale/zero legacy value masquerade as a real floor.
      expect(
        formatPrice(
          tiered({
            price: 100,
            ticketTiers: [{ categoryName: 'General', price: 800, groupingOffers: [] }],
          }),
        ),
      ).toBe('Rs. 800');
    });

    it('surfaces a tier-level group offer as the floor', () => {
      expect(
        formatPrice(
          tiered({
            ticketTiers: [
              { categoryName: 'Supper', price: 1555, groupingOffers: [{ people: 4, price: 1350 }] },
              { categoryName: 'VIP', price: 5000, groupingOffers: [] },
            ],
          }),
        ),
      ).toBe('Starting from Rs. 1350');
    });

    it('still applies a coupon on top of the default (first) tier', () => {
      expect(formatPrice(tiered({ coupons: [eventCoupon({ discountValue: 20 })] }))).toBe(
        'Starting from Rs. 1244',
      );
    });
  });
});
