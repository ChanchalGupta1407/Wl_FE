import { useEffect, useState } from 'react';
import { useCreateMasterDataMutation, useUpdateMasterDataMutation } from '@services/adminApi';
import Select from 'react-select';
import IconSelector from '../../../components/IconSelector'; // Import the new IconSelector

export default function AddNewMasterData({
  type,
  onClose,
  refetchAllMasterData,
  editingMasterData,
}) {
  const [createMasterData] = useCreateMasterDataMutation();
  const [updateMasterData] = useUpdateMasterDataMutation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(null);

  useEffect(() => {
    if (editingMasterData) {
      setTitle(editingMasterData.value);
      setDescription(editingMasterData.description);
      setSelectedIcon(editingMasterData.icon);
    } else {
      setTitle('');
      setDescription('');
      setSelectedIcon(null);
    }
  }, [editingMasterData]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const data = {
      type: type === 'highlight' ? 'Highlight' : type,
      value: title,
      description: description,
      isActive: true,
      icon: selectedIcon || '',
    };

    try {
      if (editingMasterData) {
        await updateMasterData({ id: editingMasterData._id, ...data }).unwrap();
      } else {
        await createMasterData(data).unwrap();
      }
      refetchAllMasterData();
      onClose();
    } catch (error) {
      console.error(`Error ${editingMasterData ? 'updating' : 'adding'} ${type}:`, error);
    }
  };

  return (
    <div className="lg:grid gap-6 px-2 py-4 md:py-2 md:px-6 h-full w-full">
      <form className="" onSubmit={handleSubmit}>
        <h2 className="text-lg lg:text-xl text-center font-bold">
          {editingMasterData ? 'Edit' : 'Add New'}{' '}
          {type === 'highlightType' ? 'Key Highlight' : type}
        </h2>

        <div className="flex flex-col">
          <label htmlFor="title" className="md:font-semibold">
            {type === 'highlightType' ? 'HIGHLIGHT NAME' : 'TITLE'}
          </label>
          <input
            id="title"
            type="text"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`e.g. ${type === 'highlightType' ? 'Free WiFi' : `${type} Title`}`}
            className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100"
            required
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="description" className="md:font-semibold">
            DESCRIPTION
          </label>
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`e.g. ${type} Description`}
            className="border border-gray-600 px-4 py-2 focus:outline-none bg-gray-100"
            rows={4}
          ></textarea>
        </div>

        {(type === 'Amenity' || type === 'SpaceType') && (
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
            {editingMasterData ? 'Update' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  );
}
