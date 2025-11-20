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
        className={`group transition-all duration-300 cursor-pointer border-2 rounded-lg ${
          isActive
            ? 'border-primary shadow-lg'
            : 'hover:border-primary hover:shadow-md border-gray-200'
        }`}
        onClick={onToggleActive} // Changed to onToggleActive
      >
        <div className="p-6 xl:p-4 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div
                className={`p-1 rounded-lg ${
                  isActive
                    ? 'bg-primary border-2 border-white'
                    : 'bg-primary/10 border-2 border-gray-400'
                } transition-colors duration-300`}
              >
                <Icon
                  name={icon}
                  className={`h-12 w-12 ${isActive ? 'text-white' : 'text-black'}`}
                />
              </div>
              <div>
                <h3 className="font-semibold md:text-lg text-gray-900 mb-1">{title}</h3>
                {masterDataDescription && (
                  <p className="text-sm text-gray-600">{masterDataDescription}</p>
                )}
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
              <Switch
                checked={isActive}
                onChange={handleToggle}
                disabled={showConfirm}
                size="medium"
                className={`ml-1 md:mr-1 transition-transform duration-200 ${
                  showConfirm ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
              {onEdit && (
                <button
                  onClick={() => onEdit(id, type, title, icon, masterDataDescription)}
                  className="text-primary hover:text-blue-700 focus:outline-none"
                  aria-label="Edit"
                >
                  <Icon name="Edit" className="h-8 w-8" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(id, type, title)}
                  className="text-red-500 hover:text-red-700 focus:outline-none"
                  aria-label="Delete"
                >
                  <Icon name="Delete" className="h-8 w-8" />
                </button>
              )}
            </div>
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
