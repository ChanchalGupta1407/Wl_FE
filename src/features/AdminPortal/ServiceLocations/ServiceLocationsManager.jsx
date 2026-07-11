import React, { useState } from 'react';
import toastService from '../../../utils/toastService';
import { 
  useGetAllServiceLocationsQuery, 
  useAddServiceLocationMutation, 
  useUpdateServiceLocationStatusMutation, 
  useDeleteServiceLocationMutation 
} from '../../../store/services/masterDataApi';
import { FiCheck, FiX, FiTrash2, FiPlus, FiEdit2 } from 'react-icons/fi';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import LocationSelector from '../../../components/common/LocationSelector';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';

const ServiceLocationsManager = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteModalData, setDeleteModalData] = useState({ isOpen: false, locationId: null, locationName: '' });

  // New location state
  const [newCountry, setNewCountry] = useState('India');
  const [newState, setNewState] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newIsActive, setNewIsActive] = useState(true);

  // RTK Query hooks
  const { data: locationsResponse, isLoading: loading } = useGetAllServiceLocationsQuery();
  const [addServiceLocation] = useAddServiceLocationMutation();
  const [updateStatus] = useUpdateServiceLocationStatusMutation();
  const [deleteLocation] = useDeleteServiceLocationMutation();

  const locations = locationsResponse?.locations || [];

  const handleToggleStatus = async (id, isActive) => {
    try {
      await updateStatus({ id, isActive }).unwrap();
      toastService.success('Status updated');
    } catch (err) {
      toastService.error('Error updating status');
    }
  };

  const handleDeleteClick = (id, locationName) => {
    setDeleteModalData({ isOpen: true, locationId: id, locationName });
  };

  const handleConfirmDelete = async () => {
    const { locationId } = deleteModalData;
    if (!locationId) return;
    
    try {
      await deleteLocation(locationId).unwrap();
      toastService.success('Location deleted');
      setDeleteModalData({ isOpen: false, locationId: null, locationName: '' });
    } catch (err) {
      toastService.error('Error deleting location');
      setDeleteModalData({ isOpen: false, locationId: null, locationName: '' });
    }
  };

  const handleAddLocation = async (e) => {
    e.preventDefault();
    if (!newCountry || !newState || !newCity) {
      toastService.error('Please fill in all location fields');
      return;
    }
    try {
      await addServiceLocation({ country: newCountry, state: newState, city: newCity, isActive: newIsActive }).unwrap();
      toastService.success('Service location added');
      setShowAddModal(false);
      setNewState('');
      setNewCity('');
    } catch (err) {
      toastService.error(err.data?.message || 'Error adding location');
    }
  };

  return (
    <div className="w-full flex flex-col h-full bg-gray-50">
      <AdminPortalHeader title="Manage Service Locations" />
      <div className="p-6">
        <div className="flex justify-end items-center mb-6">
          <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          <FiPlus size={20} />
          Add Location
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">State</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center">Loading...</td>
              </tr>
            ) : locations.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center">No locations found.</td>
              </tr>
            ) : (
              locations.map((loc) => (
                <tr key={loc._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{loc.country}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{loc.state}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{loc.city}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleStatus(loc._id, !loc.isActive)}
                      className={`p-2 rounded-full ${loc.isActive ? 'text-green-600 bg-green-50' : 'text-gray-400 bg-gray-50'}`}
                      title={loc.isActive ? 'Mark Inactive' : 'Mark Active'}
                    >
                      {loc.isActive ? <FiCheck size={18} /> : <FiX size={18} />}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleDeleteClick(loc._id, loc.city)}
                      className="p-2 text-red-600 bg-red-50 rounded-full hover:bg-red-100"
                      title="Delete"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add New Location</h2>
            <form onSubmit={handleAddLocation}>
              <div className="mb-4">
                <LocationSelector
                  selectedCountry={newCountry}
                  selectedState={newState}
                  selectedCity={newCity}
                  onCountryChange={setNewCountry}
                  onStateChange={setNewState}
                  onCityChange={setNewCity}
                />
              </div>
              <div className="mb-6 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={newIsActive}
                  onChange={(e) => setNewIsActive(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded border-gray-300"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">
                  Active immediately? (Uncheck for "Coming Soon")
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700"
                >
                  Add Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmationModal
        isOpen={deleteModalData.isOpen}
        onClose={() => setDeleteModalData({ isOpen: false, locationId: null, locationName: '' })}
        onConfirm={handleConfirmDelete}
        itemType="service location"
        itemName={deleteModalData.locationName}
      />
      </div>
    </div>
  );
};

export default ServiceLocationsManager;
