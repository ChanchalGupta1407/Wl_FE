import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Button from '../../../components/common/Button';
import Icon from '../../../components/Icon/Icon';
import toastService from '../../../utils/toastService';
import {
    useCreateAdminCampaignMutation,
    useSendAdminCampaignMutation,
    useGetCampaignAudienceEstimateMutation,
} from '@/store/services/adminApi';

const AdminCampaignCreate = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [campaign, setCampaign] = useState({
        name: '',
        audienceMode: 'all', // 'all' or 'filter'
        filters: {
            city: '',
            role: '', // Changed from userType to match backend
            tags: '',
            lastActivityDays: '' // e.g. 30, 60, 90
        },
        subject: '',
        body: '',
        fromName: 'Workleisure',
        fromEmail: '',
        replyTo: '',
        scheduleMode: 'now', // 'now' or 'scheduled'
        scheduledDate: '',
    });

    const [audienceEstimate, setAudienceEstimate] = useState(0);

    const [createCampaign] = useCreateAdminCampaignMutation();
    const [sendCampaign] = useSendAdminCampaignMutation();
    const [getEstimate] = useGetCampaignAudienceEstimateMutation();

    // Estimate calculation whenever filters change
    useEffect(() => {
        const fetchEstimate = async () => {
            try {
                const audienceFilter = {
                    role: campaign.audienceMode === 'all' ? 'all' : campaign.filters.role || 'all',
                    city: campaign.audienceMode === 'all' ? null : campaign.filters.city,
                    lastActivityDays: campaign.audienceMode === 'all' ? null : parseInt(campaign.filters.lastActivityDays) || null,
                    tags: campaign.audienceMode === 'all' ? [] : campaign.filters.tags.split(',').map(t => t.trim()).filter(Boolean),
                };
                const res = await getEstimate(audienceFilter).unwrap();
                setAudienceEstimate(res.data?.count ?? res.count);
            } catch (err) {
                console.error('Failed to fetch estimate', err);
            }
        };

        const timeoutId = setTimeout(fetchEstimate, 500);
        return () => clearTimeout(timeoutId);
    }, [campaign.audienceMode, campaign.filters, getEstimate]);

    const handleNext = () => setStep(s => s + 1);
    const handleBack = () => setStep(s => s - 1);

    const handleSubmit = async (statusOverride) => {
        setIsSubmitting(true);
        try {
            // Construct the final payload
            const payload = {
                name: campaign.name,
                subject: campaign.subject,
                htmlContent: campaign.body, // Simple mapping for now
                fromName: campaign.fromName,
                fromEmail: campaign.fromEmail || undefined,
                replyTo: campaign.replyTo || undefined,
                audienceFilter: {
                    role: campaign.audienceMode === 'all' ? 'all' : campaign.filters.role || 'all',
                    city: campaign.audienceMode === 'all' ? null : campaign.filters.city,
                    lastActivityDays: campaign.audienceMode === 'all' ? null : parseInt(campaign.filters.lastActivityDays) || null,
                    tags: campaign.audienceMode === 'all' ? [] : campaign.filters.tags.split(',').map(t => t.trim()).filter(Boolean),
                },
                scheduledAt: statusOverride === 'Draft' ? null : (campaign.scheduleMode === 'scheduled' ? campaign.scheduledDate : null),
            };

            const result = await createCampaign(payload).unwrap();
            const campaignId = result.data._id;

            if (!statusOverride && campaign.scheduleMode === 'now') {
                await sendCampaign(campaignId).unwrap();
                toastService.success('Campaign created and broadcast started!');
            } else {
                toastService.success(`Campaign successfully saved as ${statusOverride || 'Scheduled'}!`);
            }

            navigate('/admin/email-campaigns');
        } catch (err) {
            toastService.error(err?.data?.message || 'Failed to save campaign');
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass = "w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary";

    return (
        <>
            <AdminPortalHeader title="Create Email Campaign" />

            <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">

                {/* Progress Tracker */}
                <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                    {[1, 2, 3].map(num => (
                        <div key={num} className={`flex items-center text-sm font-semibold ${step >= num ? 'text-[#0d9488]' : 'text-gray-400'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 mr-2 ${step >= num ? 'border-primary bg-[#0d9488] text-white' : 'border-gray-300'}`}>
                                {num}
                            </div>
                            <span className="hidden sm:inline">
                                {num === 1 ? 'Details & Audience' : num === 2 ? 'Compose' : 'Review & Schedule'}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-lg shadow border p-6 min-h-[400px]">

                    {/* STEP 1: Details and Audience */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-bold mb-4">1. Campaign Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                                    <div className="space-y-1 md:col-span-2">
                                        <label className="text-sm font-medium">Campaign Name *</label>
                                        <input
                                            type="text"
                                            value={campaign.name}
                                            onChange={(e) => setCampaign({ ...campaign, name: e.target.value })}
                                            placeholder="e.g. Q3 Summer Promo"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium">From Name</label>
                                        <input
                                            type="text"
                                            value={campaign.fromName}
                                            onChange={(e) => setCampaign({ ...campaign, fromName: e.target.value })}
                                            placeholder="Workleisure"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium">From Email (Verified SES)</label>
                                        <input
                                            type="email"
                                            value={campaign.fromEmail}
                                            onChange={(e) => setCampaign({ ...campaign, fromEmail: e.target.value })}
                                            placeholder="identity@workleisure.in"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="space-y-1 md:col-span-2">
                                        <label className="text-sm font-medium">Reply-To Address</label>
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

                            <div>
                                <h3 className="text-lg font-bold mb-4">2. Audience Definition</h3>

                                <div className="flex gap-4 mb-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="audienceMode"
                                            value="all"
                                            checked={campaign.audienceMode === 'all'}
                                            onChange={() => setCampaign({ ...campaign, audienceMode: 'all' })}
                                            className="accent-primary"
                                        />
                                        <span>All Users</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="audienceMode"
                                            value="filter"
                                            checked={campaign.audienceMode === 'filter'}
                                            onChange={() => setCampaign({ ...campaign, audienceMode: 'filter' })}
                                            className="accent-primary"
                                        />
                                        <span>Specific Segment</span>
                                    </label>
                                </div>

                                {campaign.audienceMode === 'filter' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md border border-gray-200">
                                        <div className="space-y-1">
                                            <label className="text-sm font-medium">City</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. New York"
                                                className={inputClass}
                                                value={campaign.filters.city}
                                                onChange={e => setCampaign({ ...campaign, filters: { ...campaign.filters, city: e.target.value } })}
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-sm font-medium">User Role</label>
                                            <select
                                                className={inputClass}
                                                value={campaign.filters.role}
                                                onChange={e => setCampaign({ ...campaign, filters: { ...campaign.filters, role: e.target.value } })}
                                            >
                                                <option value="">Any</option>
                                                <option value="professional">Professional</option>
                                                <option value="entity">Entity</option>
                                                <option value="referral_partner">Referral Partner</option>
                                            </select>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-sm font-medium">Tags (comma separated)</label>
                                            <input
                                                type="text"
                                                placeholder="vip, remote..."
                                                className={inputClass}
                                                value={campaign.filters.tags}
                                                onChange={e => setCampaign({ ...campaign, filters: { ...campaign.filters, tags: e.target.value } })}
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-sm font-medium">Active Within (Days)</label>
                                            <select
                                                className={inputClass}
                                                value={campaign.filters.lastActivityDays}
                                                onChange={e => setCampaign({ ...campaign, filters: { ...campaign.filters, lastActivityDays: e.target.value } })}
                                            >
                                                <option value="">Any Time</option>
                                                <option value="30">Last 30 Days</option>
                                                <option value="60">Last 60 Days</option>
                                                <option value="90">Last 90 Days</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                                <p className="mt-4 text-sm font-bold text-gray-700 bg-blue-50 inline-block px-3 py-1 rounded text-[#0d9488]">
                                    Estimated Recipients: {audienceEstimate}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">* This number strictly excludes users opted out of marketing emails.</p>
                            </div>

                        </div>
                    )}

                    {/* STEP 2: Compose Email */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold mb-2">3. Compose Email</h3>

                            <div className="space-y-1">
                                <label className="text-sm font-medium">Subject Line *</label>
                                <input
                                    type="text"
                                    value={campaign.subject}
                                    onChange={e => setCampaign({ ...campaign, subject: e.target.value })}
                                    className={inputClass}
                                    placeholder="Subject of your email"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium">Email Body (Rich Text Supported Placeholder) *</label>
                                <textarea
                                    rows={8}
                                    value={campaign.body}
                                    onChange={e => setCampaign({ ...campaign, body: e.target.value })}
                                    className={inputClass}
                                    placeholder="Write your beautiful email content here..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">CTA Button Label (Optional)</label>
                                    <input
                                        type="text"
                                        value={campaign.ctaLabel}
                                        onChange={e => setCampaign({ ...campaign, ctaLabel: e.target.value })}
                                        className={inputClass}
                                        placeholder="e.g. Claim Offer"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">CTA Link URL (Optional)</label>
                                    <input
                                        type="url"
                                        value={campaign.ctaLink}
                                        onChange={e => setCampaign({ ...campaign, ctaLink: e.target.value })}
                                        className={inputClass}
                                        placeholder="https://..."
                                    />
                                </div>
                            </div>

                        </div>
                    )}

                    {/* STEP 3: Review and Schedule */}
                    {step === 3 && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold mb-4">4. Review & Schedule</h3>

                            <div className="bg-gray-50 border p-4 rounded-md text-sm space-y-2 mb-6">
                                <div className="flex justify-between border-b pb-2">
                                    <span className="font-medium text-gray-600">Campaign Name:</span>
                                    <span className="font-semibold">{campaign.name || 'Untitled'}</span>
                                </div>
                                <div className="flex justify-between border-b pb-2">
                                    <span className="font-medium text-gray-600">Audience Setting:</span>
                                    <span className="font-semibold uppercase">{campaign.audienceMode}</span>
                                </div>
                                <div className="flex justify-between border-b pb-2">
                                    <span className="font-medium text-gray-600">Estimated Recipients:</span>
                                    <span className="font-semibold text-[#0d9488] text-lg">{audienceEstimate}</span>
                                </div>
                                <div className="flex justify-between border-b pb-2">
                                    <span className="font-medium text-gray-600">Subject:</span>
                                    <span className="font-semibold truncate max-w-xs">{campaign.subject || '(None'}</span>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium block mb-2">When should this campaign be sent?</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer bg-white border rounded-md p-3 flex-1 hover:border-primary">
                                        <input
                                            type="radio"
                                            name="scheduleMode"
                                            value="now"
                                            checked={campaign.scheduleMode === 'now'}
                                            onChange={() => setCampaign({ ...campaign, scheduleMode: 'now' })}
                                            className="accent-primary"
                                        />
                                        <div className="flex flex-col">
                                            <span className="font-semibold">Send Immediately</span>
                                            <span className="text-xs text-gray-500">Emails begin processing instantly.</span>
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-2 cursor-pointer bg-white border rounded-md p-3 flex-1 hover:border-primary">
                                        <input
                                            type="radio"
                                            name="scheduleMode"
                                            value="scheduled"
                                            checked={campaign.scheduleMode === 'scheduled'}
                                            onChange={() => setCampaign({ ...campaign, scheduleMode: 'scheduled' })}
                                            className="accent-primary"
                                        />
                                        <div className="flex flex-col">
                                            <span className="font-semibold">Schedule for Later</span>
                                            <span className="text-xs text-gray-500">Pick a specific date and time.</span>
                                        </div>
                                    </label>
                                </div>

                                {campaign.scheduleMode === 'scheduled' && (
                                    <div className="mt-4 max-w-sm">
                                        <input
                                            type="datetime-local"
                                            className={inputClass}
                                            value={campaign.scheduledDate}
                                            onChange={e => setCampaign({ ...campaign, scheduledDate: e.target.value })}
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
                                Back
                            </Button>
                        )}
                        {step === 1 && (
                            <Button onClick={() => navigate('/admin/email-campaigns')} className="text-gray-500 hover:text-gray-700 font-medium">
                                Cancel
                            </Button>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <Button onClick={() => handleSubmit('Draft')} className="bg-gray-200 text-gray-800 hover:bg-gray-300 px-4 py-2">
                            Save as Draft
                        </Button>
                        {step < 3 ? (
                            <Button onClick={handleNext} className="bg-[#0d9488] text-white hover:bg-opacity-90 px-6 py-2" disabled={step === 1 && !campaign.name}>
                                Next: {step === 1 ? 'Compose' : 'Review'}
                            </Button>
                        ) : (
                            <Button
                                onClick={() => handleSubmit()}
                                className="bg-[#0d9488] text-white hover:bg-opacity-90 px-6 py-2"
                                disabled={audienceEstimate === 0 || !campaign.subject}
                            >
                                {campaign.scheduleMode === 'now' ? 'Send Now' : 'Schedule Campaign'}
                            </Button>
                        )}
                    </div>
                </div>

            </div>
        </>
    );
};

export default AdminCampaignCreate;
