import React from 'react';
import CoffeeIcon from '@deotech-solutions/icon-library/src/icons/Coffee.js';
import Access247Icon from '@deotech-solutions/icon-library/src/icons/247Access.js';
import LiveMusicIcon from '@deotech-solutions/icon-library/src/icons/LiveMusic.js';
import MeetingRoomIcon from '@deotech-solutions/icon-library/src/icons/MeetingRoom.js';
import { Link } from 'react-router-dom';
import { IoArrowForwardSharp } from 'react-icons/io5';

const S3_BASE = import.meta.env.VITE_S3_ASSETS_URL || '';

const BENTO_CARDS = [
  {
    span: 'md:col-span-2',
    imageKey: 'CafeWorkspace.webp',
    imageAlt: 'Work Anywhere',
    icon: CoffeeIcon,
    iconBg: 'bg-teal-500/10',
    iconBorder: 'border-teal-500/20',
    iconColor: 'text-teal-700',
    hoverBorder: 'hover:border-teal-500/40',
    hoverGlow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.12)]',
    hoverGradient: 'from-teal-500/8',
    ctaColor: 'text-teal-700 hover:text-teal-600',
    title: 'Work Anywhere',
    desc: 'Book premium cafes, lounges, and hotels tailored for deep work. Say goodbye to noisy, crowded spaces and hello to elite productivity.',
    stat: '200+ venues listed',
    ctaText: 'Find Workspaces',
    ctaLink: '/workspace',
    imageDirection: 'md:bg-gradient-to-l',
    row: 'flex-row',
  },
  {
    span: '',
    imageKey: null,
    icon: Access247Icon,
    iconBg: 'bg-teal-600/10',
    iconBorder: 'border-teal-600/20',
    iconColor: 'text-teal-700',
    hoverBorder: 'hover:border-teal-600/35',
    hoverGlow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.10)]',
    hoverGradient: 'from-teal-600/8',
    ctaColor: 'text-teal-700 hover:text-teal-600',
    title: 'Ultimate Flexibility',
    desc: 'Day passes and rolling subscriptions designed specifically for remote workers. Pay only for what you actually use.',
    stat: 'From ₹150/hr',
    ctaText: 'View Memberships',
    ctaLink: '/working-professional/subscription-plans',
  },
  {
    span: '',
    imageKey: null,
    icon: LiveMusicIcon,
    iconBg: 'bg-teal-500/12',
    iconBorder: 'border-teal-500/20',
    iconColor: 'text-teal-600',
    hoverBorder: 'hover:border-teal-500/35',
    hoverGlow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.10)]',
    hoverGradient: 'from-teal-500/8',
    ctaColor: 'text-teal-600 hover:text-teal-500',
    title: 'Host & Join Events',
    desc: 'Discover local professional gatherings or host your own workshops. Our venues are fully equipped for modern meetups.',
    stat: '30+ events monthly',
    ctaText: 'Explore Events',
    ctaLink: '/events',
  },
  {
    span: 'md:col-span-2',
    imageKey: 'MeetingRoom.webp',
    imageAlt: 'Network and Connect',
    icon: MeetingRoomIcon,
    iconBg: 'bg-teal-600/12',
    iconBorder: 'border-teal-600/20',
    iconColor: 'text-teal-700',
    hoverBorder: 'hover:border-teal-600/35',
    hoverGlow: 'hover:shadow-[0_20px_60px_rgba(13,148,136,0.10)]',
    hoverGradient: 'from-teal-600/8',
    ctaColor: 'text-teal-700 hover:text-teal-600',
    title: 'Network & Connect',
    desc: 'Build your professional circle within the WorkLeisure community. Connect with freelancers, founders, and creators directly in your city.',
    stat: '3 cities & growing',
    ctaText: 'Join the Community',
    ctaLink: '/events',
    imageDirection: 'md:bg-gradient-to-r',
    row: 'flex-row-reverse',
  },
];

