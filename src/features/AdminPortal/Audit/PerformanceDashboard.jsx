import React, { useState, useMemo, useEffect } from 'react';
import { 
  useGetWebVitalsSummaryQuery, 
  useGetWorstPerformingPathsQuery, 
  useGetCriticalPathsPerformanceQuery,
  useGetRawWebVitalsQuery,
  useGetPerformanceConfigQuery,
  useUpdatePerformanceConfigMutation,
  useDeleteRawMetricMutation,
  useClearMetricsMutation
} from '@/store/services/adminApi';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell 
} from 'recharts';
import Loading from '@/components/Loading';
import ConfirmationModal from '@/components/ConfirmationModal';
import toastService from '@/utils/toastService';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import AdminPortalHeader from '@/components/AdminPortalHeader';

const METRIC_INFO = {
  LCP: {
    title: "Largest Contentful Paint (LCP)",
    desc: "Measures loading performance. It marks the point when the page's main content has likely loaded.",
    target: "Target: ≤ 2.5s",
    tip: "Optimize by compressing large images and reducing server response times."
  },
  INP: {
    title: "Interaction to Next Paint (INP)",
    desc: "Measures visual responsiveness to user interactions (clicks, taps, typing).",
    target: "Target: ≤ 200ms",
    tip: "Optimize by breaking up long-running JavaScript tasks."
  },
  CLS: {
    title: "Cumulative Layout Shift (CLS)",
    desc: "Measures visual stability. Quantifies unexpected layout shifts during load.",
    target: "Target: ≤ 0.1",
    tip: "Optimize by including width/height attributes on images and avoiding dynamic ads."
  },
  FCP: {
    title: "First Contentful Paint (FCP)",
    desc: "Measures the time from when the page starts loading to when any part is rendered on screen.",
    target: "Target: ≤ 1.8s",
    tip: "Optimize by eliminating render-blocking resources."
  },
  TTFB: {
    title: "Time to First Byte (TTFB)",
    desc: "Measures server responsiveness. The time taken to receive the first byte of data.",
    target: "Target: ≤ 800ms",
    tip: "Optimize by caching assets, using CDNs, and optimizing database queries."
  }
};

const InfoIcon = ({ className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`text-gray-400 hover:text-gray-600 transition-colors cursor-help ${className}`}>
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M12 16v-4"></path>
    <path d="M12 8h.01"></path>
  </svg>
);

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

const StatCardSkeleton = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 animate-pulse">
    <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
    <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
    <div className="h-3 bg-gray-100 rounded w-16"></div>
  </div>
);

const ChartSkeleton = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-48 mb-6"></div>
    <div className="h-48 bg-gray-100 rounded w-full"></div>
  </div>
);

