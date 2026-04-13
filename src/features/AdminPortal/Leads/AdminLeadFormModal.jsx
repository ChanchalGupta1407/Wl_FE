import React, { useEffect, useMemo, useState } from 'react';
import Button from '../../../components/common/Button';
import Icon from '../../../components/Icon/Icon';
import CommonDatePicker from '../../../components/CommonDatePicker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

const STATUS_OPTIONS = ['New', 'Contacted', 'Meeting/Demo', 'Negotiation', 'Converted', 'Lost'];
const TYPE_OPTIONS = ['Lead'];
const SOURCE_OPTIONS = [
  'Email OTP',
  'Admin Created',
  'Website form',
  'Event',
  'Referral',
  'Cold outreach',
  'Other',
];

const modalFieldClass =
  'mt-1 w-full rounded-lg border border-primary bg-white px-4 py-2 text-sm text-slate-700 shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15';

const pad2 = (value) => String(value).padStart(2, '0');

const formatDateOnlyValue = (value) => {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
};

const AdminLeadFormModal = ({ isOpen, onClose, initialData, onSuccess, isSubmitting = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'Lead',
    source: 'Email OTP',
    status: 'New',
    owner: '',
    city: '',
    tags: '',
    notes: '',
    nextFollowUp: '',
  });

  const modalTitle = useMemo(() => (initialData ? 'Edit Lead' : 'Add New Lead'), [initialData]);

  useEffect(() => {
    if (!isOpen) return;

    setFormData({
      name: initialData?.name || '',
      email: initialData?.email === 'N/A' ? '' : initialData?.email || '',
      phone: initialData?.phone === 'N/A' ? '' : initialData?.phone || '',
      type: initialData?.type || 'Lead',
      source: initialData?.source || 'Admin Created',
      status: initialData?.status || 'New',
      owner: initialData?.owner === 'N/A' ? '' : initialData?.owner || '',
      city: initialData?.city === 'N/A' ? '' : initialData?.city || '',
      tags: Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : '',
      notes: initialData?.notes === 'N/A' ? '' : initialData?.notes || '',
      nextFollowUp: formatDateOnlyValue(initialData?.nextFollowUp),
    });
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSuccess({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      type: formData.type,
      source: formData.source,
      status: formData.status,
      owner: formData.owner.trim(),
      city: formData.city.trim(),
      notes: formData.notes.trim(),
      nextFollowUp: formData.nextFollowUp ? `${formData.nextFollowUp}T00:00:00.000Z` : null,
      tags: formData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 p-4">
      <div className="flex min-h-full items-center justify-center">
        <div className="relative flex w-full max-w-2xl max-h-[88vh] flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(15,23,42,0.24)]">
          <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-teal-50 px-6 py-5 shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">{modalTitle}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {initialData ? 'Update the lead details.' : 'Create a new lead and save it.'}
                </p>
              </div>
              <Button
                onClick={onClose}
                className="   text-slate-500 hover:text-slate-700"
                type="button"
              >
                <Icon name="Close" className="h-8 w-8" />
              </Button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="lead-name" className="text-sm font-semibold text-slate-700">
                    Name
                  </label>
                  <input
                    id="lead-name"
                    required
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={modalFieldClass}
                    placeholder="Enter lead name"
                  />
                </div>

                <div>
                  <label htmlFor="lead-email" className="text-sm font-semibold text-slate-700">
                    Email
                  </label>
                  <input
                    id="lead-email"
                    required
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={modalFieldClass}
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <label htmlFor="lead-phone" className="text-sm font-semibold text-slate-700">
                    Phone
                  </label>
                  <input
                    id="lead-phone"
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={modalFieldClass}
                    placeholder="Enter contact number"
                  />
                </div>

                <div>
                  <label htmlFor="lead-type" className="text-sm font-semibold text-slate-700">
                    Type
                  </label>
                  <Select
                    variant="modern"
                    value={formData.type}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger
                      id="lead-type"
                      className="mt-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm"
                    >
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {TYPE_OPTIONS.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label htmlFor="lead-status" className="text-sm font-semibold text-slate-700">
                    Status
                  </label>
                  <Select
                    variant="modern"
                    value={formData.status}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger
                      id="lead-status"
                      className="mt-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm"
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label htmlFor="lead-source" className="text-sm font-semibold text-slate-700">
                    Source
                  </label>
                  <Select
                    variant="modern"
                    value={formData.source}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, source: value }))}
                  >
                    <SelectTrigger
                      id="lead-source"
                      className="mt-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm"
                    >
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {SOURCE_OPTIONS.map((source) => (
                        <SelectItem key={source} value={source}>
                          {source}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label htmlFor="lead-owner" className="text-sm font-semibold text-slate-700">
                    Owner
                  </label>
                  <input
                    id="lead-owner"
                    type="text"
                    name="owner"
                    value={formData.owner}
                    onChange={handleChange}
                    className={modalFieldClass}
                    placeholder="Assign lead owner"
                  />
                </div>

                <div>
                  <label htmlFor="lead-city" className="text-sm font-semibold text-slate-700">
                    City
                  </label>
                  <input
                    id="lead-city"
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className={modalFieldClass}
                    placeholder="Enter city"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-nextFollowUp"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Next Follow-up
                  </label>
                  <div className="mt-1 flex h-[38px] items-center rounded-lg border border-primary bg-white px-2 text-slate-700 shadow-sm transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                    <CommonDatePicker
                      value={formData.nextFollowUp}
                      onChange={(value) =>
                        setFormData((prev) => ({ ...prev, nextFollowUp: value || '' }))
                      }
                      className="w-full"
                      theme="light"
                    />
                  </div>
                </div>

                <div className="">
                  <label htmlFor="lead-tags" className="text-sm font-semibold text-slate-700">
                    Tags (comma separated)
                  </label>

                  <input
                    id="lead-tags"
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    className={modalFieldClass}
                    placeholder="email-otp, warm, follow-up"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="lead-notes" className="text-sm font-semibold text-slate-700">
                    Notes
                  </label>
                  <textarea
                    id="lead-notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="4"
                    className={`${modalFieldClass} resize-none`}
                    placeholder="Write lead notes"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4 shrink-0">
              <Button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-primary bg-white px-5 py-1 text-slate-700 hover:bg-slate-50"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-lg bg-[#0d9488] px-5 py-1 text-white hover:bg-opacity-90"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Add Lead'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLeadFormModal;
