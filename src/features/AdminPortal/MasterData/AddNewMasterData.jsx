import { useRef, useState } from 'react';
import { useCreateMasterDataMutation } from '@services/adminApi';
import Select from 'react-select';
import IconSelector from '../../../components/IconSelector'; // Import the new IconSelector

export default function AddNewMasterData({ type, onClose, refetchAllMasterData }) {
  const [createMasterData] = useCreateMasterDataMutation();
  const [status, setStatus] = useState(null);
  const [selectedIcon, setSelectedIcon] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const formValues = Object.fromEntries(formData.entries());

    const data = {
      type: type === 'amenityType' ? 'Amenity' : type === 'spaceType' ? 'SpaceType' : 'Highlight',
      value: formValues.title, // Use title as value
      description: formValues.description,
      isActive: status === 'ACCEPTED',
      icon: selectedIcon || '', // Use selectedIcon directly for the icon field
    };

    try {
      await createMasterData(data).unwrap();
      refetchAllMasterData();
      onClose();
    } catch (error) {
      console.error(`Error adding ${type}:`, error);
    }
  };

  const statusOptions = [
    { value: 'PENDING', label: 'PENDING', color: '#FBBF24' },
    { value: 'ACCEPTED', label: 'ACCEPTED', color: '#22C55E' },
    { value: 'REJECTED', label: 'REJECTED', color: '#EF4444' },
  ];

  const customStyles = {
    option: (provided, state) => ({
      ...provided,
      color: state.data.color || '#374151',
      backgroundColor: state.isFocused ? '#E5E7EB' : '#FFFFFF',
    }),
    control: (provided) => ({
      ...provided,
      backgroundColor: '#f1f2f5',
      border: '1px solid rgb(75 85 99)',
    }),
    singleValue: (provided, state) => ({
      ...provided,
      color: state.data.color || '#374151',
    }),
  };

  return (
    <div className="lg:grid gap-6 px-2 py-4 md:py-2 md:px-6 h-full w-full">
      <form className="" onSubmit={handleSubmit}>
        <h2 className="text-lg lg:text-xl text-center font-bold">
          Add New {type === 'highlightType' ? 'Key Highlight' : type}
        </h2>

        <div className="flex flex-col">
          <label htmlFor="title" className="md:font-semibold">
            {type === 'highlightType' ? 'HIGHLIGHT NAME' : 'TITLE'}
          </label>
          <input
            id="title"
            type="text"
            name="title"
            placeholder={`e.g. ${type === 'highlightType' ? 'Free WiFi' : `${type} Title`}`}
            className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100"
            required
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="description" className="md:font-semibold">
            DESCRIPTION
          </label>
          <input
            id="description"
            type="text"
            name="description"
            placeholder={`e.g. ${type} Description`}
            className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100"
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="status" className="md:font-semibold">
            STATUS
          </label>
          <Select
            id="status"
            name="status"
            options={statusOptions}
            styles={customStyles}
            placeholder="Choose Status"
            onChange={(selectedOption) => setStatus(selectedOption?.value)}
          />
        </div>

        {(type === 'amenityType' || type === 'spaceType') && (
          <div className="flex flex-col">
            <label htmlFor="icon" className="md:font-semibold">
              SELECT ICON
            </label>
            <IconSelector selectedIcon={selectedIcon} setSelectedIcon={setSelectedIcon} />
          </div>
        )}

        <div className="flex justify-center gap-4 mt-4">
          <button
            type="button"
            className="px-4 py-2 bg-gray-500 text-white rounded-md"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="px-6 py-2 button rounded-lg">
            Add
          </button>
        </div>
      </form>
    </div>
  );
}
