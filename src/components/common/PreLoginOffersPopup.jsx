import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Slider from 'react-slick';
import { FiArrowRight, FiCalendar, FiCheck, FiCopy, FiGift, FiTag } from 'react-icons/fi';
import { useGetPublicPromoCodesQuery } from '../../store/services/promoCodeApi';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { Button } from '../../features/BookingOverview/ui/button';
import toastService from '../../utils/toastService';

const POPUP_DELAY_MS = 5000;
const POPUP_SESSION_KEY = 'prelogin-offers-popup-dismissed';
const AUTH_EXCLUDED_PATHS = [
  '/signin',
  '/register',
  '/otp-login',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/invitations',
  '/change-profile-password',
  '/unauthorized',
];

function formatDiscount(voucher) {
  if (voucher?.discount) return voucher.discount;
  if (voucher?.discount_type === 'percentage' && voucher?.discount_value) {
    return `${voucher.discount_value}% OFF`;
  }
  if (voucher?.discount_value) {
    return `Flat ${voucher.discount_value} OFF`;
  }
  return 'Special Offer';
}

function formatExpiry(voucher) {
  if (!voucher?.valid_until && !voucher?.validUntil) return 'No expiry';
  const date = new Date(voucher.valid_until || voucher.validUntil);
  return Number.isNaN(date.getTime())
    ? 'Limited period'
    : new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(date);
}

function isVoucherVisible(voucher) {
  if (!voucher?.is_active) return false;
  if (voucher?.apply_to_events || voucher?.event_id) return false;
  if (!voucher?.valid_until && !voucher?.validUntil) return true;

  const expiryDate = new Date(voucher.valid_until || voucher.validUntil);
  if (Number.isNaN(expiryDate.getTime())) return true;
  return expiryDate >= new Date();
}

function dedupeOffers(list) {
  const seen = new Set();

  return list.filter((voucher) => {
    const uniqueKey =
      voucher?._id ||
      voucher?.id ||
      `${voucher?.code || 'offer'}-${voucher?.entity_id?._id || voucher?.entity_id || 'global'}`;

    if (seen.has(uniqueKey)) return false;
    seen.add(uniqueKey);
    return true;
  });
}

function getOfferSubtitle(voucher) {
  if (voucher?.apply_to_bookings && voucher?.apply_to_fnb_orders) {
    return 'on bookings and F&B orders';
  }
  if (voucher?.apply_to_bookings) return 'on your next booking';
  if (voucher?.apply_to_fnb_orders) return 'on your food and beverage order';
  return 'for a limited time';
}