export default function ProfessionalToolkit() {
  return (
    <section className="py-32 px-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-50/80 via-white to-slate-50 overflow-hidden relative">
      {/* Background glow effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-[600px] h-[600px] bg-teal-400/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-1/4 w-[600px] h-[600px] bg-emerald-400/15 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto max-w-6xl relative z-10">
        {/* Section Header */}
        <div className="text-center mb-24" data-aos="fade-up">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-teal-600 mb-4">
            The Professional Toolkit
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight max-w-3xl mx-auto mb-5">
            Everything you need to{' '}
            <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#20b08e,#0d9488)]">
              work, connect, and thrive.
            </span>
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
            From finding your perfect workspace to building your professional network — we’ve got every angle covered.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">

          {/* Card 1: Work Anywhere — Large with Image */}
          <div
            className={`md:col-span-2 group relative overflow-hidden bg-white/60 backdrop-blur-2xl rounded-3xl border border-white/40 shadow-2xl shadow-slate-200/50 ${BENTO_CARDS[0].hoverBorder} ${BENTO_CARDS[0].hoverGlow} hover:-translate-y-1.5 transition-all duration-500`}
            data-aos="fade-up"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${BENTO_CARDS[0].hoverGradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            <div className="flex flex-col md:flex-row h-full">
              <div className="p-12 lg:p-14 flex-1 flex flex-col justify-center relative z-10">
                <div className={`w-16 h-16 md:w-20 md:h-20 ${BENTO_CARDS[0].iconBg} rounded-2xl flex items-center justify-center mb-8 border ${BENTO_CARDS[0].iconBorder} shadow-sm`}>
                  <img src={BENTO_CARDS[0].icon} alt="" className={`w-8 h-8 md:w-10 md:h-10 object-contain filter-teal ${BENTO_CARDS[0].iconColor}`} />
                </div>
                <h3 className="text-3xl font-extrabold text-slate-900 mb-4">{BENTO_CARDS[0].title}</h3>
                <p className="text-slate-500 text-lg mb-3 leading-relaxed">{BENTO_CARDS[0].desc}</p>
                <p className="text-teal-600 text-sm font-semibold mb-8">{BENTO_CARDS[0].stat}</p>
                <Link
                  to={BENTO_CARDS[0].ctaLink}
                  className={`inline-flex items-center gap-2 ${BENTO_CARDS[0].ctaColor} font-semibold transition-colors mt-auto group/link`}
                >
                  {BENTO_CARDS[0].ctaText}
                  <IoArrowForwardSharp className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
              <div className="flex-1 relative min-h-[280px] md:min-h-full">
                <img
                  src={`${S3_BASE}/CafeWorkspace.webp`}
                  alt="Work Anywhere"
                  className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-85"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/15 to-transparent md:bg-gradient-to-l" />
              </div>
            </div>
          </div>

          {/* Card 2: Ultimate Flexibility */}
          <div
            className={`group relative bg-white/60 backdrop-blur-2xl rounded-3xl p-12 lg:p-14 border border-white/40 shadow-2xl shadow-slate-200/50 ${BENTO_CARDS[1].hoverBorder} ${BENTO_CARDS[1].hoverGlow} hover:-translate-y-1.5 transition-all duration-500 flex flex-col`}
            data-aos="fade-up"
            data-aos-delay="100"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${BENTO_CARDS[1].hoverGradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl`} />
            <div className={`w-16 h-16 md:w-20 md:h-20 ${BENTO_CARDS[1].iconBg} rounded-2xl flex items-center justify-center mb-8 border ${BENTO_CARDS[1].iconBorder} shadow-sm relative z-10`}>
              <img src={BENTO_CARDS[1].icon} alt="" className={`w-8 h-8 md:w-10 md:h-10 object-contain filter-teal ${BENTO_CARDS[1].iconColor}`} />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 mb-4 relative z-10">{BENTO_CARDS[1].title}</h3>
            <p className="text-slate-500 mb-3 flex-grow leading-relaxed relative z-10">{BENTO_CARDS[1].desc}</p>
            <p className="text-teal-600 text-sm font-semibold mb-8 relative z-10">{BENTO_CARDS[1].stat}</p>
            <Link
              to={BENTO_CARDS[1].ctaLink}
              className={`inline-flex items-center gap-2 ${BENTO_CARDS[1].ctaColor} font-semibold transition-colors relative z-10 group/link`}
            >
              {BENTO_CARDS[1].ctaText}
              <IoArrowForwardSharp className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Card 3: Host & Join Events */}
          <div
            className={`group relative bg-white/60 backdrop-blur-2xl rounded-3xl p-12 lg:p-14 border border-white/40 shadow-2xl shadow-slate-200/50 ${BENTO_CARDS[2].hoverBorder} ${BENTO_CARDS[2].hoverGlow} hover:-translate-y-1.5 transition-all duration-500 flex flex-col`}
            data-aos="fade-up"
            data-aos-delay="50"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${BENTO_CARDS[2].hoverGradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl`} />
            <div className={`w-16 h-16 md:w-20 md:h-20 ${BENTO_CARDS[2].iconBg} rounded-2xl flex items-center justify-center mb-8 border ${BENTO_CARDS[2].iconBorder} shadow-sm relative z-10`}>
              <img src={BENTO_CARDS[2].icon} alt="" className={`w-8 h-8 md:w-10 md:h-10 object-contain filter-teal ${BENTO_CARDS[2].iconColor}`} />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 mb-4 relative z-10">{BENTO_CARDS[2].title}</h3>
            <p className="text-slate-500 mb-3 flex-grow leading-relaxed relative z-10">{BENTO_CARDS[2].desc}</p>
            <p className="text-teal-600 text-sm font-semibold mb-8 relative z-10">{BENTO_CARDS[2].stat}</p>
            <Link
              to={BENTO_CARDS[2].ctaLink}
              className={`inline-flex items-center gap-2 ${BENTO_CARDS[2].ctaColor} font-semibold transition-colors relative z-10 group/link`}
            >
              {BENTO_CARDS[2].ctaText}
              <IoArrowForwardSharp className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Card 4: Network & Connect — Large with Image */}
          <div
            className={`md:col-span-2 group relative overflow-hidden bg-white/60 backdrop-blur-2xl rounded-3xl border border-white/40 shadow-2xl shadow-slate-200/50 ${BENTO_CARDS[3].hoverBorder} ${BENTO_CARDS[3].hoverGlow} hover:-translate-y-1.5 transition-all duration-500`}
            data-aos="fade-up"
            data-aos-delay="100"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${BENTO_CARDS[3].hoverGradient} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            <div className="flex flex-col md:flex-row-reverse h-full">
              <div className="p-12 lg:p-14 flex-1 flex flex-col justify-center relative z-10">
                <div className={`w-16 h-16 md:w-20 md:h-20 ${BENTO_CARDS[3].iconBg} rounded-2xl flex items-center justify-center mb-8 border ${BENTO_CARDS[3].iconBorder} shadow-sm`}>
                  <img src={BENTO_CARDS[3].icon} alt="" className={`w-8 h-8 md:w-10 md:h-10 object-contain filter-teal ${BENTO_CARDS[3].iconColor}`} />
                </div>
                <h3 className="text-3xl font-extrabold text-slate-900 mb-4">{BENTO_CARDS[3].title}</h3>
                <p className="text-slate-500 text-lg mb-3 leading-relaxed">{BENTO_CARDS[3].desc}</p>
                <p className="text-teal-600 text-sm font-semibold mb-8">{BENTO_CARDS[3].stat}</p>
                <Link
                  to={BENTO_CARDS[3].ctaLink}
                  className={`inline-flex items-center gap-2 ${BENTO_CARDS[3].ctaColor} font-semibold transition-colors mt-auto group/link`}
                >
                  {BENTO_CARDS[3].ctaText}
                  <IoArrowForwardSharp className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
              <div className="flex-1 relative min-h-[280px] md:min-h-full">
                <img
                  src={`${S3_BASE}/MeetingRoom.webp`}
                  alt="Network and Connect"
                  className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-85"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/15 to-transparent md:bg-gradient-to-r" />
              </div>
            </div>
          </div>

        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-14" data-aos="fade-up" data-aos-delay="200">
          <p className="text-slate-400 text-sm">
            Not sure where to start?{' '}
            <Link to="/workspace" className="text-teal-600 font-semibold hover:text-teal-500 transition-colors underline underline-offset-2">
              Browse all workspaces
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
