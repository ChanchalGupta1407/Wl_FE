import React, { useState } from 'react';
import DataTable from '../../../components/DataTable';
import { useNavigate } from 'react-router-dom';
import { Visibility as VisibilityIcon } from '@mui/icons-material';
import { useGetPendingAuditsQuery } from '@services/adminApi';
import Loading from '../../../components/Loading';

function EntityAudits() {
  const [page, setPage] = useState(1);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [limit, setItemsPerPage] = useState(10);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearchValue] = useState('');

  const { data: entityData, isLoading } = useGetPendingAuditsQuery({
    page,
    limit,
    fromDate,
    toDate,
    search,
    status,
  });

  const allEntityAudits = entityData?.body || [];
  const totalCount = entityData?.total || 0;

  const transformedAudits = [];

  allEntityAudits.forEach((entity) => {
    // Add Amenity Audits
    entity.amenities.forEach((amenity) => {
      transformedAudits.push({
        _id: `${entity._id}-amenity-${amenity._id}`,
        entityId: entity._id,
        entityName: entity.name,
        auditType: 'Amenity',
        auditItemName: amenity.amenity ? amenity.amenity.value : 'N/A',
        auditStatus: amenity.status,
        createdAt: entity.createdAt,
      });
    });

    // Add SpaceType Audits
    entity.spacetypes.forEach((spacetype) => {
      transformedAudits.push({
        _id: `${entity._id}-spacetype-${spacetype._id}`,
        entityId: entity._id,
        entityName: entity.name,
        auditType: 'SpaceType',
        auditItemName: spacetype.spacetype ? spacetype.spacetype.value : 'N/A',
        auditStatus: spacetype.status,
        createdAt: entity.createdAt,
      });
    });

    // Add GST Audit
    if (entity.gst) {
      transformedAudits.push({
        _id: `${entity._id}-gst`,
        entityId: entity._id,
        entityName: entity.name,
        auditType: 'GST',
        auditItemName: 'GST Certificate',
        auditStatus: entity.gst.status,
        createdAt: entity.createdAt,
      });
    }
  });

  const entityAuditData = transformedAudits;

  const navigate = useNavigate();

  const columns = [
    { label: 'Entity Name', key: 'entityName' },
    { label: 'Audit Type', key: 'auditType' },
    { label: 'Audit Item', key: 'auditItemName' },
    {
      label: 'Submission Date',
      key: 'createdAt',
      render: (value) =>
        value
          ? new Intl.DateTimeFormat('en-US', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            }).format(new Date(value))
          : '-',
    },
    {
      label: 'AI Audit Report Status',
      key: 'auditStatus',
      render: (value) => {
        let classes = 'bg-gray-100 text-gray-800';

        if (value === 'Approved') {
          classes = 'bg-green-100 text-green-800';
        } else if (value === 'Rejected') {
          classes = 'bg-red-100 text-red-800';
        } else if (value === 'Pending') {
          classes = 'bg-yellow-100 text-yellow-800';
        }

        return (
          <span className={`px-2 py-1 rounded-full text-sm font-semibold ${classes}`}>
            {value || 'Pending'}
          </span>
        );
      },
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
      value: fromDate,
      onChange: setFromDate,
      placeholder: 'From',
    },
    {
      type: 'date',
      value: toDate,
      onChange: setToDate,
      placeholder: 'To',
    },
    {
      type: 'select',
      value: status,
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
  ];

  const actions = [
    {
      icon: <VisibilityIcon className="text-teal-600 hover:text-teal-800" />,
      onClick: (row) => navigate(`/admin/AuditDetail/${row.entityId}/${row.auditType}/${row._id}`),
    },
  ];

  return (
    <div className="w-full h-full min-h-screen">
      {isLoading ? (
        <Loading />
      ) : (
        <div className="lg:grid gap-6 px-2 py-4 md:p-6">
          <DataTable
            columns={columns}
            data={entityAuditData}
            keyField="_id"
            actions={actions}
            filters={filters}
            page={page}
            itemsPerPage={limit}
            totalCount={totalCount}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}

export default EntityAudits;
