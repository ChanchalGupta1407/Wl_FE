/* Shared UI primitives for UserDetailsPage */

/** Read-only detail field */
export const DetailField = ({ label, value, children }) => {
  const display = children || (value === null || value === undefined || (typeof value === 'string' && !value.trim()) ? 'N/A' : value);
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      <div className="text-sm text-gray-800">{display}</div>
    </div>
  );
};

/** Text/date/email input used in edit mode */
export const EditableInput = ({ label, name, value, onChange, type = 'text', placeholder = '' }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0d9488] focus:border-[#0d9488] transition"
    />
  </div>
);

/** Textarea for bio / notes */
export const EditableTextarea = ({ label, name, value, onChange, rows = 3, placeholder = '' }) => (
  <div className="md:col-span-2">
    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</label>
    <textarea
      name={name}
      value={value}
      onChange={onChange}
      rows={rows}
      placeholder={placeholder}
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0d9488] focus:border-[#0d9488] transition resize-none"
    />
  </div>
);

/** Select dropdown */
export const EditableSelect = ({ label, name, value, onChange, options }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#0d9488] focus:border-[#0d9488] transition"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

/** Boolean toggle */
export const ToggleSwitch = ({ label, checked, onChange, disabled = false }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-sm text-gray-700">{label}</span>
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${checked ? 'bg-[#0d9488]' : 'bg-gray-300'}`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);

/** Status badge */
export const Badge = ({ text, className }) => (
  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${className}`}>{text}</span>
);

/** Section card wrapper with optional edit button */
export const SectionCard = ({ title, isEditing, onToggleEdit, onSave, onCancel, isSaving, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-5">
    <div className="flex items-center justify-between mb-5">
      <h3 className="text-lg font-bold text-gray-800">{title}</h3>
      {onToggleEdit && (
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button onClick={onCancel} className="px-3 py-1.5 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition">Cancel</button>
              <button onClick={onSave} disabled={isSaving} className="px-4 py-1.5 text-sm text-white bg-[#0d9488] rounded-lg hover:bg-[#0f766e] disabled:opacity-50 transition">
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </>
          ) : (
            <button onClick={onToggleEdit} className="px-3 py-1.5 text-sm text-[#0d9488] border border-[#0d9488] rounded-lg hover:bg-teal-50 transition flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              Edit
            </button>
          )}
        </div>
      )}
    </div>
    {children}
  </div>
);