export default function PreLoginOffersPopup() {
  const location = useLocation();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const [isOpen, setIsOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  const isExcludedRoute = useMemo(
    () =>
      AUTH_EXCLUDED_PATHS.some(
        (path) => location.pathname === path || location.pathname.startsWith(`${path}/`),
      ),
    [location.pathname],
  );

  const shouldFetchOffers = !isAuthenticated && !isExcludedRoute;

  const { data: promoData } = useGetPublicPromoCodesQuery(undefined, {
    skip: !shouldFetchOffers,
  });

  const offers = useMemo(() => {
    const promoList = Array.isArray(promoData?.data) ? promoData.data : [];
    return dedupeOffers(promoList.filter(isVoucherVisible));
  }, [promoData]);

  const sliderSettings = useMemo(
    () => ({
      dots: offers.length > 1,
      infinite: offers.length > 2,
      speed: 450,
      slidesToShow: Math.min(offers.length, 2),
      slidesToScroll: 1,
      arrows: offers.length > 1,
      autoplay: offers.length > 2,
      autoplaySpeed: 3200,
      adaptiveHeight: false,
      responsive: [
        {
          breakpoint: 1024,
          settings: {
            slidesToShow: 1,
            arrows: false,
          },
        },
      ],
    }),
    [offers.length],
  );

  useEffect(() => {
    if (!shouldFetchOffers || !offers.length) {
      setIsOpen(false);
      return undefined;
    }

    if (sessionStorage.getItem(POPUP_SESSION_KEY) === 'true') {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [offers.length, shouldFetchOffers, location.pathname]);

  const handleClose = () => {
    sessionStorage.setItem(POPUP_SESSION_KEY, 'true');
    setIsOpen(false);
  };

  const handleCopyCode = async (code) => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toastService.success(`Code "${code}" copied to clipboard!`);
      window.setTimeout(() => {
        setCopiedCode((currentCode) => (currentCode === code ? '' : currentCode));
      }, 1800);
    } catch (error) {
      setCopiedCode('');
    }
  };

  if (!isOpen || !offers.length) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6">
      <div  className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm cursor-pointer" onClick={handleClose} />

      <div className="relative w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="bg-[#0d9488] px-6 py-5 text-white sm:px-5">
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-3 rounded-lg  bg-white/15 px-3 py-1 text-sm font-semibold text-white transition hover:bg-white/25"
          >
            Close
          </button>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white ml-0.5">
            WorkLeisure offers
          </p>
          <h2 className="mt-1 max-w-2xl text-2xl font-bold sm:text-3xl">
            Exclusive gift vouchers & offers waiting for you
          </h2>
        </div>

        <div className="max-h-[70vh] overflow-y-auto px-4 py-5 sm:px-8 sm:py-2">
          <div className="offer-popup-slider mx-auto max-w-3xl px-2 sm:px-6">
            <Slider {...sliderSettings}>
              {offers.map((voucher) => (
                <div key={voucher._id || voucher.id || voucher.code} className="px-2 py-3 sm:px-3">
                  <article className="mx-auto flex h-full max-w-[330px] flex-col rounded-xl border border-primary bg-white px-4 py-3 ">
                    <div className="flex items-start justify-center gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-rose-500">
                        <FiGift className="text-xs" />
                        Limited Time Offer
                      </span>
                    </div>

                    <div className="mt-1 text-center">
                      <p className="inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[12px] font-semibold uppercase tracking-[0.22em] text-black">
                        {voucher.entity_name || voucher.entity_id?.name || 'WorkLeisure'}
                      </p>
                      <h3 className="mt-1 text-[24px] font-bold leading-none text-[#0d9488]">
                        {formatDiscount(voucher)}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">{getOfferSubtitle(voucher)}</p>
                    </div>

                    <div className="mt-3 rounded-xl border border-[#0d9488]/20 bg-[linear-gradient(135deg,_#eef2ff,_#f8faff)] p-4 text-center shadow-sm">
                      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-3">
                        <div className="flex flex-1 items-center justify-center gap-3 rounded-lg border border-dashed border-[#0d9488]/50 bg-[#0d9488]/10 px-4 py-2 text-left shadow-inner w-full sm:w-auto">
                          <FiTag className="text-xl text-[#0d9488]" />
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0d9488]">
                              Use Code
                            </span>
                            <span className="text-lg font-bold tracking-[0.15em] text-slate-900 leading-tight">
                              {voucher.title || voucher.code}
                            </span>
                          </div>
                        </div>
                        <Button
                          type="button"
                          onClick={() => handleCopyCode(voucher.title || voucher.code)}
                          className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#0d9488] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#0b766c]"
                        >
                          {copiedCode === (voucher.title || voucher.code) ? (
                            <>
                              <FiCheck className="text-sm" />
                              Copied
                            </>
                          ) : (
                            <>
                              <FiCopy className="text-sm" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>

                      <div className="mt-3 flex flex-col items-center gap-1.5 border-t border-[#0d9488]/10 pt-3">
                        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <FiCalendar className="text-sm text-[#0d9488]" />
                          Valid till {formatExpiry(voucher)}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-500 max-w-[90%]">
                          {voucher.message ||
                            voucher.description ||
                            'Claim this offer before it expires.'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {voucher.apply_to_bookings && (
                        <span className="rounded-lg bg-blue-50 px-3 py-2 text-[11.5px] font-semibold text-[#0d9488]">
                          Bookings
                        </span>
                      )}
                      {voucher.apply_to_fnb_orders && (
                        <span className="rounded-lg bg-amber-100 px-3 py-2 text-[11.5px] font-semibold text-amber-700">
                          F&B Orders
                        </span>
                      )}
                    </div>

                    <div className="mt-3">
                      <Link
                        to="/register"
                        onClick={handleClose}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0d9488] px-4 py-1.5 text-sm font-bold text-white transition"
                      >
                        Claim Offer
                        <FiArrowRight className="text-sm" />
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </div>
    </div>
  );
}
