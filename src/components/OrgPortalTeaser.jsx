import React, { useState } from 'react';
import { useSendEnquiryMutation } from '../store/services/enquiryApi';
import toastService from '../utils/toastService';
import { Input } from '../features/BookingOverview/ui/input';
import Button from './common/Button';
import { LuCheck, LuBuilding2, LuGlobe, LuChartBar } from 'react-icons/lu';

const FEATURES = [
  {
    icon: LuBuilding2,
    iconBg: 'bg-teal-500/15',
    iconBorder: 'border-teal-500/25',
    iconColor: 'text-teal-600',
    title: 'Centralised Billing',
    desc: 'Manage all employee workspace usage under one unified, simple invoice.',
  },
  {
    icon: LuChartBar,
    iconBg: 'bg-teal-400/15',
    iconBorder: 'border-teal-400/25',
    iconColor: 'text-teal-500',
    title: 'Team Analytics',
    desc: 'Track where and how your team works best with comprehensive insights.',
  },
  {
    icon: LuGlobe,
    iconBg: 'bg-slate-500/15',
    iconBorder: 'border-slate-500/25',
    iconColor: 'text-slate-600',
    title: 'Multi-City Coverage',
    desc: 'Your team travels? We\'re live in 3 cities — and expanding fast.',
  },
];

export default function OrgPortalTeaser() {
  const [formData, setFormData] = useState({ firstName: '', email: '', phoneNumber: '', message: '' });
  const [sendEnquiry, { isLoading }] = useSendEnquiryMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.email || !formData.phoneNumber || !formData.message) {
      toastService.error('Please fill out all fields.');
      return;
    }

    const phoneRegex = /^[0-9+\-\s]{10,15}$/;
    if (!phoneRegex.test(formData.phoneNumber.trim())) {
      toastService.error('Please enter a valid phone number.');
      return;
    }
    try {
      await sendEnquiry({
        firstName: formData.firstName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        message: `[ORG PORTAL ENQUIRY]: ${formData.message}`,
        type: 'org_portal_interest',
      }).unwrap();
      toastService.success('Thank you! Your feedback has been received.');
      setFormData({ firstName: '', email: '', phoneNumber: '', message: '' });
    } catch (err) {
      toastService.error('Failed to send enquiry. Please try again later.');
    }
  };

  return (
    <section id="organisation-teaser" className="relative py-2 md:py-6 lg:py-12 bg-gray-50 overflow-hidden border-t border-gray-100">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 -translate-y-1/2 w-[700px] h-[700px] bg-teal-500/6 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 translate-y-1/4 w-[500px] h-[500px] bg-blue-500/6 rounded-full blur-[120px]" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative container mx-auto px-4 lg:px-8 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-stretch">

          {/* ─── Left: Content ─── */}
          <div className="flex flex-col h-full gap-10" data-aos="fade-right">
            {/* Badge */}
            <div className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-full border border-teal-500/30 bg-teal-500/8 text-teal-600 text-sm font-bold tracking-[0.1em] uppercase">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-500" />
              </span>
              Organisations &amp; Enterprises
            </div>

            {/* Headline */}
            <div className='mx-2 md:mx-2'>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.05] tracking-tight mb-5">
                Give Your Team the{' '}
                <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#20b08e,#0d9488)]">
                  Freedom to Work Anywhere.
                </span>
              </h2>
              <p className="text-slate-500 text-lg leading-relaxed max-w-xl">
                We are building a powerful B2B Organisation Portal designed to give you unprecedented control over your team's workspace needs — across all cities.
              </p>
            </div>

            {/* Feature cards */}
            <div className="space-y-5">
              {FEATURES.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-5 rounded-3xl bg-white/60 backdrop-blur-2xl border border-white/40 shadow-2xl shadow-slate-200/50 hover:-translate-y-1 hover:shadow-[0_16px_48px_rgba(13,148,136,0.10)] transition-all duration-300"
                    data-aos="fade-right"
                    data-aos-delay={80 * i}
                  >
                    <div className={`p-3 ${feat.iconBg} rounded-2xl border ${feat.iconBorder} shrink-0`}>
                      <Icon className={`w-6 h-6 ${feat.iconColor}`} />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 mb-1">{feat.title}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Coming Soon tag */}
            <div className="mt-auto self-start inline-flex items-center gap-2 text-slate-400 text-sm font-medium">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Organisation Portal — Launching Q3 2026
            </div>
          </div>

          {/* ─── Right: Enquiry Form ─── */}
          <div className="relative h-full" data-aos="fade-left">
            {/* Glow halo behind card */}
            <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/15 to-blue-500/15 rounded-[2.5rem] blur-2xl transform -rotate-2 scale-105 opacity-60" />

            <div className="relative h-full flex flex-col bg-white/60 backdrop-blur-2xl border border-white/40 rounded-3xl p-8 md:p-12 shadow-2xl shadow-slate-200/50">
              {/* Form header */}
              <div className="mb-8">
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-teal-600 mb-3">Early Access</p>
                <h3 className="text-3xl font-extrabold text-slate-900 mb-2">Shape the future</h3>
                <p className="text-slate-500 leading-relaxed">
                  Request early access and tell us what features your team needs the most.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex-grow flex flex-col gap-4">
                <div>
                  <Input
                    id="org-enquiry-firstname"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="h-14 bg-white/80 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:border-teal-500 focus-visible:ring-1 focus-visible:ring-teal-500 rounded-2xl text-base px-5"
                  />
                </div>
                <div>
                  <Input
                    id="org-enquiry-phone"
                    type="tel"
                    placeholder="Phone Number"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="h-14 bg-white/80 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:border-teal-500 focus-visible:ring-1 focus-visible:ring-teal-500 rounded-2xl text-base px-5"
                  />
                </div>
                <div>
                  <Input
                    id="org-enquiry-email"
                    type="email"
                    placeholder="Company Email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="h-14 bg-white/80 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:border-teal-500 focus-visible:ring-1 focus-visible:ring-teal-500 rounded-2xl text-base px-5"
                  />
                </div>
                <div className="flex-grow">
                  <textarea
                    id="org-enquiry-message"
                    placeholder="What specific features would make this perfect for your team?"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full h-full min-h-[120px] rounded-2xl px-5 py-4 text-base bg-white/80 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:border-teal-500 focus-visible:ring-1 focus-visible:ring-teal-500 focus-visible:outline-none resize-none transition-colors"
                  />
                </div>

                <button
                  id="org-enquiry-submit"
                  type="submit"
                  disabled={isLoading}
                  className="w-full shrink-0 bg-[linear-gradient(135deg,#20b08e,#0d9488)] hover:bg-[linear-gradient(135deg,#24c9a0,#13c2b3)] disabled:opacity-60 text-white py-4 text-sm lg:text-base font-bold rounded-2xl transition-all duration-300 shadow-[0_4px_20px_rgba(13,148,136,0.35)] hover:shadow-[0_6px_32px_rgba(13,148,136,0.55)] hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Sending...
                    </>
                  ) : (
                    'Request Early Access'
                  )}
                </button>
              </form>

              {/* Trust badges */}
              <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100 shrink-0">
                <LuCheck className="w-4 h-4 text-teal-500 shrink-0" />
                <p className="text-slate-400 text-xs">No commitment required. We'll be in touch within 24 hours.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
