import React, { useState } from 'react';
import Switch from './Switch';
import ConfirmModal from './ConfirmModal';
import Icon from './Icon/Icon';

const AmenityAndSpaceCard = ({
  id,
  icon,
  title,
  onToggleActive, // Renamed from handleClickAmenityOrSpace
  isActive, // Renamed from selected
  onDelete,
  onEdit, // Add onEdit prop
  type,
  description: masterDataDescription, // Rename description to masterDataDescription to avoid conflict
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleToggle = () => {
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    onToggleActive(); // Changed to onToggleActive
    setShowConfirm(false);
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  const confirmationMessage = isActive
    ? 'Are you sure you want to deactivate this?'
    : 'Are you sure you want to activate this?';

  return (
    <>
      <div
        className={`group transition-all duration-300 cursor-pointer border-2 rounded-lg border-primary ${
          isActive ? 'border-primary shadow-lg' : 'hover:border-primary hover:shadow-md border-gray-100'
        }`}
        onClick={onToggleActive}
      >
        <div className="p-6 xl:py-2 xl:px-2 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start space-x-4">
            <div
              className={`p-0 rounded-lg ${
                isActive
                  ? 'bg-white border-2 border-primary  '
                  : 'bg-[#0d9488]/20 border-2 border-primary  '
              } transition-colors duration-300`}
            >
              <Icon name={icon} className={`h-14 w-16 ${isActive ? 'text-white' : 'text-black'}`} />
            </div>

            <div>
              <h3 className="font-semibold md:text-lg  mb-1">{title}</h3>
              {masterDataDescription && (
                <p className="text-sm text-gray-600">{masterDataDescription}</p>
              )}
            </div>
          </div>

          <div
            onClick={(e) = className="cursor-pointer"> e.stopPropagation()}
            className="flex items-center gap-2 justify-end mt-4"
          >
            <Switch
              checked={isActive}
              onChange={handleToggle}
              disabled={showConfirm}
              size="medium"
              className={`ml-1 md:mr-1 transition-transform duration-200 ${
                showConfirm ? 'opacity-500 cursor-not-allowed' : ''
              }`}
            />

            {onEdit && (
              <button
                onClick={() => onEdit(id, type, title, icon, masterDataDescription)}
                className="text-[#0d9488] transition-colors duration-200 hover:text-[#13c2b3] focus:outline-none"
                aria-label="Edit"
              >
                <Icon name="Edit" className="h-10 w-10" />
              </button>
            )}

            {onDelete && (
              <button
                onClick={() => onDelete(id, type, title)}
                className="text-red-500 hover:text-[var(--color-red)] focus:outline-none"
                aria-label="Delete"
              >
                <Icon name="Delete" className="h-10 w-10" />
              </button>
            )}
          </div>
        </div>
      </div>

      {showConfirm && (
        <ConfirmModal
          message={confirmationMessage}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
    </>
  );
};

export default AmenityAndSpaceCard;
