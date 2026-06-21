import React, { useState, useEffect } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';
import toastService from '../../../utils/toastService';
import ConfirmationModal from '../../../components/common/ConfirmationModal';
import { 
  useGetAgendaJobsQuery, 
  useGetAgendaStatsQuery, 
  useTriggerAgendaJobMutation, 
  useToggleAgendaJobMutation, 
  useCancelAgendaJobMutation 
} from '../../../store/services/adminApi';
import { MdInfoOutline } from 'react-icons/md';

const parseCron = (cronExp) => {
  if (!cronExp) return '';
  const map = {
    '0 0 * * *': 'Runs every day at midnight',
    '0 9 * * *': 'Runs every day at 9:00 AM',
    '0 10 * * 1': 'Runs every Monday at 10:00 AM',
    '0 0 1 * *': 'Runs on the 1st of every month at midnight',
    '0 * * * *': 'Runs every hour at minute 0',
    '*/5 * * * *': 'Runs every 5 minutes'
  };
  return map[cronExp] || 'Recurring schedule';
};

function AgendaManagement() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { data: statsData, refetch: refetchStats } = useGetAgendaStatsQuery();
  const { data: jobsData, isLoading, isFetching, refetch: refetchJobs } = useGetAgendaJobsQuery({
    page, limit, status: statusFilter, search: searchQuery
  });

  const [triggerJob] = useTriggerAgendaJobMutation();
  const [toggleJob] = useToggleAgendaJobMutation();
  const [cancelJob] = useCancelAgendaJobMutation();

  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: '', message: '', confirmButtonText: '', confirmButtonClass: '', action: () => {}
  });

  useEffect(() => {
    // Poll stats every 30 seconds
    const interval = setInterval(() => {
      refetchStats();
      refetchJobs();
    }, 30000);
    return () => clearInterval(interval);
  }, [refetchStats, refetchJobs]);

  const jobs = jobsData?.data || [];
  const totalCount = jobsData?.pagination?.total || 0;
  const stats = statsData?.data || { pending: 0, failed: 0, running: 0, completed: 0 };

  const confirmAction = (title, message, btnText, btnClass, actionFn) => {
    setModalContent({
      title, message, confirmButtonText: btnText, confirmButtonClass: btnClass,
      action: async () => {
        try {
          await actionFn();
        } catch (error) {
          toastService.error(error.data?.message || 'Action failed');
        } finally {
          setShowConfirmationModal(false);
        }
      }
    });
    setShowConfirmationModal(true);
  };

  const handleTrigger = (job) => {
    confirmAction('Run Job', `Are you sure you want to run "${job.name}" immediately?`, 'Run Now', 'bg-[#0d9488]', async () => {
      const res = await triggerJob({ jobName: job.name, data: job.data }).unwrap();
      toastService.success(res.message || 'Job queued');
    });
  };

  const handleToggle = (job) => {
    const isDisabling = !job.disabled;
    const actionText = isDisabling ? 'Disable' : 'Enable';
    confirmAction(`${actionText} Job`, `Are you sure you want to ${actionText.toLowerCase()} this recurring job?`, actionText, isDisabling ? 'bg-red-500' : 'bg-green-500', async () => {
      const res = await toggleJob({ jobId: job._id, disable: isDisabling }).unwrap();
      toastService.success(res.message);
    });
  };

  const handleCancel = (job) => {
    confirmAction('Cancel Job', `Are you sure you want to cancel this scheduled occurrence?`, 'Cancel Job', 'bg-red-500', async () => {
      const res = await cancelJob({ jobId: job._id }).unwrap();
      toastService.success(res.message);
    });
  };

  const renderStatus = (job) => {
    const badges = [];
    if (job.lockedAt) {
      badges.push(<span key="running" className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold mr-1">Running</span>);
    } else if (job.nextRunAt) {
      badges.push(<span key="scheduled" className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-semibold mr-1">Scheduled</span>);
    } else {
      badges.push(<span key="completed" className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold mr-1">Completed</span>);
    }

    if (job.failedAt) {
      const lastFinished = job.lastFinishedAt ? new Date(job.lastFinishedAt).getTime() : 0;
      const failed = new Date(job.failedAt).getTime();
      
      if (failed > lastFinished || !job.lastFinishedAt) {
        badges.push(<span key="failed" className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold">Failed</span>);
      } else {
        badges.push(<span key="past-failed" className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-semibold" title="Has a failed past run but succeeded recently">Past Failure</span>);
      }
    }
    return <div className="flex flex-wrap gap-1">{badges}</div>;
  };

  const columns = [
    { label: 'Job Name', field: 'name', render: (val, row) => (
      <div className="flex flex-col">
        <span className="font-semibold text-gray-800">{val}</span>
        {row.disabled && <span className="text-xs text-red-500 font-bold mt-1">DISABLED</span>}
      </div>
    ) },
    { label: 'Recurrence', field: 'type', render: (_, row) => (
      row.repeatInterval 
        ? <div className="flex items-center gap-1">
            <span className="text-purple-600 font-medium text-xs bg-purple-50 px-2 py-1 rounded">Recurring ({row.repeatInterval})</span>
            <div title={parseCron(row.repeatInterval)} className="text-gray-400 hover:text-gray-600 cursor-help">
              <MdInfoOutline size={16} />
            </div>
          </div>
        : <span className="text-gray-500 font-medium text-xs bg-gray-50 px-2 py-1 rounded border border-gray-100">One-off</span>
    ) },
    { label: 'Status', field: 'status', render: (_, row) => renderStatus(row) },
    { label: 'Next Run', field: 'nextRunAt', render: (val) => val ? new Date(val).toLocaleString() : 'N/A' },
    { label: 'Last Run', field: 'lastRunAt', render: (val) => val ? new Date(val).toLocaleString() : 'N/A' },
    { label: 'Fail Reason', field: 'failReason', render: (val) => val ? <span className="text-red-500 truncate max-w-[200px] block" title={val}>{val}</span> : '-' },
    {
      label: 'Actions',
      field: 'action',
      render: (_, row) => (
        <div className="flex space-x-2">
          <button onClick={() => handleTrigger(row)} className="bg-teal-600 hover:bg-teal-700 text-white px-2 py-1 rounded text-xs transition">
            Run
          </button>
          {!row.repeatInterval && row.nextRunAt && (
            <button onClick={() => handleCancel(row)} className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs transition">
              Cancel
            </button>
          )}
          {row.repeatInterval && (
            <button onClick={() => handleToggle(row)} className={`${row.disabled ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-500 hover:bg-gray-600'} text-white px-2 py-1 rounded text-xs transition`}>
              {row.disabled ? 'Enable' : 'Disable'}
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      <AdminPortalHeader title="Agenda Management" />
      
      <div className="p-6 flex-grow flex flex-col">
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Pending</p>
              <h3 className="text-2xl font-bold text-gray-800">{stats.pending}</h3>
            </div>
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600 text-xl">⏳</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Running</p>
              <h3 className="text-2xl font-bold text-gray-800">{stats.running}</h3>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xl">⚙️</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Completed</p>
              <h3 className="text-2xl font-bold text-gray-800">{stats.completed}</h3>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xl">✅</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Failed</p>
              <h3 className="text-2xl font-bold text-red-600">{stats.failed}</h3>
            </div>
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-xl">⚠️</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-t-xl border-b border-gray-100 flex justify-between items-center">
          <div className="flex space-x-4">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              <option value="">All Statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="running">Running</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
            <input 
              type="text" 
              placeholder="Search jobs..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 w-64"
            />
          </div>
          <button onClick={() => refetchJobs()} className="text-teal-600 hover:text-teal-800 text-sm font-medium flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Refresh
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-white flex-grow rounded-b-xl shadow-sm overflow-hidden relative">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 z-10">
              <Loading />
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={jobs}
              keyField="_id"
              page={page}
              itemsPerPage={limit}
              totalCount={totalCount}
              onPageChange={setPage}
            />
          )}
        </div>
      </div>

      {showConfirmationModal && (
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={modalContent.action}
          title={modalContent.title}
          message={modalContent.message}
          confirmButtonText={modalContent.confirmButtonText}
          confirmButtonClass={modalContent.confirmButtonClass}
        />
      )}
    </div>
  );
}

export default AgendaManagement;
