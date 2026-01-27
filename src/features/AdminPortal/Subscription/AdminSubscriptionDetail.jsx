import React from 'react';
import { useParams } from 'react-router-dom';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import Loading from '../../../components/Loading';

import { useGetAdminSubscriptionByIdQuery } from '@services/adminApi';

function AdminSubscriptionDetail() {
  const { id } = useParams();

  const { data, isLoading, isError, error } = useGetAdminSubscriptionByIdQuery(id, {
    skip: !id,
  });

  if (!id) {
    return (
      <div className="w-full min-h-screen">
        <AdminPortalHeader title="Subscription Details" />
        <p className="p-6 text-red-500">Invalid subscription ID</p>
      </div>
    );
  }

  if (isLoading) return <Loading />;
  if (isError) {
    return (
      <div className="w-full min-h-screen">
        <AdminPortalHeader title="Subscription Details" />
        <p className="p-6 text-red-500">
          {error?.data?.message || 'Failed to load subscription details'}
        </p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="w-full min-h-screen">
        <AdminPortalHeader title="Subscription Details" />
        <p className="p-6">No data found</p>
      </div>
    );
  }
  const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : '—');

  return (
    <div className="w-full min-h-screen">
      <AdminPortalHeader title="Subscription Details" />

      <div className="p-6 grid gap-6">
        {/* Subscriber */}
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-2">Subscriber</h3>
          <p>
            <b>Name:</b> {data.subscriber?.name || data.subscriber?.companyName || '—'}
          </p>
          <p>
            <b>Email:</b> {data.subscriber?.email || '—'}
          </p>
          <p>
            <b>Type:</b> {data.subscriberType}
          </p>
        </div>

        {/* Plan */}
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-2">Plan</h3>
          <p>
            <b>Name:</b> {data.plan?.name || '—'}
          </p>
          <p>
            <b>Price:</b> ₹{data.plan?.planPrice || '—'}
          </p>
          <p>
            <b>Period:</b> {data.plan?.period || '—'}
          </p>
        </div>

        {/* Subscription */}
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-2">Subscription</h3>
          <p>
            <b>Status:</b> {data.status}
          </p>
          <p>
            <b>Start:</b> {formatDate(data.startDate)}
          </p>
          <p>
            <b>End:</b> {formatDate(data.endDate)}
          </p>
          <p>
            <b>Next Billing:</b> {formatDate(data.nextBillingDate)}
          </p>
        </div>

        {/* Payment */}
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-2">Payment</h3>
          <p>
            <b>Gateway Sub ID:</b> {data.paymentGatewaySubscriptionId || '—'}
          </p>
          <p>
            <b>Last Amount:</b> ₹{data.lastPayment?.amount || '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminSubscriptionDetail;
