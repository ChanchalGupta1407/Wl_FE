import React, { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';
import toastService from '../../../utils/toastService';
import { useGetCronsQuery, useTriggerCronMutation } from '../../../store/services/adminApi';
import ConfirmationModal from '../../../components/common/ConfirmationModal';

function CronManagement() {
  const { data: cronsData, isLoading, refetch } = useGetCronsQuery();
  const [triggerCron, { isLoading: isTriggering }] = useTriggerCronMutation();
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: '',
    message: '',
    confirmButtonText: '',
    confirmButtonClass: '',
    action: () => {},
  });

  const crons = cronsData && cronsData.data ? cronsData.data : [];

  const handleTriggerCron = (cron) => {
    setModalContent({
      title: 'Run Cron Job',
      message: `Are you sure you want to run the "${cron.name}" job manually?`,
      confirmButtonText: 'Run Now',
      confirmButtonClass: 'bg-[#0d9488]',
      action: async () => {
        try {
          const result = await triggerCron(cron.id).unwrap();
          toastService.success(result.message || 'Cron triggered successfully');
        } catch (error) {
          console.error('Error triggering cron:', error);
          toastService.error(error.data?.message || 'Failed to trigger cron job');
        }
      },
    });
    setShowConfirmationModal(true);
  };

  const handleConfirmAction = async () => {
    setShowConfirmationModal(false);
    await modalContent.action();
  };

  const columns = [
    { label: 'Name', field: 'name' },
    { label: 'Description', field: 'description' },
    { label: 'Schedule', field: 'schedule' },
    {
      label: 'Actions',
      field: 'action',
      render: (_, row) => (
        <button
          onClick={() => handleTriggerCron(row)}
          disabled={isTriggering}
          className="bg-[#0d9488] hover:bg-[#0d9488]-dark text-white px-3 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isTriggering ? 'Running...' : 'Run Now'}
        </button>
      ),
    },
  ];

  if (isLoading) return <Loading />;

  return (
    <div className="w-full h-full">
      <AdminPortalHeader title="Cron Management" />

      <div className="lg:grid gap-6 px-2 py-4 md:p-6">
        <DataTable
          columns={columns}
          data={crons}
          keyField="id"
          filters={[]} // No filters needed for now
          page={1}
          itemsPerPage={10}
          totalCount={crons.length}
          pagination={false} // Disable pagination since list is short
        />
      </div>

      {showConfirmationModal && (
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={handleConfirmAction}
          title={modalContent.title}
          message={modalContent.message}
          confirmButtonText={modalContent.confirmButtonText}
          confirmButtonClass={modalContent.confirmButtonClass}
        />
      )}
    </div>
  );
}

export default CronManagement;
