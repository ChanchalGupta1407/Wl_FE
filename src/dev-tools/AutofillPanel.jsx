import React, { useState } from 'react';
import {
  applyPersona,
  generateRandomPersona,
  getPersonas,
  generateStressPersona,
  exportToClipboard,
  importFromClipboard,
  resetForm,
} from './AutofillManager';
import toastService from '../utils/toastService';

/**
 * A floating UI for dev autofill.
 * Only loaded for whitelisted users in non-production.
 *
 * Props:
 *  - formId:   Registered schema ID (e.g. 'register')
 *  - formData: Current form state (used for reading current role)
 *  - setFormData: React state setter for the form
 *  - initialFormData: Initial state for reset
 *  - devEmail: Base email for aliasing
 *  - onValidationReset: Callback to clear all validation/error states
 */
const AutofillPanel = ({
  formId,
  formData,
  setFormData,
  initialFormData,
  devEmail,
  onValidationReset,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  const currentRole = formData.role || 'professional';
  const availablePersonas = getPersonas(formId, currentRole);

  const handleFill = (index) => {
    const result = applyPersona(formId, currentRole, index, setFormData, devEmail);
    setIsOpen(false);

    if (onValidationReset) {
      setTimeout(onValidationReset, 100);
    }

    if (result) {
      toastService.success(`Autofilled: ${result.name}`);
    }
  };

  const handleRandom = async (isPatch = false) => {
    setIsGenerating(true);
    try {
      const result = await generateRandomPersona(
        formId,
        currentRole,
        setFormData,
        devEmail,
        isPatch,
      );
      setIsOpen(false);

      if (onValidationReset) {
        setTimeout(onValidationReset, 100);
      }

      if (result) {
        toastService.success(`${isPatch ? 'Patched' : 'Random persona'}: ${result.name}`);
      }
    } catch (err) {
      console.error('Random persona generation failed:', err);
      toastService.error('Random persona generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStress = async () => {
    setIsGenerating(true);
    try {
      const result = await generateStressPersona(formId, currentRole, setFormData);
      setIsOpen(false);
      if (onValidationReset) setTimeout(onValidationReset, 100);
      if (result) toastService.success('STRESS DATA APPLIED ⚠️');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    const ok = await exportToClipboard(formData);
    if (ok) toastService.success('Form data copied to clipboard! 📋');
  };

  const handleImport = async () => {
    const ok = await importFromClipboard(setFormData);
    if (ok) {
      toastService.success('Form data imported! 📥');
      if (onValidationReset) setTimeout(onValidationReset, 100);
    } else {
      toastService.error('Invalid JSON in clipboard');
    }
  };

  const handleReset = () => {
    resetForm(setFormData, initialFormData);
    toastService.info('Form reset to initial state 🧹');
    if (onValidationReset) setTimeout(onValidationReset, 100);
  };

  // Field Name Overlay Logic
  React.useEffect(() => {
    if (!showOverlay) return;

    const updatePositions = () => {
      const className = 'shadow-overlay-tag';
      // Clear existing first
      document.querySelectorAll(`.${className}`).forEach((el) => el.remove());

      const inputs = document.querySelectorAll('input[name], select[name], textarea[name]');
      inputs.forEach((input) => {
        const rect = input.getBoundingClientRect();
        if (rect.top === 0 && rect.left === 0) return; // Hidden elements

        const tag = document.createElement('div');
        tag.className = className;
        tag.innerText = input.getAttribute('name');
        tag.style.position = 'fixed';
        // Position it slightly above the input, taking scrolling into account
        tag.style.top = `${rect.top - 12}px`;
        tag.style.left = `${rect.left + 4}px`;
        tag.style.background = '#0d9488';
        tag.style.color = 'white';
        tag.style.fontSize = '9px';
        tag.style.fontWeight = 'bold';
        tag.style.padding = '1px 4px';
        tag.style.borderRadius = '3px';
        tag.style.zIndex = '10000';
        tag.style.pointerEvents = 'none';
        tag.style.fontFamily = 'monospace';
        tag.style.boxShadow = '0 1px 2px rgba(0,0,0,0.2)';
        document.body.appendChild(tag);
      });
    };

    // Initial positioning
    updatePositions();

    // Re-position on layout changes
    window.addEventListener('scroll', updatePositions, true);
    window.addEventListener('resize', updatePositions);

    return () => {
      window.removeEventListener('scroll', updatePositions, true);
      window.removeEventListener('resize', updatePositions);
      document.querySelectorAll('.shadow-overlay-tag').forEach((el) => el.remove());
    };
  }, [showOverlay, isOpen]);

  // Inject Highlight styles
  React.useEffect(() => {
    const id = 'shadow-overlay-styles';
    if (showOverlay) {
      if (!document.getElementById(id)) {
        const style = document.createElement('style');
        style.id = id;
        style.innerHTML = `
          input[name], select[name], textarea[name] {
            outline: ${showOverlay ? '2px solid rgba(13, 148, 136, 0.5)' : 'none'} !important;
            outline-offset: 1px;
          }
        `;
        document.head.appendChild(style);
      }
    } else {
      document.getElementById(id)?.remove();
    }
  }, [showOverlay]);

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col items-end">
      {isOpen && (
        <div className="bg-white border-2 border-teal-600 rounded-lg shadow-2xl p-4 mb-2 w-64 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-teal-800 text-sm">Shadow Autofill (Dev)</h3>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-red-500">
              ×
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-[10px] uppercase text-gray-500 font-bold">Role: {currentRole}</p>
              <div className="flex gap-1">
                <button
                  onClick={() => setShowOverlay(!showOverlay)}
                  className={`p-1 rounded text-[10px] border ${showOverlay ? 'bg-teal-600 text-white border-teal-700' : 'bg-gray-50 text-gray-600 border-gray-200'}`}
                  title="Toggle Field Names Overlay"
                >
                  🏷️
                </button>
                <button
                  onClick={() => setShowInspector(!showInspector)}
                  className={`p-1 rounded text-[10px] border ${showInspector ? 'bg-teal-600 text-white border-teal-700' : 'bg-gray-50 text-gray-600 border-gray-200'}`}
                  title="Toggle Payload Inspector"
                >
                  🔍
                </button>
              </div>
            </div>

            {showInspector && (
              <div className="bg-gray-900 rounded p-2 overflow-x-auto max-h-40 scrollbar-thin scrollbar-thumb-gray-700">
                <pre className="text-[9px] text-green-400 font-mono">
                  {JSON.stringify(formData, null, 2)}
                </pre>
              </div>
            )}

            {/* Random & Special Fill Tools */}
            <div className="flex gap-2">
              <button
                onClick={() => handleRandom(false)}
                disabled={isGenerating}
                className="flex-1 text-center p-2 text-[10px] bg-violet-50 hover:bg-violet-100 border border-violet-300 rounded transition-colors flex flex-col items-center disabled:opacity-50"
              >
                <span className="text-sm">🎲</span>
                <span className="font-bold text-violet-700">Random</span>
              </button>
              <button
                onClick={() => handleRandom(true)}
                disabled={isGenerating}
                className="flex-1 text-center p-2 text-[10px] bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded transition-colors flex flex-col items-center disabled:opacity-50"
                title="Fill only empty fields"
              >
                <span className="text-sm">🧩</span>
                <span className="font-bold text-blue-700">Patch</span>
              </button>
              <button
                onClick={handleStress}
                disabled={isGenerating}
                className="flex-1 text-center p-2 text-[10px] bg-orange-50 hover:bg-orange-100 border border-orange-300 rounded transition-colors flex flex-col items-center disabled:opacity-50"
                title="Fill with edge-case stress data"
              >
                <span className="text-sm">⚠️</span>
                <span className="font-bold text-orange-700">Stress</span>
              </button>
            </div>

            <div className="border-t border-gray-100 my-1" />

            {/* Data Pipeline Tools */}
            <p className="text-[10px] uppercase text-gray-400 font-bold">Data Pipeline</p>
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="flex-1 p-1.5 text-[10px] bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded flex items-center justify-center gap-1 text-gray-700 font-semibold"
              >
                <span>📋</span> Export
              </button>
              <button
                onClick={handleImport}
                className="flex-1 p-1.5 text-[10px] bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded flex items-center justify-center gap-1 text-gray-700 font-semibold"
              >
                <span>📥</span> Import
              </button>
              <button
                onClick={handleReset}
                className="flex-1 p-1.5 text-[10px] bg-red-50 hover:bg-red-100 border border-red-200 rounded flex items-center justify-center gap-1 text-red-700 font-semibold"
              >
                <span>🧹</span> Reset
              </button>
            </div>

            <div className="border-t border-gray-100 my-1" />
            <p className="text-[10px] uppercase text-gray-400 font-bold">Presets</p>

            {availablePersonas.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleFill(idx)}
                className="w-full text-left p-2 text-xs bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded transition-colors flex flex-col"
              >
                <span className="font-bold text-teal-700">{p.name}</span>
                <span className="text-[10px] text-gray-600 truncate">
                  {p.entity_name || p.companyName || p.address?.city || p.city}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-3 pt-2 border-t border-gray-100">
            <p className="text-[9px] text-gray-400 italic">
              This panel is only visible to whitelisted testers in DEV mode.
            </p>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 w-12 bg-teal-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-teal-700 hover:scale-110 transition-all active:scale-95"
        title="Open Dev Autofill"
      >
        <span className="text-xl">⚡</span>
      </button>
    </div>
  );
};

export default AutofillPanel;
