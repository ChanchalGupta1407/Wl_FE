import { useEffect, useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  useGetTablesForEntityQuery,
  useSaveTablesMutation,
  useEditTableMutation,
  useDeleteTableMutation,
  useGetEntityProfileQuery,
} from '@/store/services/entityManagerApi';
import Loading from '../../../components/Loading';
import DashboardHeader from '../../../components/DashboardHeader';
import ConfirmationModal from '../../../components/ConfirmationModal';
import toastService from '../../../utils/toastService';
import { useNavigate } from 'react-router-dom';
import TableCard from './TableCard';
import TableStats from './TableStats';
import AddTableModal from './AddTableModal';

export function TableDemo() {
  const currentUser = useSelector((state) => state.auth.user);
  const entityId = currentUser?.entity_id;
  const navigate = useNavigate();

  const {
    data: tableData,
    refetch,
    isLoading,
    error,
  } = useGetTablesForEntityQuery(entityId, { skip: !entityId });

  const { data: entityProfile } = useGetEntityProfileQuery(entityId, { skip: !entityId });

  const approvedZones = useMemo(() => {
    const profileData = entityProfile?.data?.data || entityProfile?.data || {};
    return (profileData?.spacetypes || [])
      .filter((st) => st.status === 'Approved' && st._id)
      .map((st) => ({
        id: st._id,
        name: st.value || st.name || 'Unknown Zone',
      }));
  }, [entityProfile]);

  const [saveTables] = useSaveTablesMutation();
  const [editTable] = useEditTableMutation();
  const [deleteTable] = useDeleteTableMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, table: null });
  const [toggleModal, setToggleModal] = useState({ isOpen: false, table: null, newState: null });
  const [isSaving, setIsSaving] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [loadingTableIds, setLoadingTableIds] = useState(new Set());

  const tableList = useMemo(() => tableData?.data || [], [tableData?.data]);

  useEffect(() => {
    if (error) toastService.error('Failed to load tables');
  }, [error]);

  // Filtered tables
  const filteredTables = useMemo(() => {
    return tableList.filter((table) => {
      const matchesSearch =
        !searchQuery ||
        table.table_no?.toLowerCase().includes(searchQuery.toLowerCase());

      const tableZoneId = table.spaceType?._id || table.spaceType || '';
      const matchesZone = zoneFilter === 'all' || tableZoneId === zoneFilter;

      const isAvailable = table.isAvailable !== false;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'available' && isAvailable) ||
        (statusFilter === 'disabled' && !isAvailable);

      return matchesSearch && matchesZone && matchesStatus;
    });
  }, [tableList, searchQuery, zoneFilter, statusFilter]);

  // Group tables by zone
  const groupedTables = useMemo(() => {
    const groups = {};
    const noZone = { id: 'no-zone', name: 'Unassigned', tables: [] };

    filteredTables.forEach((table) => {
      const zoneId = table.spaceType?._id || table.spaceType || '';
      if (!zoneId) {
        noZone.tables.push(table);
      } else {
        if (!groups[zoneId]) {
          const zone = approvedZones.find((z) => z.id === zoneId);
          groups[zoneId] = {
            id: zoneId,
            name: zone?.name || 'Unknown Zone',
            tables: [],
          };
        }
        groups[zoneId].tables.push(table);
      }
    });

    const result = Object.values(groups);
    if (noZone.tables.length > 0) result.push(noZone);
    return result;
  }, [filteredTables, approvedZones]);

  const getZoneName = (table) => {
    const zoneId = table.spaceType?._id || table.spaceType || '';
    return approvedZones.find((z) => z.id === zoneId)?.name || '—';
  };

  // Handle save (new or edit)
  const handleSaveTable = async (tableForm) => {
    setIsSaving(true);
    try {
      if (tableForm._id) {
        // Edit existing
        await editTable({
          id: tableForm._id,
          table_no: tableForm.table_no,
          occupancy: tableForm.occupancy,
          spaceType: tableForm.spaceType || null,
          description: tableForm.description || '',
          price: tableForm.price || 0,
        }).unwrap();
        toastService.success('Table updated successfully!');
      } else {
        // Check duplicates
        const existingNos = new Set(tableList.map((t) => String(t.table_no)));
        if (existingNos.has(String(tableForm.table_no))) {
          toastService.error('A table with this number already exists.');
          setIsSaving(false);
          return;
        }

        await saveTables({
          tables: [
            {
              table_no: tableForm.table_no,
              occupancy: tableForm.occupancy,
              spaceType: tableForm.spaceType || null,
              description: tableForm.description || '',
              price: tableForm.price || 0,
            },
          ],
          entity_id: entityId,
        }).unwrap();
        toastService.success('Table added successfully!');
      }

      setShowAddModal(false);
      setEditingTable(null);
      refetch();

      if (currentUser?.isNewUser) {
        navigate('/entity-manager/amenity');
      }
    } catch (err) {
      const errorMessage = err?.data?.message || 'Failed to save table.';
      toastService.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    const table = deleteModal.table;
    if (!table?._id) return;
    try {
      await deleteTable(table._id).unwrap();
      toastService.success('Table deleted successfully');
      refetch();
    } catch {
      toastService.error('Failed to delete table');
    } finally {
      setDeleteModal({ isOpen: false, table: null });
    }
  };

  // Toggle availability — prompt confirmation first
  const handleToggleAvailability = (table, newState) => {
    setToggleModal({ isOpen: true, table, newState });
  };

  const handleToggleConfirm = async () => {
    const { table, newState } = toggleModal;
    if (!table?._id) return;
    setToggleModal({ isOpen: false, table: null, newState: null });

    setLoadingTableIds((prev) => new Set(prev).add(table._id));
    try {
      await editTable({ id: table._id, isAvailable: newState }).unwrap();
      toastService.success(`Table ${table.table_no} ${newState ? 'enabled' : 'disabled'}`);
      refetch();
    } catch {
      toastService.error('Failed to update table status');
    } finally {
      setLoadingTableIds((prev) => {
        const next = new Set(prev);
        next.delete(table._id);
        return next;
      });
    }
  };

  // Bulk actions
  const handleSelectToggle = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredTables.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTables.map((t) => t._id)));
    }
  };

  const handleBulkToggle = async (enable) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setIsSaving(true);
    try {
      await Promise.all(
        ids.map((id) => editTable({ id, isAvailable: enable }).unwrap()),
      );
      toastService.success(`${ids.length} table${ids.length > 1 ? 's' : ''} ${enable ? 'enabled' : 'disabled'}`);
      setSelectedIds(new Set());
      refetch();
    } catch {
      toastService.error('Some tables failed to update');
    } finally {
      setIsSaving(false);
    }
  };

  const handleBulkDelete = () => {
    // Show confirmation for bulk delete — we'll reuse the delete modal with a special flag
    setDeleteModal({ isOpen: true, table: null, isBulk: true });
  };

  const handleDeleteConfirmBulk = async () => {
    const ids = Array.from(selectedIds);
    setIsSaving(true);
    try {
      await Promise.all(ids.map((id) => deleteTable(id).unwrap()));
      toastService.success(`${ids.length} table${ids.length > 1 ? 's' : ''} deleted`);
      setSelectedIds(new Set());
      setBulkMode(false);
      refetch();
    } catch {
      toastService.error('Some tables failed to delete');
    } finally {
      setIsSaving(false);
      setDeleteModal({ isOpen: false, table: null });
    }
  };

  if (isLoading) return <Loading />;

  return (
    <>
      <DashboardHeader title="Table Management" />

      <div className="w-full min-h-screen bg-gray-50 p-3 lg:p-5">
        <div className="max-w-[1400px] mx-auto">
          {/* Stats */}
          <div className="pt-3 md:pt-0">
            <TableStats tables={tableList} />
          </div>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
            {/* Search */}
            <div className="relative flex-1 min-w-0">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search tables..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/60 backdrop-blur-md border border-white/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/20 focus:border-[#0d9488] transition-all shadow-sm"
              />
            </div>

            {/* Zone Filter */}
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="px-4 py-2.5 text-sm bg-white/60 backdrop-blur-md border border-white/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/20 focus:border-[#0d9488] transition-all shadow-sm cursor-pointer appearance-none min-w-[140px]"
            >
              <option value="all">All Zones</option>
              {approvedZones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 text-sm bg-white/60 backdrop-blur-md border border-white/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d9488]/20 focus:border-[#0d9488] transition-all shadow-sm cursor-pointer appearance-none min-w-[140px]"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="disabled">Disabled</option>
            </select>

            {/* Bulk Select Toggle */}
            {tableList.length > 0 && (
              <button
                onClick={() => {
                  setBulkMode(!bulkMode);
                  setSelectedIds(new Set());
                }}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 whitespace-nowrap ${
                  bulkMode
                    ? 'text-[#0d9488] bg-[#0d9488]/10 border border-[#0d9488]/30'
                    : 'text-slate-600 bg-white/60 backdrop-blur-md border border-white/60 shadow-sm hover:bg-gray-100'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                {bulkMode ? 'Cancel' : 'Bulk Edit'}
              </button>
            )}

            {/* Add Button */}
            <button
              onClick={() => {
                setEditingTable(null);
                setShowAddModal(true);
              }}
              className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#20b08e] to-[#0d9488] rounded-xl shadow-lg shadow-[#0d9488]/20 hover:shadow-xl hover:shadow-[#0d9488]/30 transition-all duration-300 whitespace-nowrap"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Table
            </button>
          </div>

          {/* Bulk Action Bar */}
          {bulkMode && selectedIds.size > 0 && (
            <div className="flex items-center gap-3 mb-6 bg-white/80 backdrop-blur-xl border border-[#0d9488]/20 rounded-2xl p-4 shadow-lg shadow-slate-200/50 animate-fade-in-up">
              <div className="flex items-center gap-2 mr-auto">
                <input
                  type="checkbox"
                  checked={selectedIds.size === filteredTables.length}
                  onChange={handleSelectAll}
                  className="w-4 h-4 text-[#0d9488] rounded border-gray-300 focus:ring-[#0d9488] cursor-pointer"
                />
                <span className="text-sm font-semibold text-slate-700">
                  {selectedIds.size} of {filteredTables.length} selected
                </span>
              </div>

              <button
                onClick={() => handleBulkToggle(true)}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-green-700 bg-green-50 rounded-xl hover:bg-green-100 transition-colors disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Enable All
              </button>

              <button
                onClick={() => handleBulkToggle(false)}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-amber-700 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
                Disable All
              </button>

              <button
                onClick={handleBulkDelete}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          )}

          {/* Select All hint when in bulk mode but nothing selected */}
          {bulkMode && selectedIds.size === 0 && filteredTables.length > 0 && (
            <div className="flex items-center gap-3 mb-6 bg-[#0d9488]/5 border border-[#0d9488]/10 rounded-2xl p-4">
              <input
                type="checkbox"
                checked={false}
                onChange={handleSelectAll}
                className="w-4 h-4 text-[#0d9488] rounded border-gray-300 focus:ring-[#0d9488] cursor-pointer"
              />
              <span className="text-sm text-slate-500">Select tables to enable, disable, or delete in bulk</span>
            </div>
          )}

          {/* Content */}
          {filteredTables.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-gray-400">
              <svg className="w-20 h-20 mb-5 opacity-20" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
              </svg>
              <p className="text-lg font-semibold text-gray-500 mb-1">No tables found</p>
              <p className="text-sm text-gray-400 mb-6">
                {tableList.length === 0
                  ? 'Add your first table to get started.'
                  : 'Try adjusting your search or filters.'}
              </p>
              {tableList.length === 0 && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#20b08e] to-[#0d9488] rounded-xl shadow-lg shadow-[#0d9488]/20 transition-all duration-300"
                >
                  + Add Your First Table
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {groupedTables.map((group) => (
                <div key={group.id}>
                  {/* Zone Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-slate-500">
                      {group.name}
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {group.tables.length} {group.tables.length === 1 ? 'table' : 'tables'}
                    </span>
                    <div className="flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent" />
                  </div>

                  {/* Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {group.tables.map((table) => (
                      <TableCard
                        key={table._id}
                        table={table}
                        zoneName={getZoneName(table)}
                        onEdit={(t) => {
                          setEditingTable(t);
                          setShowAddModal(true);
                        }}
                        onDelete={(t) => setDeleteModal({ isOpen: true, table: t })}
                        onToggleAvailability={handleToggleAvailability}
                        isSelectable={bulkMode}
                        isSelected={selectedIds.has(table._id)}
                        onSelect={handleSelectToggle}
                        isLoading={loadingTableIds.has(table._id)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AddTableModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingTable(null);
        }}
        onSave={handleSaveTable}
        editTable={editingTable}
        approvedZones={approvedZones}
        isSaving={isSaving}
      />

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, table: null })}
        onConfirm={deleteModal.isBulk ? handleDeleteConfirmBulk : handleDeleteConfirm}
        text={
          deleteModal.isBulk
            ? `Are you sure you want to permanently delete ${selectedIds.size} table${selectedIds.size > 1 ? 's' : ''}? This cannot be undone.`
            : `Are you sure you want to delete table "${deleteModal.table?.table_no}"? This action cannot be undone and may affect existing bookings.`
        }
        confirmText="Delete"
      />

      {/* Toggle Availability Confirmation */}
      <ConfirmationModal
        isOpen={toggleModal.isOpen}
        onClose={() => setToggleModal({ isOpen: false, table: null, newState: null })}
        onConfirm={handleToggleConfirm}
        text={
          toggleModal.newState
            ? `Enable table "${toggleModal.table?.table_no}"? It will become available for bookings.`
            : `Disable table "${toggleModal.table?.table_no}"? It will be hidden from the booking flow and unavailable to customers.`
        }
        confirmText={toggleModal.newState ? 'Enable' : 'Disable'}
      />
    </>
  );
}
