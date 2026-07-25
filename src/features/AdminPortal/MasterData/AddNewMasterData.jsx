import { useEffect, useState } from 'react';
import { useCreateMasterDataMutation, useUpdateMasterDataMutation } from '@services/adminApi';
import IconSelector from '../../../components/IconSelector';
import Button from '../../../components/common/Button';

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
    <div className="lg:grid gap-6 px-2 py-4 md:py-2 md:px-0 h-full w-full">
      <form className="px-4 space-y-4" onSubmit={handleSubmit}>
        <h2 className="text-lg lg:text-xl text-center font-bold text-slate-800">
          {editingMasterData ? 'Edit' : 'Add New'}{' '}
          {type === 'highlightType' || type === 'Highlight' || type === 'highlight' ? 'Key Highlight' : type}
        </h2>

        <div className="flex flex-col">
          <label htmlFor="title" className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            {type === 'highlightType' || type === 'Highlight' || type === 'highlight' ? 'HIGHLIGHT NAME' : 'TITLE'}
          </label>
          <input
            id="title"
            type="text"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`e.g. ${type === 'highlightType' || type === 'Highlight' || type === 'highlight' ? 'Free WiFi' : `${type} Title`}`}
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm"
            required
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="description" className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
            DESCRIPTION
          </label>
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`e.g. ${type} Description`}
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-4 focus:ring-[#20B08E]/10 focus:border-[#20B08E] transition-all shadow-sm resize-none"
            rows={4}
          ></textarea>
        </div>

        {(type === 'Amenity' || type === 'SpaceType') && (
          <div className="flex flex-col">
            <label htmlFor="icon" className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              SELECT ICON
            </label>
            <IconSelector selectedIcon={selectedIcon} setSelectedIcon={setSelectedIcon} />
          </div>
        )}

        <div className="flex justify-end gap-3 mt-6 pt-2">
          <Button
            type="button"
            className="px-5 py-2.5 bg-white text-[#20B08E] border border-[#20B08E] rounded-2xl font-bold hover:bg-[#20B08E]/5 transition-all text-xs uppercase tracking-wider"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" className="px-6 py-2.5 bg-[#20B08E] text-white rounded-2xl font-bold shadow-md hover:bg-[#1a9a7d] transition-all text-xs uppercase tracking-wider">
            {editingMasterData ? 'Update' : 'Add'}
          </Button>
        </div>
      </form>
    </div>
  );
}
