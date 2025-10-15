import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchUsageStats, fetchApiKeys } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const OverviewDashboard = () => {
  const [usageStats, setUsageStats] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [stats, keys] = await Promise.all([
          fetchUsageStats(),
          fetchApiKeys()
        ]);
        setUsageStats(stats);
        setApiKeys(keys);
        setLoading(false);
      } catch (error) {
        console.error('Error loading overview data:', error);
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, []);

  // Prepare data for charts
  const chartData = usageStats.map(stat => ({
    name: stat._id ? stat._id.substring(0, 8) : 'Unknown',
    allowed: stat.allowed || 0,
    blocked: stat.blocked || 0,
    total: stat.totalRequests || 0
  }));

  const pieData = [
    { name: 'Allowed', value: usageStats.reduce((sum, stat) => sum + (stat.allowed || 0), 0) },
    { name: 'Blocked', value: usageStats.reduce((sum, stat) => sum + (stat.blocked || 0), 0) }
  ];

  const COLORS = ['#4ade80', '#f87171'];

  const totalRequests = usageStats.reduce((sum, stat) => sum + (stat.totalRequests || 0), 0);
  const totalAllowed = usageStats.reduce((sum, stat) => sum + (stat.allowed || 0), 0);
  const totalBlocked = usageStats.reduce((sum, stat) => sum + (stat.blocked || 0), 0);
  const successRate = totalRequests > 0 ? Math.round((totalAllowed / totalRequests) * 100) : 0;

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <div className="text-gray-400">Loading overview...</div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800 rounded-xl p-6 shadow-lg"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">System Overview</h2>
        <p className="text-gray-400">Real-time analytics and monitoring</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg p-5 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-200 text-sm font-medium">Total API Keys</h3>
              <p className="text-3xl font-bold text-white mt-1">{apiKeys.length}</p>
            </div>
            <div className="bg-blue-500/20 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-lg p-5 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-200 text-sm font-medium">Total Requests</h3>
              <p className="text-3xl font-bold text-white mt-1">{totalRequests}</p>
            </div>
            <div className="bg-green-500/20 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-amber-600 to-orange-700 rounded-lg p-5 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-200 text-sm font-medium">Success Rate</h3>
              <p className="text-3xl font-bold text-white mt-1">{successRate}%</p>
            </div>
            <div className="bg-amber-500/20 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-rose-600 to-pink-700 rounded-lg p-5 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-200 text-sm font-medium">Blocked Requests</h3>
              <p className="text-3xl font-bold text-white mt-1">{totalBlocked}</p>
            </div>
            <div className="bg-rose-500/20 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-rose-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Requests by API Key */}
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-white">Requests by API Key</h3>
            <p className="text-sm text-gray-400">Allowed vs Blocked requests per key</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444" vertical={false} />
                <XAxis dataKey="name" stroke="#888" angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="allowed" fill="#4ade80" name="Allowed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="blocked" fill="#f87171" name="Blocked" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Request Distribution */}
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-white">Request Distribution</h3>
            <p className="text-sm text-gray-400">Overall allowed vs blocked requests</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px'
                  }}
                  formatter={(value) => [value, 'Requests']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OverviewDashboard;