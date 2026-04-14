import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import Loading from '../../../components/Loading';
import { Card, Badge, Text, Metric, Grid } from '@tremor/react';
import { FiArrowLeft, FiUser, FiPackage, FiCalendar, FiShield } from 'react-icons/fi';

import { useGetAdminSubscriptionByIdQuery } from '@services/adminApi';

function AdminSubscriptionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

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
    <div className="w-full min-h-screen bg-gray-50/50">
      <AdminPortalHeader title="Subscription Details" />

      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        {/* Back Button and Quick Actions */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-[#0d9488] font-semibold transition-colors group"
          >
            <span className="p-2 rounded-lg bg-white shadow-sm group-hover:bg-[#0d9488]/5 transition-colors">
              <FiArrowLeft className="w-5 h-5" />
            </span>
            Back to Subscriptions
          </button>
        </div>

        <Grid numItemsMd={2} className="gap-6">
          {/* Subscriber Card */}
          <Card decoration="top" decorationColor="blue" className="shadow-sm border-none bg-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <FiUser className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Subscriber Information</h3>
            </div>
            <div className="space-y-4">
              <div>
                <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                  Full Name / Company
                </Text>
                <Metric className="text-xl font-bold mt-1 text-slate-900 leading-tight">
                  {data.subscriber?.name || data.subscriber?.companyName || '—'}
                </Metric>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Email Address
                  </Text>
                  <p className="font-semibold text-slate-700 mt-1 truncate">
                    {data.subscriber?.email || '—'}
                  </p>
                </div>
                <div>
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Subscriber Type
                  </Text>
                  <Badge color="blue" className="mt-1 capitalize rounded-md px-3 py-1 font-bold">
                    {data.subscriberType}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Plan Details Card */}
          <Card
            decoration="top"
            decorationColor="indigo"
            className="shadow-sm border-none bg-white"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                <FiPackage className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Selected Plan</h3>
            </div>
            <div className="space-y-4">
              <div>
                <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                  Plan Name
                </Text>
                <Metric className="text-xl font-bold mt-1 text-slate-900 leading-tight">
                  {data.plan?.name || '—'}
                </Metric>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Plan Price
                  </Text>
                  <p className="text-lg font-bold text-[#0d9488] mt-1">
                    ₹{data.plan?.planPrice || '—'}
                  </p>
                </div>
                <div>
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Billing Period
                  </Text>
                  <Badge color="indigo" className="mt-1 capitalize rounded-md px-3 py-1 font-bold">
                    {data.plan?.period || '—'}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Subscription Status Card */}
          <Card
            decoration="top"
            decorationColor={data.status === 'active' ? 'emerald' : 'amber'}
            className="shadow-sm border-none bg-white"
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`p-2.5 rounded-xl ${data.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}
              >
                <FiCalendar className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Subscription Status</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Current Status
                  </Text>
                  <Badge
                    color={data.status === 'active' ? 'emerald' : 'amber'}
                    size="lg"
                    className="mt-1 rounded-md px-4 py-1.5 font-black uppercase tracking-widest text-[10px]"
                  >
                    {data.status}
                  </Badge>
                </div>
                <div className="text-right">
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Next Billing
                  </Text>
                  <p className="font-bold text-slate-800 mt-1">
                    {formatDate(data.nextBillingDate)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Start Date
                  </Text>
                  <p className="font-semibold text-slate-700">{formatDate(data.startDate)}</p>
                </div>
                <div>
                  <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                    Expiring On
                  </Text>
                  <p className="font-semibold text-slate-700">{formatDate(data.endDate)}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Payment History/Gateway Card */}
          <Card decoration="top" decorationColor="slate" className="shadow-sm border-none bg-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600">
                <FiShield className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Payment & Gateway</h3>
            </div>
            <div className="space-y-4">
              <div>
                <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                  Gateway Subscription ID
                </Text>
                <code className="block w-full bg-slate-50 p-2 rounded-lg text-xs font-mono text-slate-600 mt-2 border border-slate-200">
                  {data.paymentGatewaySubscriptionId || 'N/A'}
                </code>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <Text className="font-medium text-slate-500 uppercase text-[10px] tracking-wider">
                  Last Transaction Amount
                </Text>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    color="slate"
                    className="bg-slate-100 text-slate-700 border-none font-bold"
                  >
                    ₹{data.lastPayment?.amount || '0'}
                  </Badge>
                  <Text className="italic text-[11px]">Successfully processed</Text>
                </div>
              </div>
            </div>
          </Card>
        </Grid>
      </div>
    </div>
  );
}

export default AdminSubscriptionDetail;
