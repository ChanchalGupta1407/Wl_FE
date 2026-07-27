import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Button from '../../../components/common/Button';
import Icon from '../../../components/Icon/Icon';
import toastService from '../../../utils/toastService';
import {
    useCreateAdminCampaignMutation,
    useSendAdminCampaignMutation,
    useGetCampaignAudienceEstimateMutation,
    useGetCampaignAudiencePreviewMutation,
    useGetAdminServiceLocationsQuery,
} from '@/store/services/adminApi';

// ─── Minimal Rich-Text Toolbar (no external deps) ────────────────────────────
// Uses document.execCommand for a zero-dependency bold/italic/link/etc editor.
const RichTextEditor = ({ value, onChange, placeholder }) => {
    const editorRef = useRef(null);
    const isComposing = useRef(false);

    // Sync external value only on first mount
    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || '';
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const exec = (cmd, val = null) => {
        editorRef.current?.focus();
        document.execCommand(cmd, false, val);
        onChange(editorRef.current?.innerHTML || '');
    };

    const handleInput = () => {
        if (!isComposing.current) {
            onChange(editorRef.current?.innerHTML || '');
        }
    };

    const insertLink = () => {
        const url = window.prompt('Enter URL:', 'https://');
        if (url) exec('createLink', url);
    };

    const toolbarBtn = (cmd, label, title) => (
        <button
            type="button"
            title={title || label}
            onMouseDown={(e) => { e.preventDefault(); exec(cmd); }}
            className="px-2 py-1 text-sm rounded hover:bg-gray-200 font-medium transition-colors"
        >
            {label}
        </button>
    );

    return (
        <div className="border border-gray-300 rounded overflow-hidden focus-within:ring-1 focus-within:ring-[#0d9488]">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 px-2 py-1 bg-gray-50 border-b border-gray-200">
                {toolbarBtn('bold', <strong>B</strong>, 'Bold')}
                {toolbarBtn('italic', <em>I</em>, 'Italic')}
                {toolbarBtn('underline', <u>U</u>, 'Underline')}
                <span className="w-px h-5 bg-gray-300 mx-1" />
                {toolbarBtn('insertUnorderedList', '• List', 'Bullet List')}
                {toolbarBtn('insertOrderedList', '1. List', 'Numbered List')}
                <span className="w-px h-5 bg-gray-300 mx-1" />
                <button
                    type="button"
                    title="Insert Link"
                    onMouseDown={(e) => { e.preventDefault(); insertLink(); }}
                    className="px-2 py-1 text-sm rounded hover:bg-gray-200 transition-colors"
                >
                    🔗 Link
                </button>
                {toolbarBtn('removeFormat', '✕ Clear', 'Remove Formatting')}
            </div>
            {/* Content Area */}
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                onCompositionStart={() => { isComposing.current = true; }}
                onCompositionEnd={() => {
                    isComposing.current = false;
                    handleInput();
                }}
                data-placeholder={placeholder}
                className="min-h-[220px] p-3 text-sm outline-none [&:empty]:before:content-[attr(data-placeholder)] [&:empty]:before:text-gray-400"
            />
        </div>
    );
};