export default function PerformanceDashboard() {
  const [dateRange, setDateRange] = useState('7d'); // '7d', '30d', 'all'
  const [rawPage, setRawPage] = useState(1);
  const [selectedRawMetric, setSelectedRawMetric] = useState(null);
  const [testPath, setTestPath] = useState('');
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [metricToDelete, setMetricToDelete] = useState(null);
  
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [clearScope, setClearScope] = useState('all'); // 'all' or 'range'

  const [rules, setRules] = useState([]);
  
  // Calculate date params using useMemo to prevent infinite loops
  const dates = useMemo(() => {
    if (dateRange === 'all') return {};
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (dateRange === '7d' ? 7 : 30));
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }, [dateRange]);

  const previousDates = useMemo(() => {
    if (dateRange === 'all') return {};
    const end = new Date();
    const days = dateRange === '7d' ? 7 : 30;
    
    // Shift back by the duration of the current range
    const currentStart = new Date();
    currentStart.setDate(end.getDate() - days);
    
    const prevEnd = new Date(currentStart);
    const prevStart = new Date(currentStart);
    prevStart.setDate(prevStart.getDate() - days);
    
    return { startDate: prevStart.toISOString(), endDate: prevEnd.toISOString() };
  }, [dateRange]);

  const rawDates = useMemo(() => ({ ...dates, page: rawPage, limit: 15 }), [dates, rawPage]);

  const { data: summaryData, isLoading: isSummaryLoading } = useGetWebVitalsSummaryQuery(dates);
  const { data: previousSummaryData } = useGetWebVitalsSummaryQuery(previousDates, { skip: dateRange === 'all' });
  const { data: pathsData, isLoading: isPathsLoading } = useGetWorstPerformingPathsQuery(dates);
  const { data: criticalData, isLoading: isCriticalLoading } = useGetCriticalPathsPerformanceQuery(dates);
  const { data: rawData, isLoading: isRawLoading, isFetching: isRawFetching } = useGetRawWebVitalsQuery(rawDates);

  const { data: configData, isLoading: isConfigLoading } = useGetPerformanceConfigQuery();
  const [updateConfig, { isLoading: isUpdatingConfig }] = useUpdatePerformanceConfigMutation();
  const [deleteMetric, { isLoading: isDeletingMetric }] = useDeleteRawMetricMutation();
  const [clearMetrics, { isLoading: isClearingMetrics }] = useClearMetricsMutation();

  useEffect(() => {
    if (configData?.data?.rules) {
      setRules(configData.data.rules);
    } else if (configData?.data?.excludedPaths) {
      // Fallback for legacy excludedPaths
      setRules(configData.data.excludedPaths.map(p => ({ matchType: 'regex', value: p })));
    }
  }, [configData]);

  const handleUpdateConfig = async () => {
    try {
      const validRules = rules.filter(r => r.value.trim() !== '');
      // Test regex validity locally before sending
      validRules.forEach(r => {
        if (r.matchType === 'regex') new RegExp(r.value);
      });
      await updateConfig({ rules: validRules }).unwrap();
      toastService.success('Performance configuration updated');
    } catch (err) {
      toastService.error('Failed to update config. Ensure regex paths are valid.');
    }
  };

  const handleAddRule = () => {
    setRules([...rules, { matchType: 'starts_with', value: '' }]);
  };

  const handleRuleChange = (index, field, value) => {
    const newRules = [...rules];
    newRules[index][field] = value;
    setRules(newRules);
  };

  const handleRemoveRule = (index) => {
    const newRules = rules.filter((_, i) => i !== index);
    setRules(newRules);
  };

  const handleDeleteMetric = async () => {
    if (!metricToDelete) return;
    try {
      await deleteMetric(metricToDelete).unwrap();
      toastService.success('Metric deleted successfully');
      setIsDeleteModalOpen(false);
      setMetricToDelete(null);
    } catch (err) {
      toastService.error('Failed to delete metric');
    }
  };

  const handleClearMetrics = async () => {
    try {
      if (clearScope === 'all') {
        await clearMetrics({ clearAll: true }).unwrap();
      } else {
        await clearMetrics({ startDate: dates.startDate, endDate: dates.endDate }).unwrap();
      }
      toastService.success('Metrics cleared successfully');
      setIsClearModalOpen(false);
    } catch (err) {
      toastService.error('Failed to clear metrics');
    }
  };

  const testPathResult = useMemo(() => {
    if (!testPath) return null;
    return rules.find(rule => {
      if (!rule.value) return false;
      try {
        switch (rule.matchType) {
          case 'starts_with': return testPath.startsWith(rule.value);
          case 'exact': return testPath === rule.value;
          case 'contains': return testPath.includes(rule.value);
          case 'regex': return new RegExp(rule.value).test(testPath);
          default: return false;
        }
      } catch (e) { return false; }
    });
  }, [testPath, rules]);

  const p75Stats = summaryData?.data?.p75 || [];
  const prevP75Stats = previousSummaryData?.data?.p75 || [];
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

  const getTrend = (name, currentVal) => {
    const prev = prevP75Stats.find(s => s.name === name);
    if (!prev || !prev.p75) return null;
    
    const diff = currentVal - prev.p75;
    const percent = (diff / prev.p75) * 100;
    
    // For performance metrics, negative is good (faster)
    const isGood = diff <= 0;
    
    return {
      diff,
      percent,
      isGood
    };
  };

  const formatPieData = (distItem) => {
    return distItem.ratings.map(r => ({
      name: r.rating,
      value: r.count
    }));
  };

  // Distribution Stacked Bar Chart component
  const DistributionChart = ({ data }) => {
    const chartData = data.map(dist => {
      const row = { name: dist.name };
      dist.ratings.forEach(r => {
        row[r.rating] = (r.count / dist.total) * 100;
      });
      return row;
    }).sort((a, b) => (b.poor || 0) - (a.poor || 0));

    return (
      <div className="h-80 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} unit="%" hide />
            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={60} className="text-xs font-bold" />
            <RechartsTooltip 
              formatter={(val) => `${val.toFixed(1)}%`}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend />
            <Bar dataKey="good" name="Good" stackId="a" fill={COLORS.good} barSize={24} />
            <Bar dataKey="needs-improvement" name="Needs Improvement" stackId="a" fill={COLORS['needs-improvement']} />
            <Bar dataKey="poor" name="Poor" stackId="a" fill={COLORS.poor} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <TooltipProvider>
      <div className="w-full flex flex-col h-full bg-gray-50 min-h-screen">
        <AdminPortalHeader title="Performance Metrics" />
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-sm text-gray-500 mt-1">Core Web Vitals & Real User Monitoring</p>
            </div>
            <div className="flex gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-gray-500 bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Good
            <span className="w-2 h-2 rounded-full bg-amber-500 ml-2"></span> Needs Improvement
            <span className="w-2 h-2 rounded-full bg-red-500 ml-2"></span> Poor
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
      </div>

      {/* Global Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {isSummaryLoading ? (
          [...Array(6)].map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          p75Stats.map(stat => {
            const t = THRESHOLDS[stat.name];
            const val = stat.p75?.toFixed(stat.name === 'CLS' ? 3 : 0);
            const trend = getTrend(stat.name, stat.p75);
            
            return (
              <div key={stat.name} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 relative overflow-hidden group">
                <div className={`absolute top-0 left-0 w-1 h-full ${
                  stat.p75 <= t.good ? 'bg-emerald-500' : stat.p75 <= t.poor ? 'bg-amber-500' : 'bg-red-500'
                }`}></div>
                <h3 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-1">
                  {stat.name} (P75)
                  {METRIC_INFO[stat.name] && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="focus:outline-none flex items-center">
                          <InfoIcon />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[260px] p-3 text-left shadow-xl border-gray-200">
                        <div className="space-y-2">
                          <p className="text-[13px] font-bold text-gray-900 border-b border-gray-100 pb-1">{METRIC_INFO[stat.name].title}</p>
                          <p className="text-xs font-normal text-gray-600 leading-relaxed">{METRIC_INFO[stat.name].desc}</p>
                          <p className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded inline-block">{METRIC_INFO[stat.name].target}</p>
                          <p className="text-[11px] text-gray-500 italic mt-1 leading-snug">💡 {METRIC_INFO[stat.name].tip}</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </h3>
                <div className={`text-2xl font-bold ${getMetricColor(stat.name, stat.p75)}`}>
                  {val} <span className="text-sm font-normal text-gray-400">{t?.unit}</span>
                </div>
                
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-xs text-gray-400">
                    {stat.count} samples
                  </div>
                  {trend && (
                    <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center ${
                      trend.isGood ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {trend.isGood ? '↓' : '↑'} {Math.abs(trend.percent).toFixed(1)}%
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Rating Distributions */}
        {isSummaryLoading ? <ChartSkeleton /> : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900">Rating Distributions</h2>
            <p className="text-xs text-gray-500 mb-2">Comparison of user experience quality across all vitals.</p>
            <DistributionChart data={distribution} />
          </div>
        )}

        {/* Critical Paths */}
        {isCriticalLoading ? <ChartSkeleton /> : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Critical Paths (P75)</h2>
            <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200">
              {criticalPaths.map(cp => (
                <div key={cp.label} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{cp.label}</h3>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {cp.metrics.map(m => (
                      <div key={m.name} className="flex-shrink-0 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
                        <div className="text-[10px] font-semibold text-gray-400 uppercase">{m.name}</div>
                        <div className={`text-sm font-bold ${getMetricColor(m.name, m.p75)}`}>
                          {m.p75?.toFixed(m.name === 'CLS' ? 3 : 0)} <span className="text-[10px] font-normal">{THRESHOLDS[m.name]?.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Worst Performing Paths Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Paths Needing Improvement</h2>
            <p className="text-sm text-gray-500">Ranked by percentage of "Poor" ratings across all metrics.</p>
          </div>
          {worstPaths.length > 0 && (
             <div className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded border border-red-100 animate-pulse">
               {worstPaths.filter(p => p.overallPoorPercentage > 30).length} High priority paths
             </div>
          )}
        </div>
        <div className="overflow-x-auto max-h-[500px] overflow-y-auto relative">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Path</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50 text-center">
                  <div className="flex items-center justify-center gap-1">
                    Overall Poor %
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="focus:outline-none flex items-center"><InfoIcon className="w-3 h-3" /></button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[240px] p-3 text-left shadow-xl border-gray-200">
                        <div className="space-y-2">
                          <p className="text-[13px] font-bold text-gray-900 border-b border-gray-100 pb-1">Overall Poor %</p>
                          <p className="text-xs font-normal text-gray-600 leading-relaxed">Percentage of tracking samples where ANY of the web vital metrics scored 'Poor'.</p>
                          <p className="text-[11px] text-gray-500 italic mt-1 leading-snug">💡 Focus on paths with high overall poor percentage first to improve overall user experience.</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </th>
                {['LCP', 'INP', 'CLS', 'FCP', 'TTFB'].map(metric => (
                  <th key={metric} className="px-6 py-4 whitespace-nowrap bg-gray-50">
                    <div className="flex items-center gap-1">
                      {metric}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button className="focus:outline-none flex items-center"><InfoIcon className="w-3 h-3" /></button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[260px] p-3 text-left shadow-xl border-gray-200">
                          <div className="space-y-2">
                            <p className="text-[13px] font-bold text-gray-900 border-b border-gray-100 pb-1">{METRIC_INFO[metric].title}</p>
                            <p className="text-xs font-normal text-gray-600 leading-relaxed">{METRIC_INFO[metric].desc}</p>
                            <p className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded inline-block">{METRIC_INFO[metric].target}</p>
                            <p className="text-[11px] text-gray-500 italic mt-1 leading-snug">💡 {METRIC_INFO[metric].tip}</p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </th>
                ))}
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50 text-right">Samples</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isPathsLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-48"></div></td>
                    <td className="px-6 py-4"><div className="h-4 bg-red-50 rounded w-16 mx-auto"></div></td>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-gray-50 rounded w-12"></div></td>
                    ))}
                    <td className="px-6 py-4 text-right"><div className="h-4 bg-gray-50 rounded w-8 ml-auto"></div></td>
                  </tr>
                ))
              ) : worstPaths.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-gray-500 italic">No path data available for this period.</td>
                </tr>
              ) : (
                worstPaths.map((wp, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4 font-mono text-[10px] text-gray-800 max-w-[300px] truncate" title={wp.path}>
                      {wp.path}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                        wp.overallPoorPercentage > 30 ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                        {wp.overallPoorPercentage.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.LCP ? (
                        <div className={`text-xs ${wp.metrics.LCP.poorPercentage > 20 ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                          {wp.metrics.LCP.poorPercentage.toFixed(0)}% <span className="text-[10px] font-normal opacity-70">poor</span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.INP ? (
                        <div className={`text-xs ${wp.metrics.INP.poorPercentage > 20 ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                          {wp.metrics.INP.poorPercentage.toFixed(0)}% <span className="text-[10px] font-normal opacity-70">poor</span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.CLS ? (
                        <div className={`text-xs ${wp.metrics.CLS.poorPercentage > 20 ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                          {wp.metrics.CLS.poorPercentage.toFixed(0)}% <span className="text-[10px] font-normal opacity-70">poor</span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.FCP ? (
                        <div className={`text-xs ${wp.metrics.FCP.poorPercentage > 20 ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                          {wp.metrics.FCP.poorPercentage.toFixed(0)}% <span className="text-[10px] font-normal opacity-70">poor</span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {wp.metrics.TTFB ? (
                        <div className={`text-xs ${wp.metrics.TTFB.poorPercentage > 20 ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                          {wp.metrics.TTFB.poorPercentage.toFixed(0)}% <span className="text-[10px] font-normal opacity-70">poor</span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-400 text-[10px] font-medium">
                      {Math.max(...Object.values(wp.metrics).map(m => m.totalSamples))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Raw Metrics Collection Points */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-8">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Individual Collection Points</h2>
            <p className="text-sm text-gray-500">Raw data points collected from user devices.</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsClearModalOpen(true)}
              className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              Clear Data
            </button>
            <div className="flex gap-2">
              <button 
                disabled={rawPage === 1 || isRawFetching}
                onClick={() => setRawPage(p => Math.max(1, p - 1))}
                className="p-1.5 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
              </button>
              <span className="flex items-center text-xs font-bold text-gray-600 px-2 bg-gray-50 rounded-lg">
                {rawData?.data?.page || 1} / {rawData?.data?.totalPages || 1}
              </span>
              <button 
                disabled={!rawData?.data?.totalPages || rawPage >= rawData?.data?.totalPages || isRawFetching}
                onClick={() => setRawPage(p => p + 1)}
                className="p-1.5 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto relative max-h-[600px] overflow-y-auto">
          {isRawFetching && (
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center z-20">
              <div className="bg-white px-4 py-2 rounded-full shadow-lg border border-gray-100 flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-teal-600 text-xs font-bold">Refreshing data...</span>
              </div>
            </div>
          )}
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Time</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Metric</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Value</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Rating</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Session ID</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Path</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50">Connection</th>
                <th className="px-6 py-4 whitespace-nowrap bg-gray-50 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isRawLoading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-gray-50 rounded w-full"></div></td>
                    ))}
                    <td className="px-6 py-4"></td>
                  </tr>
                ))
              ) : !rawData?.data?.metrics?.length ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-400 italic">No raw metrics found for this period.</td>
                </tr>
              ) : (
                rawData.data.metrics.map((m) => (
                  <tr key={m._id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-gray-400 text-[10px]">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-700">
                      {m.name}
                    </td>
                    <td className="px-6 py-4 text-gray-800 font-mono text-xs">
                      {m.value} <span className="text-[10px] text-gray-400 font-normal">{THRESHOLDS[m.name]?.unit}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider
                        ${m.rating === 'good' ? 'bg-emerald-100 text-emerald-700' : 
                          m.rating === 'needs-improvement' ? 'bg-amber-100 text-amber-700' : 
                          'bg-red-100 text-red-700'}`}>
                        {m.rating.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[10px] font-mono text-gray-400" title={m.pageLoadId}>
                      {m.pageLoadId ? m.pageLoadId.substring(0, 8) + '...' : '-'}
                    </td>
                    <td className="px-6 py-4 text-[10px] font-mono text-gray-500 truncate max-w-[200px]" title={m.path}>
                      {m.path}
                    </td>
                    <td className="px-6 py-4 text-[10px] text-gray-400 font-medium">
                      {m.effectiveType ? (
                        <span className="bg-gray-100 px-1.5 py-0.5 rounded uppercase tracking-tighter">{m.effectiveType}</span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setSelectedRawMetric(m)}
                        className="p-1.5 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                      </button>
                      <button 
                        onClick={() => {
                          setMetricToDelete(m._id);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                        title="Delete Data Point"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Detail Modal */}
      {selectedRawMetric && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedRawMetric(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              &times;
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Metric Details: {selectedRawMetric.name}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-bold text-gray-700 mb-2 border-b pb-1">Performance</h3>
                <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">Value:</span> <span className="font-mono">{selectedRawMetric.value} {THRESHOLDS[selectedRawMetric.name]?.unit}</span></p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">Rating:</span> <span className="font-semibold capitalize">{selectedRawMetric.rating.replace('-', ' ')}</span></p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">Session:</span> <span className="font-mono text-xs">{selectedRawMetric.pageLoadId || 'N/A'}</span></p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">Path:</span> <span className="font-mono text-xs">{selectedRawMetric.path}</span></p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">Time:</span> {new Date(selectedRawMetric.createdAt).toLocaleString()}</p>
                <p className="text-sm mb-1">
                  <span className="text-gray-500 w-24 inline-block">Target Element:</span> 
                  {selectedRawMetric.targetElement ? (
                    <span className="bg-gray-200 px-1 py-0.5 rounded font-mono text-xs break-all">{selectedRawMetric.targetElement}</span>
                  ) : <span className="text-gray-400">N/A</span>}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-bold text-gray-700 mb-2 border-b pb-1">Environment</h3>
                <p className="text-sm mb-1"><span className="text-gray-500 w-32 inline-block">Network Type:</span> {selectedRawMetric.effectiveType?.toUpperCase() || 'N/A'}</p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-32 inline-block">Downlink:</span> {selectedRawMetric.downlink ? `${selectedRawMetric.downlink} Mbps` : 'N/A'}</p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-32 inline-block">RTT:</span> {selectedRawMetric.rtt ? `${selectedRawMetric.rtt} ms` : 'N/A'}</p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-32 inline-block">Device Memory:</span> {selectedRawMetric.deviceMemory ? `${selectedRawMetric.deviceMemory} GB` : 'N/A'}</p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-32 inline-block">CPU Cores:</span> {selectedRawMetric.hardwareConcurrency || 'N/A'}</p>
                <p className="text-sm mb-1"><span className="text-gray-500 w-32 inline-block">Screen Size:</span> {selectedRawMetric.screenWidth ? `${selectedRawMetric.screenWidth}x${selectedRawMetric.screenHeight}` : 'N/A'}</p>
              </div>
            </div>
            
            <div className="mt-4 bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-bold text-gray-700 mb-2 border-b pb-1">User Context</h3>
              <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">User ID:</span> {selectedRawMetric.userId?._id || 'Anonymous'}</p>
              {selectedRawMetric.userId && (
                <>
                  <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">Name:</span> {selectedRawMetric.userId.name || 'N/A'}</p>
                  <p className="text-sm mb-1"><span className="text-gray-500 w-24 inline-block">Email:</span> {selectedRawMetric.userId.email || 'N/A'}</p>
                </>
              )}
              <p className="text-sm mt-2 text-gray-500 break-all text-xs border-t pt-2">
                <strong>User Agent:</strong> {selectedRawMetric.userAgent || 'Unknown'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Settings / Configuration Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-8">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Performance Tracking Configuration</h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage exactly which pages and routes should be ignored by the analytics tracker.
            </p>
          </div>
          <div className="bg-teal-50 border border-teal-100 rounded-lg px-3 py-1.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
            <span className="text-teal-700 text-xs font-bold">RUM Tracker Active</span>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 text-sm text-blue-800">
                <h4 className="font-bold flex items-center mb-2">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  How it works
                </h4>
                <p className="mb-2">Enter paths to exclude from performance tracking. Useful for admin pages, test routes, or internal tools.</p>
                <div className="grid grid-cols-2 gap-4 text-xs opacity-80">
                  <div>• <strong>Starts With:</strong> Prefixes (e.g., /admin)</div>
                  <div>• <strong>Exact Match:</strong> specific pages only</div>
                  <div>• <strong>Contains:</strong> any partial URL match</div>
                  <div>• <strong>Custom Regex:</strong> complex patterns</div>
                </div>
              </div>

              {isConfigLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse"></div>)}
                </div>
              ) : (
                <div className="space-y-3">
                  {rules.map((rule, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-3 items-center group">
                      <div className="col-span-3">
                        <select 
                          className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-xs font-semibold focus:ring-teal-500 focus:bg-white transition-all"
                          value={rule.matchType}
                          onChange={(e) => handleRuleChange(idx, 'matchType', e.target.value)}
                        >
                          <option value="starts_with">Starts With</option>
                          <option value="exact">Exact Match</option>
                          <option value="contains">Contains</option>
                          <option value="regex">Regex</option>
                        </select>
                      </div>
                      <div className="col-span-8">
                        <input 
                          type="text"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:ring-teal-500 focus:border-teal-500 transition-all"
                          value={rule.value}
                          onChange={(e) => handleRuleChange(idx, 'value', e.target.value)}
                          placeholder={rule.matchType === 'regex' ? '^/admin(/|$)' : '/admin'}
                        />
                      </div>
                      <div className="col-span-1 flex justify-center">
                        <button 
                          onClick={() => handleRemoveRule(idx)}
                          className="text-gray-300 hover:text-red-500 transition-colors p-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                      </div>
                    </div>
                  ))}

                  <button 
                    className="w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-xs font-bold text-gray-400 hover:border-teal-300 hover:text-teal-500 transition-all flex items-center justify-center gap-2"
                    onClick={handleAddRule}
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    Add New Exclusion Rule
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 border-l border-gray-100 lg:pl-8">
              <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Live Rule Tester
              </h4>
              <p className="text-xs text-gray-500 mb-4">Type a path below to see if your current rules would exclude it from tracking.</p>
              
              <div className="space-y-4">
                <input 
                  type="text"
                  placeholder="e.g. /admin/users/123"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-mono focus:ring-teal-500 transition-all shadow-inner bg-gray-50"
                  value={testPath}
                  onChange={(e) => setTestPath(e.target.value)}
                />

                {testPath && (
                  <div className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
                    testPathResult ? 'bg-amber-50 border-amber-100 text-amber-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
                  }`}>
                    <div className={`p-2 rounded-full ${testPathResult ? 'bg-amber-200' : 'bg-emerald-200'}`}>
                      {testPathResult ? (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.366zM7.5 14.89l8.366-8.367a6 6 0 01-8.367 8.367z" clipRule="evenodd" /></svg>
                      ) : (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      )}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase opacity-60">Result</div>
                      <div className="text-xs font-bold">
                        {testPathResult ? 'Path EXCLUDED' : 'Path TRACKED'}
                      </div>
                      {testPathResult && (
                        <div className="text-[10px] mt-1 italic">Matched: {testPathResult.matchType} "{testPathResult.value}"</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
            <button 
              className="px-8 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 disabled:opacity-50 transition-all shadow-md active:scale-95 flex items-center gap-2"
              onClick={handleUpdateConfig}
              disabled={isUpdatingConfig}
            >
              {isUpdatingConfig ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : 'Apply Configuration Changes'}
            </button>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setMetricToDelete(null);
        }}
        onConfirm={handleDeleteMetric}
        text="Are you sure you want to delete this raw metric data point?"
        confirmText="Delete"
        disableConfirm={isDeletingMetric}
      />

      {isClearModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6 relative">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Clear Metrics Data</h2>
            <p className="text-sm text-gray-500 mb-4">Are you sure you want to delete performance tracking data? This action cannot be undone.</p>
            
            <div className="space-y-3 mb-6">
              <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="radio" 
                  name="clearScope" 
                  value="range" 
                  checked={clearScope === 'range'} 
                  onChange={(e) => setClearScope(e.target.value)}
                  className="w-4 h-4 text-teal-600 border-gray-300 focus:ring-teal-500"
                  disabled={dateRange === 'all'}
                />
                <div className="ml-3">
                  <div className="text-sm font-semibold text-gray-900">Clear Current Range Only</div>
                  <div className="text-xs text-gray-500">Delete metrics from the currently selected time filter (last {dateRange === '7d' ? '7' : '30'} days).</div>
                </div>
              </label>
              
              <label className="flex items-center p-3 border border-red-100 bg-red-50 rounded-lg cursor-pointer">
                <input 
                  type="radio" 
                  name="clearScope" 
                  value="all" 
                  checked={clearScope === 'all'} 
                  onChange={(e) => setClearScope(e.target.value)}
                  className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                />
                <div className="ml-3">
                  <div className="text-sm font-semibold text-red-900">Clear All Data</div>
                  <div className="text-xs text-red-700">Delete ALL metrics from the database permanently.</div>
                </div>
              </label>
            </div>
            
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setIsClearModalOpen(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors disabled:opacity-50"
                disabled={isClearingMetrics}
              >
                Cancel
              </button>
              <button 
                onClick={handleClearMetrics}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                disabled={isClearingMetrics}
              >
                {isClearingMetrics ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                )}
                {isClearingMetrics ? 'Clearing...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
    </TooltipProvider>
  );
}
