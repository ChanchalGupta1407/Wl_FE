import React, { useState, useEffect } from 'react';
import toastService from '../../../utils/toastService';

const AddressEditModal = ({ isOpen, onClose, onSave, initialAddress }) => {
  const [addressFields, setAddressFields] = useState(initialAddress);

  useEffect(() => {
    setAddressFields(initialAddress);
  }, [initialAddress]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddressFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = () => {
    // Basic validation
    if (
      !addressFields.street ||
      !addressFields.city ||
      !addressFields.state ||
      !addressFields.pincode ||
      !addressFields.country
    ) {
      toastService.error('All address fields are required.');
      return;
    }

    // Re-generate formattedAddress before saving
    const addressComponents = [
      addressFields.street,
      addressFields.city,
      addressFields.state,
      addressFields.pincode,
      addressFields.country,
    ].filter(Boolean);
    const newFormattedAddress = addressComponents.join(', ');

    onSave({
      ...addressFields,
      formattedAddress: newFormattedAddress,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 px-6 md:px-0 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 relative max-h-[90vh] overflow-y-auto border-t-4 border-primary">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-[var(--color-red)] text-2xl"
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold mb-6 text-[#0d9488] text-center">Edit Address</h2>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600">Street</label>
            <input
              type="text"
              name="street"
              value={addressFields.street || ''}
              onChange={handleChange}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">City</label>
            <input
              type="text"
              name="city"
              value={addressFields.city || ''}
              onChange={handleChange}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">State</label>
            <input
              type="text"
              name="state"
              value={addressFields.state || ''}
              onChange={handleChange}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Pincode</label>
            <input
              type="text"
              name="pincode"
              value={addressFields.pincode || ''}
              onChange={handleChange}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Country</label>
            <input
              type="text"
              name="country"
              value={addressFields.country || ''}
              onChange={handleChange}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
            />
          </div>
        </div>

        <div className="flex justify-end mt-8 space-x-4">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-light-gray text-gray-600 border border-gra hover:bg-[var(--bg-light-gray)] transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-lg bg-[#0d9488] font-semibold shadow-md hover:shadow-lg transition"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddressEditModal;
