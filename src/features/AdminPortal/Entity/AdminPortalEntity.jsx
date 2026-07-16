import React, { useState, useEffect } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import {
  useGetEntityQuery,
  useApproveRejectEntityMutation,
  useDeleteEntityMutation,
  useRestoreEntityMutation,
} from '@services/adminApi';
import { useDownloadEntityQRCodeMutation } from '@services/entityManagerApi';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toastService from '../../../utils/toastService';
import Modal from '../../../components/Modal';
import Icon from '../../../components/Icon/Icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
import { downloadBase64File } from '../../../utils/helperFunctions';

function AdminPortalEntity() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(''); // New debounced state
  const [page, setPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [entityToDeleteId, setEntityToDeleteId] = useState(null);
  const [entityToRestoreId, setEntityToRestoreId] = useState(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [onlyDeleted, setOnlyDeleted] = useState(false);
  const [selectedEntityForStatusChange, setSelectedEntityForStatusChange] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [approveRejectEntity] = useApproveRejectEntityMutation();
  const [deleteEntity] = useDeleteEntityMutation();
  const [restoreEntity] = useRestoreEntityMutation();
  const [downloadEntityQRCode] = useDownloadEntityQRCodeMutation();

  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [menuRow, setMenuRow] = useState(null);
  const isMenuOpen = Boolean(menuAnchorEl);

  const itemsPerPage = 10;

  // Debounce effect
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500); // 500ms delay

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  const {
    data: entityData,
    isLoading,
    refetch,
  } = useGetEntityQuery({
    page,
    limit: itemsPerPage,
    fromDate,
    toDate,
    entity_name: debouncedSearch, // Use debounced search value
    audit_status: status,
    includeDeleted: includeDeleted ? 'true' : 'false',
    onlyDeleted: onlyDeleted ? 'true' : 'false',
  });

  const entityStatusData = entityData || [];
  const totalCount = entityData?.pagination?.total || 0;

  if (isLoading) return <Loading />;

  const openActionsMenu = (row, event) => {
    setMenuAnchorEl(event?.currentTarget || event?.target || null);
    setMenuRow(row);
  };

  const closeActionsMenu = () => {
    setMenuAnchorEl(null);
    setMenuRow(null);
  };

  const handleDownloadQRCode = async (entityId, entityName) => {
    const toastId = toastService.loading('Generating QR Code...');
    try {
      const blob = await downloadEntityQRCode(entityId).unwrap();
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64data = reader.result;
        downloadBase64File(
          base64data,
          `qr-code-${entityName.replace(/\s+/g, '-').toLowerCase()}.png`,
        );
        toastService.update(toastId, {
          render: 'QR Code downloaded successfully!',
          type: 'success',
          isLoading: false,
          autoClose: 3000,
        });
      };
    } catch (err) {
      toastService.update(toastId, {
        render: 'Failed to download QR Code.',
        type: 'error',
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const handleApproveReject = (entityId, currentStatus) => {
    setSelectedEntityForStatusChange(entityId);
    setNewStatus(currentStatus); // Pre-fill with current status
    setShowStatusModal(true);
  };

  const handleStatusChangeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEntityForStatusChange || !newStatus) {
      toastService.error('Please select a status.');
      return;
    }

    const toastId = toastService.loading('Updating status...');
    try {
      await approveRejectEntity({
        entityId: selectedEntityForStatusChange,
        status: newStatus,
      }).unwrap();
      toastService.update(toastId, {
        render: 'Entity status updated successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
      setShowStatusModal(false);
      setSelectedEntityForStatusChange(null);
      setNewStatus('');
      refetch();
    } catch (err) {
      toastService.update(toastId, {
        render: err?.data?.message || 'Failed to update entity status.',
        type: 'error',
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const handleDeleteEntity = (entityId) => {
    setEntityToDeleteId(entityId);
    setShowDeleteModal(true);
  };

  const handleRestoreEntity = (entityId) => {
    setEntityToRestoreId(entityId);
    setShowRestoreModal(true);
  };

  const handleConfirmDelete = async () => {
    const toastId = toastService.loading('Deleting entity...');
    try {
      await deleteEntity(entityToDeleteId).unwrap();
      toastService.update(toastId, {
        render: 'Entity deleted successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
      setShowDeleteModal(false);
      setEntityToDeleteId(null);
      refetch(); // Re-fetch entities after successful deletion
    } catch (err) {
      toastService.update(toastId, {
        render: err?.data?.message || 'Failed to delete entity.',
        type: 'error',
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const handleConfirmRestore = async () => {
    const toastId = toastService.loading('Restoring entity...');
    try {
      await restoreEntity(entityToRestoreId).unwrap();
      toastService.update(toastId, {
        render: 'Entity restored successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });
      setShowRestoreModal(false);
      setEntityToRestoreId(null);
      refetch();
    } catch (err) {
      toastService.update(toastId, {
        render: err?.data?.message || 'Failed to restore entity.',
        type: 'error',
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const columns = [
    { label: 'Entity Name', field: 'name' },
    { label: 'Email', field: 'email' },
    { label: 'Contact NO.', field: 'contact_no' },
    {
      label: 'Credits',
      field: 'walletBalance',
      render: (walletBalance) => (
        <span className="font-semibold px-3 text-green-600">₹{(walletBalance ?? 0) / 100}</span>
      ),
    },
    {
      label: 'Audit Status',
      field: 'audit_status',
      render: (audit_status, row) => {
        let colorClass = '';
        if (row.isDeleted) {
          return <span className="font-bold px-3 text-red-600">Deleted</span>;
        }
        switch (audit_status) {
          case 'Approved':
            colorClass = 'text-green-600';
            break;
          case 'Rejected':
            colorClass = 'text-red-600';
            break;
          case 'Pending':
            colorClass = 'text-yellow-600';
            break;
          default:
            colorClass = 'text-gray-600';
        }
        return <span className={`font-bold px-3 ${colorClass}`}>{audit_status}</span>;
      },
    },
  ];

  const actions = [
    {
      icon: (
        <button
          type="button"
          aria-label="more actions"
          className="flex items-center justify-center rounded-full hover:bg-[var(--bg-hover)]"
        >
          <Icon name="MoreOptions" className="w-10 h-10" />
        </button>
      ),
      onClick: (row, event) => openActionsMenu(row, event),
      tooltip: 'More',
    },
  ];

  const statusOptions = [
    { value: 'Approved', label: 'Approved' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'Pending', label: 'Pending' },
  ];

  const filters = [
    {
      type: 'date',
      value: fromDate || '',
      onChange: (val) => setFromDate(val),
      placeholder: 'From',
    },
    {
      type: 'date',
      value: toDate || '',
      onChange: (val) => setToDate(val),
      placeholder: 'To',
    },
    {
      type: 'select',
      value: status || '',
      onChange: setStatus,
      placeholder: 'Filter by Status',
      options: statusOptions,
    },
    {
      type: 'text',
      value: search,
      onChange: setSearchValue,
      placeholder: 'Search by Name',
    },
    {
      type: 'checkbox',
      label: 'Include Deleted',
      value: includeDeleted,
      onChange: (val) => {
        setIncludeDeleted(val);
        if (!val) setOnlyDeleted(false);
      },
    },
    {
      type: 'checkbox',
      label: 'Only Deleted',
      value: onlyDeleted,
      onChange: (val) => {
        setOnlyDeleted(val);
        if (val) setIncludeDeleted(true);
      },
    },
  ];
  const handleResetFilters = () => {
    setFromDate(null);
    setToDate(null);
    setStatus(null);
    setSearchValue('');
    setIncludeDeleted(false);
    setOnlyDeleted(false);
  };

  return (
    <div className="w-full">
      <AdminPortalHeader title="Entities" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6 lg:px-4 lg:py-4">
        <DataTable
          columns={columns}
          data={entityStatusData.data}
          keyField="_id"
          filters={filters}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={totalCount}
          onPageChange={(newPage) => setPage(newPage)}
          actions={actions}
          onResetFilters={handleResetFilters}
        />
      </div>

      {isMenuOpen && (
        <div  className="fixed inset-0 z-40 cursor-pointer" onClick={closeActionsMenu}>
          <div 
            className="absolute z-50 w-48 rounded-md bg-white shadow-lg border cursor-pointer"
            style={{
              top: menuAnchorEl?.getBoundingClientRect().bottom + window.scrollY,
              left: menuAnchorEl?.getBoundingClientRect().right - 192 + window.scrollX,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {!menuRow?.isDeleted ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (menuRow?._id) navigate(`/admin/entities/${menuRow._id}`);
                    closeActionsMenu();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-1 text-sm hover:bg-[var(--bg-hover)]"
                >
                  <Icon name="EyeVisible" className="w-10 h-10" />
                  <span>View Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (menuRow?._id) handleDownloadQRCode(menuRow._id, menuRow.name);
                    closeActionsMenu();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-1 text-sm hover:bg-[var(--bg-hover)]"
                >
                  <Icon name="Download" className="w-10 h-10" />
                  <span>Download QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (menuRow?._id) handleApproveReject(menuRow._id, menuRow.audit_status);
                    closeActionsMenu();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-1 text-sm hover:bg-[var(--bg-hover)]"
                >
                  <Icon name="Edit" className="w-10 h-10" />
                  <span>Change Status</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (menuRow?._id) handleDeleteEntity(menuRow._id);
                    closeActionsMenu();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-1 text-sm hover:bg-[var(--bg-hover)] text-red-500"
                >
                  <Icon name="Delete" className="w-10 h-10" />
                  <span>Delete</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (menuRow?._id) handleRestoreEntity(menuRow._id);
                  closeActionsMenu();
                }}
                className="w-full flex items-center gap-3 px-4 py-1 text-sm hover:bg-[var(--bg-hover)] text-green-600"
              >
                <Icon name="Refresh" className="w-10 h-10" />
                <span>Restore</span>
              </button>
            )}
          </div>
        </div>
      )}

      {showStatusModal && (
        <Modal onClose={() => setShowStatusModal(false)}>
          <div className="px-4 py-0 ">
            <h2 className="text-lg font-semibold mb-4">Change Entity Status</h2>
            <form onSubmit={handleStatusChangeSubmit}>
              <div className="mb-4">
                <label htmlFor="newStatus" className="block text-gray-600 text-sm font-bold mb-2">
                  Select New Status:
                </label>
                <Select
                  variant="modern"
                  value={newStatus || ''}
                  onValueChange={(val) => setNewStatus(val)}
                >
                  <SelectTrigger className="bg-white shadow border rounded w-full py-2 px-3 text-gray-600 leading-tight focus:outline-none focus:shadow-outline">
                    <SelectValue placeholder="-- Select --" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="">-- Select --</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="bg-gray-50 hover:bg-[var(--bg-hover)] text-red-500 border border-[var(--color-red)]  py-1 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0d9488] text-white py-1 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  Update Status
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}

      {showRestoreModal && (
        <Modal onClose={() => setShowRestoreModal(false)}>
          <div className="w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4">
              <h2 className="text-xl font-semibold black-text">Restore Entity</h2>
            </div>

            <div className="px-6 text-base text-gray">
              Are you sure you want to restore this entity?
            </div>

            <div className="flex justify-end gap-3  py-2 mt-3">
              <button
                type="button"
                onClick={() => setShowRestoreModal(false)}
                className="rounded-md border border-gray-300 px-4 py-1 text-base hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="rounded-md bg-green-600 text-white px-4 py-1 text-base hover:bg-green-700"
              >
                Restore
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showDeleteModal && (
        <Modal onClose={() => setShowDeleteModal(false)}>
          <div className="w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4">
              <h2 className="text-xl font-semibold text-black">Delete Entity</h2>
            </div>

            <div className="px-6 text-base text-gray-600">
              Are you sure you want to delete this entity? This action cannot be undone.
            </div>

            <div className="flex justify-end gap-3 py-2 mt-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="rounded-md border border-[var(--color-red)] px-4 py-1 text-base text-red-500 hover:bg-red-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-md bg-[#0d9488] text-white px-4 py-1 text-base"
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default AdminPortalEntity;
