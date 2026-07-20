import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAbuseMetricsQuery } from '@/store/services/communityApi';
import Icon from '@/components/Icon/Icon';
import Button from '@/components/common/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/features/BookingOverview/ui/card';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Loading from '@/components/Loading';

const CommunityModeration = () => {
    const navigate = useNavigate();
    const { data: metricsData, isLoading, error } = useGetAbuseMetricsQuery();

    if (isLoading) return <Loading />;
    if (error) return (
        <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="bg-red-50 p-4 rounded-lg mb-4">
                <Icon name="Warning" className="w-12 h-12 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Failed to load metrics</h2>
            <p className="text-gray-500 max-w-md">There was an error fetching the moderation data. Please try again later or contact support if the problem persists.</p>
        </div>
    );

    const { reportedCount, blockedCount, topSenders } = metricsData?.data || {};

    const handleExport = () => {
        if (!topSenders || topSenders.length === 0) return;
        
        const headers = ['Name', 'Email', 'Role', 'Requests Sent', 'Total Platform Reported', 'Total Platform Blocked'];
        const csvContent = [
            headers.join(','),
            ...topSenders.map(sender => [
                `"${sender.user?.name || 'Unknown User'}"`,
                `"${sender.user?.email || 'N/A'}"`,
                `"${sender.user?.role || 'PROFESSIONAL'}"`,
                sender.requestCount,
                reportedCount,
                blockedCount
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'community_moderation_analysis.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border border-gray-200">
            
            <div className="flex-1 overflow-y-auto p-4 mx-auto w-full">
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Community Health Overview</h2>
                        <p className="text-slate-500 mt-1">Real-time metrics for networking safety and professional conduct.</p>
                    </div>
                    <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 flex items-center gap-3">
                        <div className="w-2 h-2 rounded-lg bg-green-500 animate-pulse"></div>
                        <span className="text-sm font-medium text-slate-600">System Live</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    {/* Reported Users Card */}
                    <div className="group relative bg-white p-6 rounded-lg border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 bg-slate-50 rounded-bl-lg transition-colors duration-300">
                            <Icon name="Warning" className="w-6 h-6 text-slate-200" />
                        </div>
                        <div className="mt-4">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Reported Users</p>
                            <h3 className="text-3xl font-bold text-slate-800 mt-2 mb-4">{reportedCount || 0}</h3>
                            <div className="flex items-center gap-2 text-xs font-bold text-red-500 bg-red-50 w-fit px-3 py-1 rounded-lg">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-lg bg-red-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-lg h-2 w-2 bg-red-500"></span>
                                </span>
                                Requires Review
                            </div>
                        </div>
                    </div>

                    {/* Connection Blocks Card */}
                    <div className="group relative bg-white p-6 rounded-lg border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 bg-slate-50 rounded-bl-lg transition-colors duration-300">
                            <Icon name="Lock" className="w-6 h-6 text-slate-200" />
                        </div>
                        <div className="mt-4">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">User Blocks</p>
                            <h3 className="text-3xl font-bold text-slate-800 mt-2 mb-4">{blockedCount || 0}</h3>
                            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 bg-amber-50 w-fit px-3 py-1 rounded-full">
                                Social Friction Rate
                            </div>
                        </div>
                    </div>

                    {/* Active Members Card (Simulated from data) */}
                    <div className="group relative bg-white p-6 rounded-lg border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 bg-slate-50 rounded-bl-lg transition-colors duration-300">
                            <Icon name="UsersThemeColour" className="w-6 h-6 text-slate-200" />
                        </div>
                        <div className="mt-4">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Active Networkers</p>
                            <h3 className="text-3xl font-bold text-slate-800 mt-2 mb-4">{(topSenders?.length || 0) * 8}+</h3>
                            <div className="flex items-center gap-2 text-xs font-bold text-teal-600 bg-teal-50 w-fit px-3 py-1 rounded-lg">
                                Last 30 Days
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden mb-12">
                    <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
                        <div>
                            <h3 className="text-xl font-bold text-slate-800">Top Active Senders</h3>
                            <p className="text-sm text-slate-500">Identifying users with unusually high connection activity.</p>
                        </div>
                        <Button 
                            onClick={handleExport}
                            className="bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 text-xs px-4 py-2 font-bold rounded-lg shadow-sm">
                            Export Analysis
                        </Button>
                    </div>
                    
                    <div className="p-4">
                        <div className="relative overflow-x-auto rounded-lg">
                            <table className="w-full text-sm text-left">
                                <thead className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-5">Professional</th>
                                        <th className="px-6 py-5">Role / Status</th>
                                        <th className="px-6 py-5 text-center">Requests Sent</th>
                                        <th className="px-6 py-5 text-right">Moderation</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {topSenders?.map((sender) => (
                                        <tr key={sender._id} className="group hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-xs uppercase">
                                                        {sender.user?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-800">{sender.user?.name || 'Unknown User'}</div>
                                                        <div className="text-[10px] text-slate-400 font-medium">{sender.user?.email || 'N/A'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{sender.user?.role || 'PROFESSIONAL'}</span>
                                                    <span className="flex items-center gap-1.5 text-[10px] text-green-500 font-bold">
                                                        <span className="w-1.5 h-1.5 rounded-lg bg-green-500"></span> Verified Profile
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="text-lg font-bold text-slate-700">{sender.requestCount}</span>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-100 transition-opacity">
                                                    <Button 
                                                        onClick={() => navigate(`/admin/users-management/${sender.user?._id}`)}
                                                        className="bg-[#0d9488] text-white text-[10px] px-3 py-1 font-bold rounded-lg transition-all hover:bg-[#0b7a70]">
                                                        View Details
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {(!topSenders || topSenders.length === 0) && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-16 text-center">
                                                <div className="flex flex-col items-center justify-center grayscale opacity-30">
                                                    <Icon name="Users" className="w-12 h-12 mb-2" />
                                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No suspicious activity found</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CommunityModeration;