// ─── Audience Preview Modal ────────────────────────────────────────────────────
const AudiencePreviewModal = ({ audienceFilter, onClose }) => {
    const [page, setPage] = useState(1);
    const [getPreview, { isLoading }] = useGetCampaignAudiencePreviewMutation();
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await getPreview({ audienceFilter, page, limit: 15 }).unwrap();
                setResult(res);
            } catch {
                toastService.error('Failed to load audience preview');
            }
        };
        fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    const users = result?.data || [];
    const total = result?.pagination?.total || 0;
    const totalPages = result?.pagination?.totalPages || 1;

    const roleBadge = (role) => {
        const map = {
            professional: 'bg-blue-100 text-blue-700',
            entity: 'bg-purple-100 text-purple-700',
            referral_partner: 'bg-orange-100 text-orange-700',
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${map[role] || 'bg-gray-100 text-gray-600'}`}>
                {role || 'user'}
            </span>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Audience Preview</h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {total} user{total !== 1 ? 's' : ''} will receive this campaign
                            {total > 15 && ` · showing 15 per page`}
                        </p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors p-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-y-auto flex-1 px-5 py-3">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-40 text-gray-500 text-sm">
                            Loading recipients...
                        </div>
                    ) : users.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                            <svg className="w-12 h-12 mb-2 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <p className="text-sm font-medium">No recipients match these filters</p>
                            <p className="text-xs mt-1">Try adjusting city, role or activity window</p>
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs text-gray-500 border-b">
                                    <th className="pb-2 font-semibold">Name</th>
                                    <th className="pb-2 font-semibold">Email</th>
                                    <th className="pb-2 font-semibold">Role</th>
                                    <th className="pb-2 font-semibold">City</th>
                                    <th className="pb-2 font-semibold">Last Active</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {users.map((u) => (
                                    <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="py-2 pr-3 font-medium text-gray-800 truncate max-w-[120px]">{u.name}</td>
                                        <td className="py-2 pr-3 text-gray-600 truncate max-w-[160px]">{u.email}</td>
                                        <td className="py-2 pr-3">{roleBadge(u.role)}</td>
                                        <td className="py-2 pr-3 text-gray-600">{u.city}</td>
                                        <td className="py-2 text-gray-500 text-xs">
                                            {u.lastActive ? new Date(u.lastActive).toLocaleDateString() : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-5 py-3 border-t bg-gray-50">
                        <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(p => p - 1)}
                                className="px-3 py-1 text-xs border rounded hover:bg-white disabled:opacity-40 transition-colors"
                            >
                                ← Prev
                            </button>
                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="px-3 py-1 text-xs border rounded hover:bg-white disabled:opacity-40 transition-colors"
                            >
                                Next →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminCampaignCreate = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [stepErrors, setStepErrors] = useState({});

    // Form State
    const [campaign, setCampaign] = useState({
        name: '',
        audienceMode: 'all', // 'all' or 'filter'
        filters: {
            city: '',
            role: '',
            tags: '',
            lastActivityDays: '',
            manualIncludes: '',
            manualExcludes: '',
        },
        subject: '',
        body: '',
        fromName: 'Workleisure',
        fromEmail: '',
        replyTo: '',
        ctaLabel: '',
        ctaLink: '',
        scheduleMode: 'now', // 'now' or 'scheduled'
        scheduledDate: '',
    });

    const [audienceEstimate, setAudienceEstimate] = useState(0);

    const [createCampaign] = useCreateAdminCampaignMutation();
    const [sendCampaign] = useSendAdminCampaignMutation();
    const [getEstimate] = useGetCampaignAudienceEstimateMutation();

    const { data: serviceLocationsData } = useGetAdminServiceLocationsQuery();
    const serviceLocations = serviceLocationsData?.locations || [];
    // Build unique sorted city list from active locations only
    const activeCities = [...new Set(
        serviceLocations.filter(l => l.isActive).map(l => l.city)
    )].sort();

    // Build the audience filter object used for both estimate and preview
    const buildAudienceFilter = () => {
        const parseEmails = (str) => str ? str.split(',').map(e => e.trim()).filter(Boolean) : [];
        return {
            role: campaign.audienceMode === 'all' ? 'all' : campaign.filters.role || 'all',
            city: campaign.audienceMode === 'all' ? null : campaign.filters.city || null,
            lastActivityDays: campaign.audienceMode === 'all'
                ? null
                : parseInt(campaign.filters.lastActivityDays) || null,
            tags: campaign.audienceMode === 'all'
                ? []
                : campaign.filters.tags.split(',').map(t => t.trim()).filter(Boolean),
            manualIncludes: parseEmails(campaign.filters.manualIncludes),
            manualExcludes: parseEmails(campaign.filters.manualExcludes),
        };
    };

    const extractEmails = (text) => {
        const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
        const matches = text.match(emailRegex) || [];
        return [...new Set(matches)]; // Unique emails
    };

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            let text = '';
            const fileExt = file.name.split('.').pop().toLowerCase();

            if (fileExt === 'txt' || fileExt === 'csv') {
                text = await file.text();
            } else if (fileExt === 'xlsx' || fileExt === 'xls') {
                const xlsx = await import('xlsx');
                const buffer = await file.arrayBuffer();
                const workbook = xlsx.read(buffer, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                text = xlsx.utils.sheet_to_csv(worksheet);
            } else if (fileExt === 'docx') {
                const mammoth = (await import('mammoth')).default;
                const buffer = await file.arrayBuffer();
                const result = await mammoth.extractRawText({ arrayBuffer: buffer });
                text = result.value;
            } else {
                toastService.error('Unsupported file format.');
                return;
            }

            const emails = extractEmails(text);
            if (emails.length === 0) {
                toastService.error('No emails found in the file.');
                return;
            }

            // Append to existing emails
            setCampaign(prev => {
                const existing = prev.filters[type] ? prev.filters[type].split(',').map(em => em.trim()).filter(Boolean) : [];
                const merged = [...new Set([...existing, ...emails])];
                return {
                    ...prev,
                    filters: {
                        ...prev.filters,
                        [type]: merged.join(', ')
                    }
                };
            });
            toastService.success(`Imported ${emails.length} unique emails.`);
        } catch (error) {
            console.error('File import error:', error);
            toastService.error('Failed to parse file.');
        } finally {
            e.target.value = ''; // Reset input
        }
    };

    // Estimate calculation whenever filters change (debounced 500ms)
    useEffect(() => {
        const fetchEstimate = async () => {
            try {
                const res = await getEstimate(buildAudienceFilter()).unwrap();
                setAudienceEstimate(res.data?.count ?? res.count ?? 0);
            } catch (err) {
                console.error('Failed to fetch estimate', err);
            }
        };
        const timeoutId = setTimeout(fetchEstimate, 500);
        return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [campaign.audienceMode, campaign.filters]);

    // ── Validation ──────────────────────────────────────────────────────────
    const validateStep1 = () => {
        const errs = {};
        if (!campaign.name.trim()) errs.name = 'Campaign name is required.';
        if (campaign.audienceMode === 'all' && !errs.name) {
            // Warn but don't block — let user confirm "all users"
        }
        setStepErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const validateStep2 = () => {
        const errs = {};
        if (!campaign.subject.trim()) errs.subject = 'Subject line is required.';
        if (!campaign.body.trim() || campaign.body === '<br>') errs.body = 'Email body cannot be empty.';
        setStepErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleNext = () => {
        if (step === 1 && !validateStep1()) return;
        if (step === 2 && !validateStep2()) return;
        setStepErrors({});
        setStep(s => s + 1);
    };

    const handleBack = () => {
        setStepErrors({});
        setStep(s => s - 1);
    };

    // ── Build HTML content (body + optional CTA button) ──────────────────────
    const buildHtmlContent = () => {
        let html = campaign.body;
        if (campaign.ctaLabel && campaign.ctaLink) {
            html += `
<p style="text-align:center;margin:32px 0;">
  <a href="${campaign.ctaLink}"
     style="display:inline-block;background:#0d9488;color:#ffffff;padding:12px 28px;
            border-radius:6px;font-weight:600;font-size:15px;text-decoration:none;">
    ${campaign.ctaLabel}
  </a>
</p>`;
        }
        return html;
    };

    // ── Submit ───────────────────────────────────────────────────────────────
    const handleSubmit = async (statusOverride) => {
        setIsSubmitting(true);
        try {
            const payload = {
                name: campaign.name,
                subject: campaign.subject,
                htmlContent: buildHtmlContent(),
                fromName: campaign.fromName,
                fromEmail: campaign.fromEmail || undefined,
                replyTo: campaign.replyTo || undefined,
                audienceFilter: buildAudienceFilter(),
                scheduledAt: statusOverride === 'Draft'
                    ? null
                    : (campaign.scheduleMode === 'scheduled' ? campaign.scheduledDate : null),
            };

            const result = await createCampaign(payload).unwrap();
            const campaignId = result.data._id;

            if (!statusOverride && campaign.scheduleMode === 'now') {
                await sendCampaign(campaignId).unwrap();
                toastService.success('Campaign created and broadcast started!');
            } else {
                toastService.success(`Campaign saved as ${statusOverride || 'Scheduled'}!`);
            }

            navigate('/admin/email-campaigns');
        } catch (err) {
            toastService.error(err?.data?.message || 'Failed to save campaign');
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass = 'w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#0d9488] text-sm';
    const labelClass = 'text-sm font-medium text-gray-700 block mb-1';
    const errorClass = 'text-xs text-red-500 mt-1';

    return (
        <>
            <AdminPortalHeader title="Create Email Campaign" />

            {/* Audience Preview Modal */}
            {showPreviewModal && (
                <AudiencePreviewModal
                    audienceFilter={buildAudienceFilter()}
                    onClose={() => setShowPreviewModal(false)}
                />
            )}

            <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">

                {/* Progress Tracker */}
                <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                    {[
                        { num: 1, label: 'Details & Audience' },
                        { num: 2, label: 'Compose' },
                        { num: 3, label: 'Review & Schedule' },
                    ].map(({ num, label }) => (
                        <div key={num} className={`flex items-center text-sm font-semibold ${step >= num ? 'text-[#0d9488]' : 'text-gray-400'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 mr-2 transition-colors ${step >= num ? 'border-[#0d9488] bg-[#0d9488] text-white' : 'border-gray-300'}`}>
                                {step > num ? '✓' : num}
                            </div>
                            <span className="hidden sm:inline">{label}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-lg shadow border p-6 min-h-[400px]">

                    {/* ── STEP 1: Details & Audience ─────────────────────────── */}
                    {step === 1 && (
                        <div className="space-y-6">
                            {/* Campaign Details */}
                            <div>
                                <h3 className="text-lg font-bold mb-4">1. Campaign Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>Campaign Name *</label>
                                        <input
                                            type="text"
                                            value={campaign.name}
                                            onChange={(e) => setCampaign({ ...campaign, name: e.target.value })}
                                            placeholder="e.g. Q3 Summer Promo"
                                            className={inputClass}
                                        />
                                        {stepErrors.name && <p className={errorClass}>{stepErrors.name}</p>}
                                    </div>
                                    <div>
                                        <label className={labelClass}>From Name</label>
                                        <input
                                            type="text"
                                            value={campaign.fromName}
                                            onChange={(e) => setCampaign({ ...campaign, fromName: e.target.value })}
                                            placeholder="Workleisure"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>From Email (Verified SES)</label>
                                        <input
                                            type="email"
                                            value={campaign.fromEmail}
                                            onChange={(e) => setCampaign({ ...campaign, fromEmail: e.target.value })}
                                            placeholder="identity@workleisure.in"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClass}>Reply-To Address</label>
                                        <input
                                            type="email"
                                            value={campaign.replyTo}
                                            onChange={(e) => setCampaign({ ...campaign, replyTo: e.target.value })}
                                            placeholder="support@workleisure.in"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>

                            <hr />

                            {/* Audience Definition */}
                            <div>
                                <h3 className="text-lg font-bold mb-1">2. Audience Definition</h3>
                                <p className="text-xs text-gray-500 mb-4">
                                    All filters are combined (AND logic) — only users matching every selected criterion will receive this campaign.
                                </p>

                                {/* Mode Toggle */}
                                <div className="flex gap-4 mb-4">
                                    {['all', 'filter'].map((mode) => (
                                        <label key={mode} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="audienceMode"
                                                value={mode}
                                                checked={campaign.audienceMode === mode}
                                                onChange={() => setCampaign({ ...campaign, audienceMode: mode })}
                                                className="accent-[#0d9488]"
                                            />
                                            <span className="text-sm font-medium">
                                                {mode === 'all' ? 'All Users' : 'Specific Segment'}
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                {/* "All Users" warning */}
                                {campaign.audienceMode === 'all' && (
                                    <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-md p-3 mb-4 text-sm text-amber-800">
                                        <span className="text-lg leading-none">⚠️</span>
                                        <span>This will send to <strong>all opted-in users</strong> across the platform. Use a Specific Segment for targeted campaigns.</span>
                                    </div>
                                )}

                                {/* Segment Filters */}
                                {campaign.audienceMode === 'filter' && (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md border border-gray-200">

                                        {/* City — Service Location Dropdown */}
                                        <div>
                                            <label className={labelClass}>Service City</label>
                                            <select
                                                className={inputClass}
                                                value={campaign.filters.city}
                                                onChange={(e) => setCampaign({ ...campaign, filters: { ...campaign.filters, city: e.target.value } })}
                                            >
                                                <option value="">Any City</option>
                                                {activeCities.map((city) => (
                                                    <option key={city} value={city}>{city}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* User Role */}
                                        <div>
                                            <label className={labelClass}>User Role</label>
                                            <select
                                                className={inputClass}
                                                value={campaign.filters.role}
                                                onChange={(e) => setCampaign({ ...campaign, filters: { ...campaign.filters, role: e.target.value } })}
                                            >
                                                <option value="">Any Role</option>
                                                <option value="professional">Professional</option>
                                                <option value="entity_manager">Entity Manager</option>
                                                <option value="referral_partner">Referral Partner</option>
                                            </select>
                                        </div>

                                        {/* Tags */}
                                        <div>
                                            <label className={labelClass}>Tags (comma separated)</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. vip, remote, enterprise"
                                                className={inputClass}
                                                value={campaign.filters.tags}
                                                onChange={(e) => setCampaign({ ...campaign, filters: { ...campaign.filters, tags: e.target.value } })}
                                            />
                                            <p className="text-xs text-gray-400 mt-1">Separate multiple tags with commas</p>
                                        </div>

                                        {/* Active Within */}
                                        <div>
                                            <label className={labelClass}>Active Within</label>
                                            <select
                                                className={inputClass}
                                                value={campaign.filters.lastActivityDays}
                                                onChange={(e) => setCampaign({ ...campaign, filters: { ...campaign.filters, lastActivityDays: e.target.value } })}
                                            >
                                                <option value="">Any Time</option>
                                                <option value="7">Last 7 Days</option>
                                                <option value="14">Last 14 Days</option>
                                                <option value="30">Last 30 Days</option>
                                                <option value="60">Last 60 Days</option>
                                                <option value="90">Last 90 Days</option>
                                                <option value="180">Last 180 Days</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Manual Includes & Excludes */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md border border-gray-200 mt-4">
                                        {/* Manual Includes */}
                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label className="block text-sm font-semibold text-gray-700">
                                                    Manually Include Emails
                                                </label>
                                                <label className="text-xs text-[#0d9488] hover:text-teal-700 cursor-pointer font-medium underline underline-offset-2">
                                                    Import from File
                                                    <input 
                                                        type="file" 
                                                        accept=".txt,.csv,.xlsx,.xls,.docx" 
                                                        className="hidden" 
                                                        onChange={(e) => handleFileUpload(e, 'manualIncludes')}
                                                    />
                                                </label>
                                            </div>
                                            <textarea
                                                placeholder="john@example.com, jane@example.com"
                                                className={`${inputClass} min-h-[80px]`}
                                                value={campaign.filters.manualIncludes}
                                                onChange={(e) => setCampaign({ ...campaign, filters: { ...campaign.filters, manualIncludes: e.target.value } })}
                                            />
                                            <div className="flex items-center justify-between mt-1 text-xs text-gray-400">
                                                <span>Comma separated. Overrides other filters.</span>
                                                <div className="flex gap-2">
                                                    <span>Sample:</span>
                                                    <a href="/samples/sample-audience.xlsx" download className="hover:text-gray-600 underline">Excel</a>
                                                    <a href="/samples/sample-audience.docx" download className="hover:text-gray-600 underline">Word</a>
                                                    <a href="/samples/sample-audience.csv" download className="hover:text-gray-600 underline">CSV</a>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Manual Excludes */}
                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label className="block text-sm font-semibold text-gray-700">
                                                    Manually Exclude Emails
                                                </label>
                                                <label className="text-xs text-red-600 hover:text-red-800 cursor-pointer font-medium underline underline-offset-2">
                                                    Import from File
                                                    <input 
                                                        type="file" 
                                                        accept=".txt,.csv,.xlsx,.xls,.docx" 
                                                        className="hidden" 
                                                        onChange={(e) => handleFileUpload(e, 'manualExcludes')}
                                                    />
                                                </label>
                                            </div>
                                            <textarea
                                                placeholder="blocked@example.com, unengaged@example.com"
                                                className={`${inputClass} min-h-[80px] border-red-200 focus:ring-red-500`}
                                                value={campaign.filters.manualExcludes}
                                                onChange={(e) => setCampaign({ ...campaign, filters: { ...campaign.filters, manualExcludes: e.target.value } })}
                                            />
                                            <div className="flex items-center justify-between mt-1 text-xs text-gray-400">
                                                <span>Overrides all inclusions.</span>
                                            </div>
                                        </div>
                                    </div>
                                    </>
                                )}

                                {/* Estimate + Preview */}
                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                    <p className="text-sm font-bold text-[#0d9488] bg-teal-50 border border-teal-200 inline-block px-3 py-1 rounded">
                                        Estimated Recipients: {audienceEstimate}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setShowPreviewModal(true)}
                                        className="text-sm text-[#0d9488] underline underline-offset-2 hover:text-teal-700 transition-colors font-medium"
                                    >
                                        Preview who these are →
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    * Excludes users who have opted out of marketing emails.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 2: Compose Email ──────────────────────────────── */}
                    {step === 2 && (
                        <div className="space-y-5">
                            <h3 className="text-lg font-bold mb-2">3. Compose Email</h3>

                            {/* Subject */}
                            <div>
                                <label className={labelClass}>Subject Line *</label>
                                <input
                                    type="text"
                                    value={campaign.subject}
                                    onChange={(e) => setCampaign({ ...campaign, subject: e.target.value })}
                                    className={inputClass}
                                    placeholder="e.g. Exciting news for Workleisure members!"
                                />
                                {stepErrors.subject && <p className={errorClass}>{stepErrors.subject}</p>}
                            </div>

                            {/* Rich Text Body */}
                            <div>
                                <label className={labelClass}>Email Body *</label>
                                <RichTextEditor
                                    value={campaign.body}
                                    onChange={(val) => setCampaign({ ...campaign, body: val })}
                                    placeholder="Write your email content here. Use the toolbar to format text, add links, and more..."
                                />
                                {stepErrors.body && <p className={errorClass}>{stepErrors.body}</p>}
                            </div>

                            {/* CTA Button */}
                            <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                                <p className="text-sm font-semibold text-gray-700 mb-3">Call-to-Action Button (optional)</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Button Label</label>
                                        <input
                                            type="text"
                                            value={campaign.ctaLabel}
                                            onChange={(e) => setCampaign({ ...campaign, ctaLabel: e.target.value })}
                                            className={inputClass}
                                            placeholder="e.g. Claim Offer"
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Button URL</label>
                                        <input
                                            type="url"
                                            value={campaign.ctaLink}
                                            onChange={(e) => setCampaign({ ...campaign, ctaLink: e.target.value })}
                                            className={inputClass}
                                            placeholder="https://workleisure.in/..."
                                        />
                                    </div>
                                </div>
                                {campaign.ctaLabel && campaign.ctaLink && (
                                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                                        <span className="bg-[#0d9488] text-white px-3 py-1 rounded text-xs font-semibold">
                                            {campaign.ctaLabel}
                                        </span>
                                        <span>→ {campaign.ctaLink}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── STEP 3: Review & Schedule ─────────────────────────── */}
                    {step === 3 && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold mb-4">4. Review &amp; Schedule</h3>

                            {/* Summary Card */}
                            <div className="bg-gray-50 border p-4 rounded-md text-sm space-y-2 mb-6">
                                {[
                                    { label: 'Campaign Name', value: campaign.name || 'Untitled' },
                                    { label: 'Audience', value: campaign.audienceMode === 'all' ? 'All Users' : 'Specific Segment' },
                                    {
                                        label: 'Estimated Recipients',
                                        value: audienceEstimate,
                                        valueClass: 'font-semibold text-[#0d9488] text-lg',
                                    },
                                    { label: 'Subject', value: campaign.subject || '(None)' },
                                    { label: 'From', value: `${campaign.fromName}${campaign.fromEmail ? ` <${campaign.fromEmail}>` : ''}` },
                                    ...(campaign.ctaLabel ? [{ label: 'CTA Button', value: campaign.ctaLabel }] : []),
                                ].map(({ label, value, valueClass }) => (
                                    <div key={label} className="flex justify-between border-b pb-2 last:border-0 last:pb-0">
                                        <span className="font-medium text-gray-600">{label}:</span>
                                        <span className={valueClass || 'font-semibold truncate max-w-xs text-right'}>{value}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Schedule Options */}
                            <div>
                                <label className="text-sm font-medium block mb-2">When should this campaign be sent?</label>
                                <div className="flex gap-4">
                                    {[
                                        { value: 'now', title: 'Send Immediately', desc: 'Emails begin processing instantly.' },
                                        { value: 'scheduled', title: 'Schedule for Later', desc: 'Pick a specific date and time.' },
                                    ].map(({ value, title, desc }) => (
                                        <label
                                            key={value}
                                            className={`flex items-center gap-3 cursor-pointer bg-white border rounded-md p-3 flex-1 transition-colors ${campaign.scheduleMode === value ? 'border-[#0d9488] ring-1 ring-[#0d9488]' : 'hover:border-gray-400'}`}
                                        >
                                            <input
                                                type="radio"
                                                name="scheduleMode"
                                                value={value}
                                                checked={campaign.scheduleMode === value}
                                                onChange={() => setCampaign({ ...campaign, scheduleMode: value })}
                                                className="accent-[#0d9488]"
                                            />
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-sm">{title}</span>
                                                <span className="text-xs text-gray-500">{desc}</span>
                                            </div>
                                        </label>
                                    ))}
                                </div>

                                {campaign.scheduleMode === 'scheduled' && (
                                    <div className="mt-4 max-w-sm">
                                        <label className={labelClass}>Scheduled Date & Time</label>
                                        <input
                                            type="datetime-local"
                                            className={inputClass}
                                            value={campaign.scheduledDate}
                                            min={new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 16)}
                                            onChange={(e) => setCampaign({ ...campaign, scheduledDate: e.target.value })}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="flex justify-between mt-6">
                    <div>
                        {step > 1 && (
                            <Button onClick={handleBack} className="bg-white text-gray-700 border border-gray-300 px-6 py-2">
                                ← Back
                            </Button>
                        )}
                        {step === 1 && (
                            <Button onClick={() => navigate('/admin/email-campaigns')} className="text-gray-500 hover:text-gray-700 font-medium">
                                Cancel
                            </Button>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <Button
                            onClick={() => handleSubmit('Draft')}
                            className="bg-gray-200 text-gray-800 hover:bg-gray-300 px-4 py-2"
                            disabled={isSubmitting}
                        >
                            Save as Draft
                        </Button>
                        {step < 3 ? (
                            <Button
                                onClick={handleNext}
                                className="bg-[#0d9488] text-white hover:bg-opacity-90 px-6 py-2"
                            >
                                Next: {step === 1 ? 'Compose' : 'Review'} →
                            </Button>
                        ) : (
                            <Button
                                onClick={() => handleSubmit()}
                                className="bg-[#0d9488] text-white hover:bg-opacity-90 px-6 py-2"
                                disabled={isSubmitting || audienceEstimate === 0 || !campaign.subject}
                            >
                                {isSubmitting
                                    ? 'Processing...'
                                    : campaign.scheduleMode === 'now'
                                        ? 'Send Now'
                                        : 'Schedule Campaign'}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminCampaignCreate;
