import React from 'react';
import CoffeeIcon from '@deotech-solutions/icon-library/src/icons/Coffee.js';
import Access247Icon from '@deotech-solutions/icon-library/src/icons/247Access.js';
import LiveMusicIcon from '@deotech-solutions/icon-library/src/icons/LiveMusic.js';
import MeetingRoomIcon from '@deotech-solutions/icon-library/src/icons/MeetingRoom.js';
import { Link } from 'react-router-dom';
import { IoArrowForwardSharp } from 'react-icons/io5';

const SECTIONS = [
  {
    icon: CoffeeIcon,
    accent: {
      iconBg: 'bg-teal-500/10',
      iconBorder: 'border-teal-500/20',
      label: 'text-teal-600',
      bullet: 'bg-teal-50 border-teal-100',
      bulletDot: 'bg-teal-500',
      bulletText: 'text-teal-800',
      cta: 'text-teal-700 hover:text-teal-600',
      glow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.10)]',
      border: 'hover:border-teal-400/40',
      panelBg: 'bg-teal-50/60',
      panelBorder: 'border-teal-100',
    },
    label: 'For Professionals & Freelancers',
    h2: 'Never Guess Where to Work Again.',
    desc: 'Searching "cafes near me" and hoping for good WiFi, a quiet corner, and an actual free seat is a gamble — especially in a new city or before an important client meeting. Workleisure removes the guesswork. Every listed cafe, lounge, and hotel space is verified for seating, WiFi, and ambiance, so you know exactly what you\'re walking into before you leave home.',
    stat: 'Book a work-friendly space by the hour or by the day — no long-term membership, no lock-in. Just a guaranteed seat, exactly when and where you need it.',
    bullets: [
      'Verified work-friendly cafes, lounges & hotel spaces',
      'Book by the hour or day — cancel the guesswork',
      'No membership, no lock-in',
      'Ideal for freelancers, remote workers & client meetings',
    ],
    // ctaText: 'Find Workspaces',
    // ctaLink: '/workspace',
  },
  {
    icon: Access247Icon,
    accent: {
      iconBg: 'bg-teal-500/10',
      iconBorder: 'border-teal-500/20',
      label: 'text-teal-600',
      bullet: 'bg-teal-50 border-teal-100',
      bulletDot: 'bg-teal-500',
      bulletText: 'text-teal-800',
      cta: 'text-teal-700 hover:text-teal-600',
      glow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.10)]',
      border: 'hover:border-teal-400/40',
      panelBg: 'bg-teal-50/60',
      panelBorder: 'border-teal-100',
    },
    label: 'For Corporates & HR Teams',
    h2: 'A Workspace Benefit Your Employees Will Actually Use.',
    desc: 'Hybrid and remote teams need more than a one-size-fits-all office policy. Workleisure gives your employees flexible, on-demand access to verified workspaces across the city — funded through simple, trackable company credits, with zero real estate overhead and full visibility into usage.',
    stat: 'No more untracked vendor payments or guesswork on where your budget is going. Just a modern, flexible workspace benefit your team will genuinely use.',
    bullets: [
      'Role-based employee credits, redeemable at verified venues',
      'Real-time spend visibility for HR — no manual tracking',
      'Zero real estate overhead for flexible/hybrid teams',
      'A benefit employees actually use, not just a line item',
    ],
    ctaText: 'Learn About Corporate Plans',
    ctaLink: '/workspace',
  },
  {
    icon: LiveMusicIcon,
    accent: {
      iconBg: 'bg-teal-500/10',
      iconBorder: 'border-teal-500/20',
      label: 'text-teal-600',
      bullet: 'bg-teal-50 border-teal-100',
      bulletDot: 'bg-teal-500',
      bulletText: 'text-teal-800',
      cta: 'text-teal-700 hover:text-teal-600',
      glow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.10)]',
      border: 'hover:border-teal-400/40',
      panelBg: 'bg-teal-50/60',
      panelBorder: 'border-teal-100',
    },
    label: 'For Café, Hotel & Lounge Partners',
    h2: "Your Empty Hours Are a Revenue Stream. Let's Fill Them.",
    desc: 'Your café or lounge likely sits underutilized during weekday mornings and early afternoons — hours that currently generate zero revenue. Workleisure connects that idle capacity with working professionals actively searching for a place to work, without touching your peak-hour business, your pricing, or your brand experience.',
    stat: 'You decide your price. We bring you verified, pre-qualified bookings — turning dead hours into a dependable new revenue line.',
    bullets: [
      'Monetize idle daytime hours — zero disruption to peak business',
      'You set your own pricing',
      'Verified, pre-qualified professional customers — not random walk-ins',
      'We handle bookings, payments & support end-to-end',
    ],
    ctaText: 'Partner With Us',
    ctaLink: '/events',
  },
  {
    icon: MeetingRoomIcon,
    accent: {
      iconBg: 'bg-teal-500/10',
      iconBorder: 'border-teal-500/20',
      label: 'text-teal-600',
      bullet: 'bg-teal-50 border-teal-100',
      bulletDot: 'bg-teal-500',
      bulletText: 'text-teal-800',
      cta: 'text-teal-700 hover:text-teal-600',
      glow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.10)]',
      border: 'hover:border-teal-400/40',
      panelBg: 'bg-teal-50/60',
      panelBorder: 'border-teal-100',
    },
    label: 'Why Workleisure',
    h2: 'Not Just a Booking App. A Complete Work-and-Leisure Ecosystem.',
    desc: 'Unlike single-purpose coworking apps or dining-discovery platforms, Workleisure combines workspace booking, curated professional events, and networking into one platform — giving professionals a reason to come back, and venues a steady, recurring stream of engaged customers.',
    stat: null,
    bullets: [
      'Workspace booking + professional events + networking in one place',
      'Professionals keep coming back — not a one-time transaction',
      'Venues earn from a steady, recurring stream of engaged customers',
      'Built for the way modern professionals actually work',
    ],
    ctaText: 'Join the Community',
    ctaLink: '/events',
  },
];

