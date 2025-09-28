import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import Switch from './Switch';
import ConfirmModal from './ConfirmModal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { MdDelete } from 'react-icons/md'; // Import delete icon
const allFontAwesomeIcons = Object.keys(fas)
  .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
  .map((key) => fas[key].iconName);

const AmenityAndSpaceCard = ({
  id,
  isAmenitiesOrSpace,
  icon,
  title,
  handleClickAmenityOrSpace,
  selected,
  status,
  isNew,
  onDelete,
  type,
}) => {
  const [tempChecked, setTempChecked] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingChecked, setPendingChecked] = useState(null);

  let fetchedAmenitiesOrSpaces = [];
  if (isAmenitiesOrSpace === 'amenities') {
    fetchedAmenitiesOrSpaces = useSelector((store) => store.entityData.user.amenities);
  } else if (isAmenitiesOrSpace === 'spaces') {
    fetchedAmenitiesOrSpaces = useSelector((store) => store.entityData.user.spaceTypes);
  }

  const handleToggle = () => {
    setPendingChecked(!selected);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    handleClickAmenityOrSpace();
    setTempChecked(pendingChecked);
    setShowConfirm(false);
  };

  const handleCancel = () => {
    setPendingChecked(null);
    setShowConfirm(false);
  };

  const confirmationMessage = pendingChecked
    ? 'Are you sure you want to activate this?'
    : 'Are you sure you want to deactivate this?';

  const DynamicIcon = icon ? allFontAwesomeIcons[icon] : null; // Get the icon component dynamically

  const description = isNew ? 'Newly added' : status ? `Status: ${status}` : 'Available option';

  return (
    <>
      <div
        className={`group transition-all duration-300 cursor-pointer border-2 rounded-lg ${
          selected
            ? 'border-primary shadow-lg'
            : 'hover:border-primary hover:shadow-md border-gray-200'
        }`}
        onClick={handleClickAmenityOrSpace}
      >
        <div className="p-6 xl:p-4 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div
                className={`p-3 rounded-lg ${
                  selected ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
                } transition-colors duration-300`}
              >
                {DynamicIcon && <DynamicIcon className="h-6 w-6" />}
              </div>
              <div>
                <h3 className="font-semibold md:text-lg text-gray-900 mb-1">{title}</h3>
                <p className="text-sm text-gray-600">{description}</p>
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
              <Switch
                checked={selected}
                onChange={handleToggle}
                disabled={showConfirm}
                size="medium"
                className={`ml-1 md:mr-1 transition-transform duration-200 ${
                  showConfirm ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
              {onDelete && (
                <button
                  onClick={() => onDelete(id, type)}
                  className="text-red-500 hover:text-red-700 focus:outline-none"
                  aria-label="Delete"
                >
                  <MdDelete className="h-5 w-5" />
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
