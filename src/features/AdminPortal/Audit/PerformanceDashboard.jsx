import React, { useState } from 'react';
import { 
  useGetWebVitalsSummaryQuery, 
  useGetWorstPerformingPathsQuery, 
  useGetCriticalPathsPerformanceQuery 
} from '@/store/services/adminApi';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell 
} from 'recharts';
import Loading from '@/components/Loading';

const COLORS = {
  good: '#10b981', // emerald-500
  'needs-improvement': '#f59e0b', // amber-500
  poor: '#ef4444' // red-500
};

// Thresholds for Core Web Vitals (P75)
const THRESHOLDS = {
  LCP: { good: 2500, poor: 4000, unit: 'ms' },
  FID: { good: 100, poor: 300, unit: 'ms' },
  CLS: { good: 0.1, poor: 0.25, unit: '' },
  FCP: { good: 1800, poor: 3000, unit: 'ms' },
  TTFB: { good: 800, poor: 1800, unit: 'ms' },
  INP: { good: 200, poor: 500, unit: 'ms' }
};

export default function PerformanceDashboard() {
  const [dateRange, setDateRange] = useState('7d'); // '7d', '30d', 'all'
  
  // Calculate date params
  const getDates = () => {
    if (dateRange === 'all') return {};
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (dateRange === '7d' ? 7 : 30));
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  };

  const dates = getDates();

  const { data: summaryData, isLoading: isSummaryLoading } = useGetWebVitalsSummaryQuery(dates);
  const { data: pathsData, isLoading: isPathsLoading } = useGetWorstPerformingPathsQuery(dates);
  const { data: criticalData, isLoading: isCriticalLoading } = useGetCriticalPathsPerformanceQuery(dates);

  if (isSummaryLoading || isPathsLoading || isCriticalLoading) return <Loading />;

  const p75Stats = summaryData?.data?.p75 || [];
  const distribution = summaryData?.data?.distribution || [];
  const worstPaths = pathsData?.data || [];
  const criticalPaths = criticalData?.data || [];

  const getMetricColor = (name, value) => {
    const t = THRESHOLDS[name];
    if (!t) return 'text-gray-900';
    if (value <= t.good) return 'text-emerald-600';
    if (value <= t.poor) return 'text-amber-600';
    return 'text-red-600';
  };

  // Format data for PieCharts
  const formatPieData = (distItem) => {
    return distItem.ratings.map(r => ({
      name: r.rating,
      value: r.count
    }));
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Performance Metrics</h1>
          <p className="text-sm text-gray-500 mt-1">Core Web Vitals & Real User Monitoring</p>
        </div>
        <select 
          className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm shadow-sm focus:ring-teal-500 focus:border-teal-500"
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>

      {/* Global Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {p75Stats.map(stat => {
          const t = THRESHOLDS[stat.name];
          const val = stat.p75?.toFixed(stat.name === 'CLS' ? 3 : 0);
          return (
            <div key={stat.name} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <h3 className="text-sm font-semibold text-gray-500 mb-2">{stat.name} (P75)</h3>
              <div className={`text-2xl font-bold ${getMetricColor(stat.name, stat.p75)}`}>
                {val} <span className="text-sm font-normal">{t?.unit}</span>
              </div>
              <div className="mt-2 text-xs text-gray-400">
                {stat.count} samples
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Rating Distributions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Rating Distributions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {distribution.map(dist => (
              <div key={dist.name} className="flex flex-col items-center">
                <span className="text-sm font-semibold text-gray-600 mb-2">{dist.name}</span>
                <div className="w-full h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={formatPieData(dist)}
                        innerRadius={25}
                        outerRadius={40}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {formatPieData(dist).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Paths */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Critical Paths (P75)</h2>
          <div className="space-y-4">
            {criticalPaths.map(cp => (
              <div key={cp.label} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <h3 className="text-sm font-semibold text-gray-800 mb-2">{cp.label}</h3>
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-200">
                  {cp.metrics.map(m => (
                    <div key={m.name} className="flex-shrink-0 bg-gray-50 rounded px-3 py-1.5">
                      <span className="text-xs font-medium text-gray-500 mr-2">{m.name}:</span>
                      <span className={`text-sm font-bold ${getMetricColor(m.name, m.p75)}`}>
                        {m.p75?.toFixed(m.name === 'CLS' ? 3 : 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Worst Performing Paths Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Paths Needing Improvement</h2>
          <p className="text-sm text-gray-500">Ranked by percentage of "Poor" ratings across all metrics.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 whitespace-nowrap">Path</th>
                <th className="px-6 py-3 whitespace-nowrap">Overall Poor %</th>
                <th className="px-6 py-3 whitespace-nowrap">LCP</th>
                <th className="px-6 py-3 whitespace-nowrap">FID</th>
                <th className="px-6 py-3 whitespace-nowrap">CLS</th>
                <th className="px-6 py-3 whitespace-nowrap">TTFB</th>
                <th className="px-6 py-3 whitespace-nowrap">Samples</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {worstPaths.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">No path data available for this period.</td>
                </tr>
              ) : (
                worstPaths.map((wp, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-gray-800 max-w-[300px] truncate" title={wp.path}>
                      {wp.path}
                    </td>
                    <td className="px-6 py-4 font-semibold text-red-500">
                      {wp.overallPoorPercentage.toFixed(1)}%
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.LCP ? (
                        <span className={wp.metrics.LCP.poorPercentage > 20 ? 'text-red-500 font-medium' : 'text-gray-600'}>
                          {wp.metrics.LCP.poorPercentage.toFixed(0)}% poor
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.FID ? (
                        <span className={wp.metrics.FID.poorPercentage > 20 ? 'text-red-500 font-medium' : 'text-gray-600'}>
                          {wp.metrics.FID.poorPercentage.toFixed(0)}% poor
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.CLS ? (
                        <span className={wp.metrics.CLS.poorPercentage > 20 ? 'text-red-500 font-medium' : 'text-gray-600'}>
                          {wp.metrics.CLS.poorPercentage.toFixed(0)}% poor
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.TTFB ? (
                        <span className={wp.metrics.TTFB.poorPercentage > 20 ? 'text-red-500 font-medium' : 'text-gray-600'}>
                          {wp.metrics.TTFB.poorPercentage.toFixed(0)}% poor
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {Math.max(...Object.values(wp.metrics).map(m => m.totalSamples))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
