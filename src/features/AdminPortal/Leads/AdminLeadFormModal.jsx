import React, { useState, useEffect } from 'react';
import Button from '../../../components/common/Button';
import Icon from '../../../components/Icon/Icon';

const AdminLeadFormModal = ({ isOpen, onClose, initialData, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        type: 'Venue',
        source: 'Website form',
        status: 'New',
        owner: '',
        city: '',
        tags: '',
        notes: '',
        nextFollowUp: '',
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : initialData.tags,
                nextFollowUp: initialData.nextFollowUp ? new Date(initialData.nextFollowUp).toISOString().split('T')[0] : '',
            });
        }
    }, [initialData]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const submitData = {
            ...formData,
            tags: formData.tags.split(',').map((t) => t.trim()).filter((t) => t.length > 0),
            nextFollowUp: formData.nextFollowUp ? new Date(formData.nextFollowUp).toISOString() : new Date().toISOString(),
            lastActivity: new Date().toISOString()
        };
        onSuccess(submitData);
    };

    const inputClass = "w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary";

    return (
        <div className="fixed inset-0 z-50 flex justify-center bg-black/50 overflow-y-auto">
            <div className="my-10 w-full max-w-2xl rounded-lg bg-white shadow-xl h-fit relative">
                <div className="flex items-center justify-between border-b p-4">
                    <h3 className="text-xl font-semibold">
                        {initialData ? 'Edit Lead' : 'Add New Lead'}
                    </h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <Icon name="Close" className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Name *</label>
                            <input required type="text" name="name" value={formData.name} onChange={handleChange} className={inputClass} />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Email *</label>
                            <input required type="email" name="email" value={formData.email} onChange={handleChange} className={inputClass} />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Phone</label>
                            <input type="text" name="phone" value={formData.phone} onChange={handleChange} className={inputClass} />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Lead Type *</label>
                            <select name="type" value={formData.type} onChange={handleChange} className={inputClass}>
                                <option value="Venue">Venue</option>
                                <option value="Corporate">Corporate</option>
                                <option value="Individual user">Individual user</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Source</label>
                            <select name="source" value={formData.source} onChange={handleChange} className={inputClass}>
                                <option value="Event">Event</option>
                                <option value="Website form">Website form</option>
                                <option value="Cold outreach">Cold outreach</option>
                                <option value="Referral">Referral</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Status *</label>
                            <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Meeting/Demo">Meeting/Demo</option>
                                <option value="Negotiation">Negotiation</option>
                                <option value="Converted">Converted</option>
                                <option value="Lost">Lost</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Owner</label>
                            <input type="text" name="owner" value={formData.owner} onChange={handleChange} className={inputClass} placeholder="e.g. Admin Alex" />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">City</label>
                            <input type="text" name="city" value={formData.city} onChange={handleChange} className={inputClass} />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Next Follow-up</label>
                            <input type="date" name="nextFollowUp" value={formData.nextFollowUp} onChange={handleChange} className={inputClass} />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Tags (comma separated)</label>
                            <input type="text" name="tags" value={formData.tags} onChange={handleChange} className={inputClass} placeholder="founder, cafe owner..." />
                        </div>

                        <div className="md:col-span-2 space-y-1">
                            <label className="text-sm font-medium">Notes</label>
                            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3" className={inputClass} />
                        </div>

                    </div>

                    <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                        <Button type="button" onClick={onClose} className="border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-4 py-2">
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-primary text-white hover:bg-opacity-90 px-4 py-2">
                            {initialData ? 'Update Lead' : 'Save Lead'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminLeadFormModal;
