import React, { useEffect, useRef } from 'react';
import { LuArrowRight, LuCheck } from 'react-icons/lu';
import { Link } from 'react-router-dom';

const STATS = [
  { value: '500+', label: 'Partner Venues' },
  { value: '3', label: 'Cities Live' },
  { value: '10K+', label: 'Total Bookings' },
  { value: '4.8★', label: 'Avg Rating' },
];

const EM_BENEFITS = [
  'Monetise off-peak hours effortlessly',
  'Attract a steady stream of paying professionals',
  'Zero platform commissions for early partners',
  'Enhance your brand with premium positioning',
  'Access real-time booking analytics',
];

const WP_BENEFITS = [
  'Comfortable, ergonomic spaces from ₹150/hr',
  'High-speed Wi-Fi & charging at every venue',
  'Flexible hourly, daily, weekly & monthly plans',
  'Discover new spaces across 3+ cities',
  'Complimentary refreshments at select venues',
];

function StatCounter({ value, label }) {
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && ref.current) {
          ref.current.classList.add('animate-in', 'fade-in', 'slide-in-from-bottom-4');
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="text-center duration-500">
      <div className="text-3xl md:text-4xl font-extrabold text-white mb-1">{value}</div>
      <div className="text-teal-200/70 text-sm font-medium uppercase tracking-[0.1em]">{label}</div>
    </div>
  );
}

const CTA = () => {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(135deg,#0f2a24_0%,#134e4a_50%,#1f3f2d_100%)]">
      {/* Mesh grid */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: '40px 40px',
        }}
      />
      {/* Glow orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-teal-400/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* ─── Stats Bar ─── */}
      {/* <div className="relative z-10 border-b border-white/10">
        <div className="container mx-auto px-4 py-10 max-w-5xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat) => (
              <StatCounter key={stat.label} value={stat.value} label={stat.label} />
            ))}
          </div>
        </div>
      </div> */}

      {/* ─── Main Content ─── */}
      <div className="relative z-10 container mx-auto px-4 py-10 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-16" data-aos="fade-up">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-teal-300/80 mb-4">
            Join the WorkLeisure Ecosystem
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-5">
            Ready to Work,{' '}
            <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#4ade80,#2dd4bf)]">
              Your Way?
            </span>
          </h2>
          <p className="text-teal-100/70 text-lg max-w-2xl mx-auto">
            Whether you're looking for your next workspace, exploring flexible benefits for your team, or want to list your venue — Workleisure connects you to the right opportunity..
          </p>
        </div>

        {/* Split Panel */}
        <div className="grid md:grid-cols-2 gap-5 lg:gap-6" data-aos="fade-up" data-aos-delay="100">

          {/* Entity Manager Panel */}
          <div className="relative overflow-hidden rounded-3xl bg-white/8 backdrop-blur-2xl border border-white/15 p-8 md:p-10 shadow-2xl hover:-translate-y-1.5 hover:border-teal-400/40 hover:shadow-[0_20px_60px_rgba(13,148,136,0.2)] transition-all duration-500 group">
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold tracking-[0.15em] uppercase mb-6">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                For Venue Owners
              </div>

              <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-3 leading-tight">
                List Your Space.
                <br />
                <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#4ade80,#2dd4bf)]">
                  Earn More.
                </span>
              </h3>
              <p className="text-teal-100/60 mb-8 leading-relaxed">
                Turn empty tables into a revenue stream. Join 500+ partner venues already growing with WorkLeisure.
              </p>

              <ul className="space-y-3 mb-10">
                {EM_BENEFITS.map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shrink-0 mt-0.5">
                      <LuCheck className="w-3 h-3 text-teal-300" />
                    </span>
                    <span className="text-teal-100/80 text-sm leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/contact-us"
                id="cta-partner-with-us"
                className="inline-flex items-center gap-2 bg-[linear-gradient(135deg,#20b08e,#0d9488)] hover:bg-[linear-gradient(135deg,#24c9a0,#13c2b3)] text-white font-bold px-6 py-3.5 rounded-2xl shadow-[0_4px_20px_rgba(13,148,136,0.4)] hover:shadow-[0_6px_30px_rgba(13,148,136,0.6)] transition-all duration-300 hover:-translate-y-0.5"
              >
                Partner With Us <LuArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Working Professional Panel */}
          <div className="relative overflow-hidden rounded-3xl bg-white/8 backdrop-blur-2xl border border-white/15 p-8 md:p-10 shadow-2xl hover:-translate-y-1.5 hover:border-white/30 hover:shadow-[0_20px_60px_rgba(255,255,255,0.05)] transition-all duration-500 group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-bold tracking-[0.15em] uppercase mb-6">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                For Professionals
              </div>

              <h3 className="text-2xl md:text-3xl font-extrabold text-white mb-3 leading-tight">
                Find Your Perfect
                <br />
                <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#38bdf8,#818cf8)]">
                  Workspace.
                </span>
              </h3>
              <p className="text-teal-100/60 mb-8 leading-relaxed">
                Premium spaces from ₹150/hr. No memberships required — just book and work.
              </p>

              <ul className="space-y-3 mb-10">
                {WP_BENEFITS.map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0 mt-0.5">
                      <LuCheck className="w-3 h-3 text-blue-300" />
                    </span>
                    <span className="text-teal-100/80 text-sm leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/workspace"
                id="cta-find-workspaces"
                className="inline-flex items-center gap-2 bg-[linear-gradient(135deg,#20b08e,#0d9488)] hover:bg-[linear-gradient(135deg,#24c9a0,#13c2b3)] text-white font-bold px-6 py-3.5 rounded-2xl shadow-[0_4px_20px_rgba(13,148,136,0.4)] hover:shadow-[0_6px_30px_rgba(13,148,136,0.6)] transition-all duration-300 hover:-translate-y-0.5"
              >
                Find Workspaces <LuArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
