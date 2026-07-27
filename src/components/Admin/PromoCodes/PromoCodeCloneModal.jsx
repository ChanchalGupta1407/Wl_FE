import { useState } from 'react';
import Button from '../../common/Button';
import Icon from '../../Icon/Icon';

/**
 * PromoCodeCloneModal — confirms cloning a promo code with a new name.
 *
 * Props:
 *  - sourcePromo   {object}   The promo to clone
 *  - onConfirm     {fn}       (newCode: string) => void
 *  - onClose       {fn}
 *  - isLoading     {boolean}
 */
export default function PromoCodeCloneModal({ sourcePromo, onConfirm, onClose, isLoading }) {
  const suggestedCode = `${sourcePromo?.code || 'CODE'}_2`;
  const [newCode, setNewCode] = useState(suggestedCode);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = newCode.toUpperCase().trim();
    if (!trimmed) return;
    onConfirm(trimmed);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
        <Button
          onClick={onClose}
          className="absolute top-3 right-3 hover:bg-gray-100 rounded-full p-1.5 transition-colors"
          title="Close"
        >
          <Icon name="Close" className="w-6 h-6" />
        </Button>

        <div className="mb-5">
          <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center mb-3">
            <span className="text-xl">📋</span>
          </div>
          <h2 className="text-lg font-bold text-gray-800">Clone Promo Code</h2>
          <p className="text-sm text-gray-500 mt-1">
            Cloning <span className="font-mono font-bold text-gray-700">{sourcePromo?.code}</span>.
            The new code starts with 0 uses and is set to active.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">
              New Code Name <span className="text-red-500 ml-1">*</span>
            </label>
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              required
              autoFocus
              className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-teal-300 outline-none font-mono tracking-wider uppercase text-sm"
              placeholder="e.g., SUMMER25_2"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold py-2.5 rounded-xl transition-all"
              title="Cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !newCode.trim()}
              className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
              title="Clone"
            >
              {isLoading && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
              Clone
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
