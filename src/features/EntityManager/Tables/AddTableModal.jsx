import React, { useState, useEffect } from 'react';
import toastService from '../../../utils/toastService';

const AddTableModal = ({ isOpen, onClose, onSave, editTable, approvedZones = [], isSaving }) => {
  const [form, setForm] = useState({ table_no: '', occupancy: '', spaceType: '', description: '', price: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editTable) {
      setForm({
        table_no: editTable.table_no || '',
        occupancy: String(editTable.occupancy || ''),
        spaceType: editTable.spaceType?._id || editTable.spaceType || '',
        description: editTable.description || '',
        price: editTable.price !== undefined ? String(editTable.price) : '',
      });
    } else {
      setForm({ table_no: '', occupancy: '', spaceType: '', description: '', price: '' });
    }
    setErrors({});
  }, [editTable, isOpen]);

  const validate = () => {
    const newErrors = {};
    if (!form.table_no.trim()) newErrors.table_no = 'Table number is required';
    else if (!/^[a-zA-Z0-9]+$/.test(form.table_no)) newErrors.table_no = 'Only letters and numbers allowed';
    if (!form.occupancy) newErrors.occupancy = 'Seat count is required';
    else if (parseInt(form.occupancy, 10) < 1) newErrors.occupancy = 'Must be at least 1';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    let occupancy = parseInt(form.occupancy, 10);
    if (occupancy % 2 !== 0) {
      occupancy += 1;
      toastService.info('Seat count adjusted to an even number.');
    }

    onSave({
      ...form,
      table_no: form.table_no.toUpperCase(),
      occupancy,
      spaceType: form.spaceType || null,
      description: form.description.trim(),
      price: form.price ? Number(form.price) : 0,
      ...(editTable?._id ? { _id: editTable._id } : {}),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div 
        className="bg-white/90 backdrop-blur-2xl border border-white/40 rounded-3xl shadow-2xl w-full max-w-md p-0 relative animate-fade-in-up flex flex-col max-h-[90vh] overflow-hidden cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-gray-100 px-7 py-5 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {editTable ? 'Edit Table' : 'Add New Table'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {editTable ? 'Update table details' : 'Configure a new table for your venue'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <div className="px-7 py-6 space-y-5 overflow-y-auto custom-scrollbar">
            {/* Table Number */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Table Number <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={form.table_no}
              onChange={(e) => setForm({ ...form, table_no: e.target.value.toUpperCase() })}
              placeholder="e.g. T01, A12"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] transition-all ${
                errors.table_no ? 'border-red-300 bg-red-50/50' : 'border-gray-200 bg-white'
              }`}
              autoFocus
            />
            {errors.table_no && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.table_no}</p>
            )}
          </div>

          {/* Seat Count */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Seat Count <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              min="1"
              value={form.occupancy}
              onChange={(e) => setForm({ ...form, occupancy: e.target.value })}
              placeholder="e.g. 4"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] transition-all ${
                errors.occupancy ? 'border-red-300 bg-red-50/50' : 'border-gray-200 bg-white'
              }`}
            />
            {errors.occupancy && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.occupancy}</p>
            )}
            <p className="text-[11px] text-slate-400 mt-1">Odd numbers will be rounded up to even.</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Description <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Near the window"
              className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] transition-all bg-white"
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Price <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0"
                className="w-full pl-8 pr-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] transition-all bg-white"
              />
            </div>
          </div>

          {/* Zone Selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Zone <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <select
              value={form.spaceType}
              onChange={(e) => setForm({ ...form, spaceType: e.target.value })}
              className="w-full px-4 py-3 text-sm border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] transition-all appearance-none cursor-pointer"
            >
              <option value="">No Zone</option>
              {approvedZones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
          </div>

          {/* Actions */}
          <div className="px-7 py-5 border-t border-gray-100 flex items-center gap-3 shrink-0 bg-gray-50/50">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 text-sm font-semibold text-slate-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-3 px-4 text-sm font-semibold text-white bg-gradient-to-r from-[#20b08e] to-[#0d9488] rounded-xl shadow-lg shadow-[#0d9488]/20 hover:shadow-xl hover:shadow-[#0d9488]/30 transition-all duration-300 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : editTable ? 'Update Table' : 'Add Table'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTableModal;
