import React, { useState } from 'react';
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

    const {
        data: paymentData,
        isLoading: paymentLoading,
        refetch: refetchPayments,
    } = useGetAdminPaymentTransactionsQuery({
        page: paymentPage,
        limit: 20,
        ...paymentFilters,
    });

    const {
        data: walletData,
        isLoading: walletLoading,
    } = useGetAdminWalletTransactionsQuery({
        page: walletPage,
        limit: 20,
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
            key: 'user',
            label: 'User',
            render: (user) => (
                <div>
                    <div className="font-medium">{user?.name || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{user?.email || ''}</div>
                </div>
            ),
        },
        {
            key: 'orderId',
            label: 'Order ID',
            render: (orderId) => (
                <span className="text-xs font-mono">{orderId ? orderId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            key: 'paymentId',
            label: 'Payment ID',
            render: (paymentId) => (
                <span className="text-xs font-mono">{paymentId ? paymentId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            key: 'amount',
            label: 'Amount',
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
            key: 'status',
            label: 'Status',
            render: (status) => (
                <span className={`px-2 py-1 rounded-full text-xs ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
                    {status?.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                </span>
            ),
        },
        {
            key: 'bookingId',
            label: 'Booking',
            render: (booking) =>
                booking ? (
                    <span className="text-xs text-green-600">✓ Linked</span>
                ) : (
                    <span className="text-xs text-red-500">✗ None</span>
                ),
        },
        {
            key: 'createdAt',
            label: 'Date',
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
            key: 'entityId',
            label: 'Entity',
            render: (entity) => entity?.name || entity?.business_name || 'N/A',
        },
        {
            key: 'professionalId',
            label: 'Professional',
            render: (user) => (
                <div>
                    <div className="font-medium">{user?.name || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{user?.email || ''}</div>
                </div>
            ),
        },
        {
            key: 'orderId',
            label: 'Order ID',
            render: (orderId) => (
                <span className="text-xs font-mono">{orderId ? orderId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            key: 'paymentId',
            label: 'Payment ID',
            render: (paymentId) => (
                <span className="text-xs font-mono">{paymentId ? paymentId.slice(-12) : 'N/A'}</span>
            ),
        },
        {
            key: 'amount',
            label: 'Amount',
            render: (amount) => (
                <span className="font-semibold text-teal-600">₹{(amount / 100).toFixed(2)}</span>
            ),
        },
        {
            key: 'type',
            label: 'Type',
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
            key: 'status',
            label: 'Status',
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
            key: 'createdAt',
            label: 'Date',
            render: (date) => (
                <div>
                    <div>{new Date(date).toLocaleDateString('en-GB')}</div>
                    <div className="text-xs text-gray-500">{new Date(date).toLocaleTimeString('en-IN')}</div>
                </div>
            ),
        },
    ];

    const renderFilters = () => {
        if (activeTab === 'payments') {
            return (
                <div className="flex flex-wrap gap-3 mb-4">
                    <input
                        type="text"
                        placeholder="Search Order/Payment ID..."
                        value={paymentFilters.search}
                        onChange={(e) => setPaymentFilters((f) => ({ ...f, search: e.target.value }))}
                        className="border rounded-lg px-3 py-2 text-sm w-48"
                    />
                    <select
                        value={paymentFilters.status}
                        onChange={(e) => setPaymentFilters((f) => ({ ...f, status: e.target.value }))}
                        className="border rounded-lg px-3 py-2 text-sm"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="failed">Failed</option>
                        <option value="refunded">Refunded</option>
                        <option value="payment_captured_booking_failed">Payment Captured (Booking Failed)</option>
                    </select>
                    <input
                        type="date"
                        value={paymentFilters.startDate}
                        onChange={(e) => setPaymentFilters((f) => ({ ...f, startDate: e.target.value }))}
                        className="border rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                        type="date"
                        value={paymentFilters.endDate}
                        onChange={(e) => setPaymentFilters((f) => ({ ...f, endDate: e.target.value }))}
                        className="border rounded-lg px-3 py-2 text-sm"
                    />
                </div>
            );
        }

        return (
            <div className="flex flex-wrap gap-3 mb-4">
                <input
                    type="text"
                    placeholder="Search Order/Payment ID..."
                    value={walletFilters.search}
                    onChange={(e) => setWalletFilters((f) => ({ ...f, search: e.target.value }))}
                    className="border rounded-lg px-3 py-2 text-sm w-48"
                />
                <select
                    value={walletFilters.type}
                    onChange={(e) => setWalletFilters((f) => ({ ...f, type: e.target.value }))}
                    className="border rounded-lg px-3 py-2 text-sm"
                >
                    <option value="">All Types</option>
                    <option value="purchase">Purchase</option>
                    <option value="cashout-request">Cashout Request</option>
                    <option value="cashout-complete">Cashout Complete</option>
                    <option value="cashout-reject">Cashout Reject</option>
                </select>
                <select
                    value={walletFilters.status}
                    onChange={(e) => setWalletFilters((f) => ({ ...f, status: e.target.value }))}
                    className="border rounded-lg px-3 py-2 text-sm"
                >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="failed">Failed</option>
                    <option value="rejected">Rejected</option>
                    <option value="reversed">Reversed</option>
                </select>
                <input
                    type="date"
                    value={walletFilters.startDate}
                    onChange={(e) => setWalletFilters((f) => ({ ...f, startDate: e.target.value }))}
                    className="border rounded-lg px-3 py-2 text-sm"
                />
                <input
                    type="date"
                    value={walletFilters.endDate}
                    onChange={(e) => setWalletFilters((f) => ({ ...f, endDate: e.target.value }))}
                    className="border rounded-lg px-3 py-2 text-sm"
                />
            </div>
        );
    };

    const isLoading = activeTab === 'payments' ? paymentLoading : walletLoading;
    const data = activeTab === 'payments' ? paymentData?.data || [] : walletData?.data || [];
    const pagination = activeTab === 'payments' ? paymentData?.pagination : walletData?.pagination;
    const columns = activeTab === 'payments' ? paymentColumns : walletColumns;
    const actions = activeTab === 'payments' ? paymentActions : [];
    const currentPage = activeTab === 'payments' ? paymentPage : walletPage;
    const setPage = activeTab === 'payments' ? setPaymentPage : setWalletPage;

    return (
        <div className="w-full">
            <AdminPortalHeader title="Transaction Management" />
            <div className="px-6 py-6">
                {/* Tab Buttons */}
                <div className="flex gap-2 mb-6">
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

                {/* Filters */}
                {renderFilters()}

                {/* Data Table */}
                {isLoading ? (
                    <Loading />
                ) : (
                    <>
                        <DataTable
                            columns={columns}
                            data={data}
                            actions={actions.length > 0 ? actions : undefined}
                            keyField="_id"
                            itemsPerPage={20}
                            emptyMessage="No transactions found."
                        />

                        {/* Pagination */}
                        {pagination && pagination.pages > 1 && (
                            <div className="flex justify-center items-center gap-3 mt-4">
                                <button
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={currentPage <= 1}
                                    className="px-3 py-1 rounded border disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-gray-600">
                                    Page {currentPage} of {pagination.pages} ({pagination.total} total)
                                </span>
                                <button
                                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                                    disabled={currentPage >= pagination.pages}
                                    className="px-3 py-1 rounded border disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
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