export default function ProfessionalToolkit() {
  return (
    <section className="py-16 px-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-50/80 via-white to-slate-50 overflow-hidden relative">
      {/* Background glow blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-[600px] h-[600px] bg-teal-400/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-1/4 w-[600px] h-[600px] bg-emerald-400/12 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto max-w-6xl relative z-10">

        {/* ── Section Header ── */}
        <div className="text-center mb-20" data-aos="fade-up">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-teal-600 mb-4">
            The Professional Toolkit
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-6xl font-extrabold text-slate-900 leading-tight max-w-3xl mx-auto mb-5">
            Everything you need to{' '}
            <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#20b08e,#0d9488)]">
              work, connect, and thrive.
            </span>
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
            From finding your perfect workspace to building your professional network — we've got every angle covered.
          </p>
        </div>

        {/* ── 4 Sections ── */}
        <div className="flex flex-col gap-6 lg:gap-8">
          {SECTIONS.map((section, i) => (
            <div
              key={i}
              className={`group relative bg-white/70 backdrop-blur-2xl rounded-3xl border border-white/50 shadow-xl shadow-slate-100/60 ${section.accent.border} ${section.accent.glow} hover:-translate-y-1 transition-all duration-500 overflow-hidden`}
              data-aos="fade-up"
              data-aos-delay={i * 60}
            >
              {/* Hover gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[320px]">

                {/* ── Content panel — swaps to right on odd rows ── */}
                <div
                  className={`p-10 lg:p-14 flex flex-col justify-center relative z-10 ${i % 2 !== 0 ? 'lg:order-last' : ''}`}
                >
                  {/* Icon + label row */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className={`w-14 h-14 ${section.accent.iconBg} rounded-2xl flex items-center justify-center border ${section.accent.iconBorder} shadow-sm flex-shrink-0`}>
                      <img
                        src={section.icon}
                        alt=""
                        className="w-10 h-10 object-contain filter-teal"
                      />
                    </div>
                    <p className={`text-sm font-bold tracking-[0.2em] uppercase ${section.accent.label}`}>
                      {section.label}
                    </p>
                  </div>

                  {/* H2 */}
                  <h3 className="text-2xl lg:text-3xl font-extrabold text-slate-900 leading-tight mb-4">
                    {section.h2}
                  </h3>

                  {/* Body copy */}
                  <p className="text-slate-500 leading-relaxed text-base mb-4">
                    {section.desc}
                  </p>

                  {/* Stat / sub-line */}
                  {section.stat && (
                    <p className="text-slate-600 text-sm font-medium italic leading-relaxed mb-6 border-l-2 border-teal-400 pl-4">
                      {section.stat}
                    </p>
                  )}

                  {/* CTA */}
                  {/* <Link
                    to={section.ctaLink}
                    className={`inline-flex items-center gap-2 ${section.accent.cta} font-semibold transition-colors mt-auto group/link w-fit`}
                  >
                    {section.ctaText}
                    <IoArrowForwardSharp className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
                  </Link> */}
                </div>

                {/* ── Bullets panel — swaps to left on odd rows ── */}
                <div
                  className={`${section.accent.panelBg} border-t lg:border-t-0 p-10 lg:p-14 flex flex-col justify-center relative z-10 ${
                    i % 2 !== 0
                      ? 'lg:order-first lg:border-r lg:border-l-0'
                      : 'lg:border-l lg:border-r-0'
                  } ${section.accent.panelBorder}`}
                >
                  {section.bullets && (
                    <ul className="space-y-4">
                      {section.bullets.map((bullet, bi) => (
                        <li
                          key={bi}
                          className={`flex items-start gap-4 rounded-2xl border ${section.accent.bullet} bg-white/70 px-5 py-4 shadow-sm backdrop-blur-sm`}
                        >
                          <span className={`w-5 h-5 rounded-full ${section.accent.bulletDot} flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm`}>
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                          <span className={`text-sm font-medium leading-snug ${section.accent.bulletText}`}>
                            {bullet}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* ── Bottom CTA ── */}
        <div className="text-center mt-14" data-aos="fade-up" data-aos-delay="200">
          <p className="text-slate-400 text-sm">
            Not sure where to start?{' '}
            <Link
              to="/workspace"
              className="text-teal-600 font-semibold hover:text-teal-500 transition-colors underline underline-offset-2"
            >
              Browse all workspaces
            </Link>
          </p>
        </div>

      </div>
    </section>
  );
}
