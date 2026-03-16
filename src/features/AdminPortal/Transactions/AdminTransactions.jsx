import React, { useState, useEffect } from 'react';
import {
    useGetAdminPaymentTransactionsQuery,
    useGetAdminWalletTransactionsQuery,
    useIssueAdminRefundMutation,
} from '../../../store/services/adminApi';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import ConfirmationModal from '../../../components/ConfirmationModal';
import toastService from '../../../utils/toastService';
import Loading from '../../../components/Loading';

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-blue-100 text-blue-800',
    payment_captured_booking_failed: 'bg-orange-100 text-orange-800',
    processing: 'bg-purple-100 text-purple-800',
    rejected: 'bg-red-100 text-red-800',
    reversed: 'bg-gray-100 text-gray-800',
};

const paymentStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' },
    { value: 'payment_captured_booking_failed', label: 'Payment Captured (Booking Failed)' },
];

const walletTypeOptions = [
    { value: 'purchase', label: 'Purchase' },
    { value: 'cashout-request', label: 'Cashout Request' },
    { value: 'cashout-complete', label: 'Cashout Complete' },
    { value: 'cashout-reject', label: 'Cashout Reject' },
];

const walletStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'reversed', label: 'Reversed' },
];

const AdminTransactions = () => {
    const [activeTab, setActiveTab] = useState('payments');
    const [paymentPage, setPaymentPage] = useState(1);
    const [walletPage, setWalletPage] = useState(1);
    const [paymentFilters, setPaymentFilters] = useState({
        status: '',
        search: '',
        startDate: '',
        endDate: '',
    });
    const [walletFilters, setWalletFilters] = useState({
        status: '',
        type: '',
        search: '',
        startDate: '',
        endDate: '',
    });
    const [refundModal, setRefundModal] = useState({ isOpen: false, transactionId: null, amount: 0 });

    // Reset page to 1 when filters change
    useEffect(() => { setPaymentPage(1); }, [paymentFilters.status, paymentFilters.search, paymentFilters.startDate, paymentFilters.endDate]);
    useEffect(() => { setWalletPage(1); }, [walletFilters.status, walletFilters.type, walletFilters.search, walletFilters.startDate, walletFilters.endDate]);

    const ITEMS_PER_PAGE = 20;

    const {
        data: paymentData,
        isLoading: paymentLoading,
        refetch: refetchPayments,
    } = useGetAdminPaymentTransactionsQuery({
        page: paymentPage,
        limit: ITEMS_PER_PAGE,
        ...paymentFilters,
    });

    const {
        data: walletData,
        isLoading: walletLoading,
    } = useGetAdminWalletTransactionsQuery({
        page: walletPage,
        limit: ITEMS_PER_PAGE,
        ...walletFilters,
    });

    const [issueRefund, { isLoading: refundLoading }] = useIssueAdminRefundMutation();

    const handleRefund = (row) => {
        setRefundModal({
            isOpen: true,
            transactionId: row._id,
            amount: row.finalAmount || row.amount,
        });
    };

    const confirmRefund = async () => {
        try {
            await issueRefund({
                transactionId: refundModal.transactionId,
                reason: 'Admin manual refund',
            }).unwrap();
            toastService.success('Refund initiated successfully');
            refetchPayments();
        } catch (error) {
            toastService.error(error?.data?.message || 'Failed to issue refund');
        } finally {
            setRefundModal({ isOpen: false, transactionId: null, amount: 0 });
        }
    };

    // Payment transaction columns
    const paymentColumns = [
        {
            label: 'User',
            field: 'user',
            render: (user) => (
                <div>
                    <div className="font-medium">{user?.name || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{user?.email || ''}</div>
                </div>
            ),
        },
        {
            label: 'Order ID',
            field: 'orderId',
            render: (orderId) => (
                <span className="text-xs font-mono">{orderId ? orderId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            label: 'Payment ID',
            field: 'paymentId',
            render: (paymentId) => (
                <span className="text-xs font-mono">{paymentId ? paymentId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            label: 'Amount',
            field: 'amount',
            render: (amount, row) => (
                <div>
                    <span className="font-semibold text-teal-600">₹{row.finalAmount ?? amount}</span>
                    {row.finalAmount && row.finalAmount !== amount && (
                        <div className="text-xs text-gray-400 line-through">₹{amount}</div>
                    )}
                </div>
            ),
        },
        {
            label: 'Status',
            field: 'status',
            render: (status) => (
                <span className={`px-2 py-1 rounded-full text-xs ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
                    {status?.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                </span>
            ),
        },
        {
            label: 'Booking',
            field: 'bookingId',
            render: (booking) =>
                booking ? (
                    <span className="text-xs text-green-600">✓ Linked</span>
                ) : (
                    <span className="text-xs text-red-500">✗ None</span>
                ),
        },
        {
            label: 'Date',
            field: 'createdAt',
            render: (date) => (
                <div>
                    <div>{new Date(date).toLocaleDateString('en-GB')}</div>
                    <div className="text-xs text-gray-500">{new Date(date).toLocaleTimeString('en-IN')}</div>
                </div>
            ),
        },
    ];

    const paymentActions = [
        {
            icon: <span className="text-sm font-medium text-red-600">Refund</span>,
            onClick: handleRefund,
            disabled: (row) =>
                row.status === 'refunded' ||
                row.status === 'failed' ||
                !row.paymentId ||
                row.paymentId === 'CREDIT_ONLY',
            tooltip: 'Issue Refund',
        },
    ];

    // Wallet transaction columns
    const walletColumns = [
        {
            label: 'Entity',
            field: 'entityId',
            render: (entity) => entity?.name || entity?.business_name || 'N/A',
        },
        {
            label: 'Professional',
            field: 'professionalId',
            render: (user) => (
                <div>
                    <div className="font-medium">{user?.name || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{user?.email || ''}</div>
                </div>
            ),
        },
        {
            label: 'Order ID',
            field: 'orderId',
            render: (orderId) => (
                <span className="text-xs font-mono">{orderId ? orderId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            label: 'Payment ID',
            field: 'paymentId',
            render: (paymentId) => (
                <span className="text-xs font-mono">{paymentId ? paymentId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            label: 'Amount',
            field: 'amount',
            render: (amount) => (
                <span className="font-semibold text-teal-600">₹{(amount / 100).toFixed(2)}</span>
            ),
        },
        {
            label: 'Type',
            field: 'type',
            render: (type) => (
                <span className={`px-2 py-1 rounded-full text-xs ${type === 'purchase' ? 'bg-blue-100 text-blue-800' :
                        type === 'cashout-complete' ? 'bg-green-100 text-green-800' :
                            type === 'cashout-request' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                    }`}>
                    {type?.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                </span>
            ),
        },
        {
            label: 'Status',
            field: 'status',
            render: (status, row) => (
                <span
                    className={`px-2 py-1 rounded-full text-xs ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}
                    title={
                        (status === 'failed' || status === 'reversed') && row.failureReason
                            ? row.failureReason
                            : ''
                    }
                >
                    {status?.charAt(0).toUpperCase() + status?.slice(1)}
                </span>
            ),
        },
        {
            label: 'Date',
            field: 'createdAt',
            render: (date) => (
                <div>
                    <div>{new Date(date).toLocaleDateString('en-GB')}</div>
                    <div className="text-xs text-gray-500">{new Date(date).toLocaleTimeString('en-IN')}</div>
                </div>
            ),
        },
    ];

    // Filter configurations for each tab
    const setPaymentFilter = (key) => (v) => setPaymentFilters((f) => ({ ...f, [key]: v }));
    const setWalletFilter = (key) => (v) => setWalletFilters((f) => ({ ...f, [key]: v }));

    const getPaymentFilters = () => [
        {
            type: 'text',
            value: paymentFilters.search,
            onChange: setPaymentFilter('search'),
            placeholder: 'Search Order / Payment ID',
        },
        {
            type: 'select',
            value: paymentFilters.status,
            onChange: setPaymentFilter('status'),
            placeholder: 'All Statuses',
            options: paymentStatusOptions,
        },
        {
            type: 'date',
            value: paymentFilters.startDate,
            onChange: setPaymentFilter('startDate'),
            placeholder: 'Start Date',
        },
        {
            type: 'date',
            value: paymentFilters.endDate,
            onChange: setPaymentFilter('endDate'),
            placeholder: 'End Date',
        },
    ];

    const getWalletFilters = () => [
        {
            type: 'text',
            value: walletFilters.search,
            onChange: setWalletFilter('search'),
            placeholder: 'Search Order / Payment ID',
        },
        {
            type: 'select',
            value: walletFilters.type,
            onChange: setWalletFilter('type'),
            placeholder: 'All Types',
            options: walletTypeOptions,
        },
        {
            type: 'select',
            value: walletFilters.status,
            onChange: setWalletFilter('status'),
            placeholder: 'All Statuses',
            options: walletStatusOptions,
        },
        {
            type: 'date',
            value: walletFilters.startDate,
            onChange: setWalletFilter('startDate'),
            placeholder: 'Start Date',
        },
        {
            type: 'date',
            value: walletFilters.endDate,
            onChange: setWalletFilter('endDate'),
            placeholder: 'End Date',
        },
    ];

    const handleResetPaymentFilters = () => {
        setPaymentFilters({ status: '', search: '', startDate: '', endDate: '' });
        setPaymentPage(1);
    };

    const handleResetWalletFilters = () => {
        setWalletFilters({ status: '', type: '', search: '', startDate: '', endDate: '' });
        setWalletPage(1);
    };

    const isLoading = activeTab === 'payments' ? paymentLoading : walletLoading;
    const data = activeTab === 'payments' ? paymentData?.data || [] : walletData?.data || [];
    const pagination = activeTab === 'payments' ? paymentData?.pagination : walletData?.pagination;
    const columns = activeTab === 'payments' ? paymentColumns : walletColumns;
    const actions = activeTab === 'payments' ? paymentActions : [];
    const currentPage = activeTab === 'payments' ? paymentPage : walletPage;
    const setPage = activeTab === 'payments' ? setPaymentPage : setWalletPage;
    const filters = activeTab === 'payments' ? getPaymentFilters() : getWalletFilters();
    const onResetFilters = activeTab === 'payments' ? handleResetPaymentFilters : handleResetWalletFilters;

    return (
        <div className="w-full h-full">
            <AdminPortalHeader title="Transaction Management" />
            <div className="lg:grid gap-6 px-2 py-4 md:p-6">
                {/* Tab Buttons */}
                <div className="flex gap-2 mb-2">
                    <button
                        onClick={() => setActiveTab('payments')}
                        className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'payments'
                                ? 'bg-teal-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        Payment Transactions
                    </button>
                    <button
                        onClick={() => setActiveTab('wallet')}
                        className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'wallet'
                                ? 'bg-teal-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        Wallet Transactions
                    </button>
                </div>

                {/* Data Table with server-side pagination */}
                {isLoading ? (
                    <Loading />
                ) : (
                    <DataTable
                        columns={columns}
                        data={data}
                        actions={actions.length > 0 ? actions : undefined}
                        keyField="_id"
                        filters={filters}
                        onResetFilters={onResetFilters}
                        itemsPerPage={ITEMS_PER_PAGE}
                        page={currentPage}
                        totalCount={pagination?.total || 0}
                        onPageChange={setPage}
                    />
                )}
            </div>

            {/* Refund Confirmation Modal */}
            <ConfirmationModal
                isOpen={refundModal.isOpen}
                onClose={() => setRefundModal({ isOpen: false, transactionId: null, amount: 0 })}
                onConfirm={confirmRefund}
                title="Issue Refund"
                text={`Are you sure you want to refund ₹${refundModal.amount} for this transaction? This action cannot be undone.`}
                isLoading={refundLoading}
            />
        </div>
    );
};

export default AdminTransactions;
