import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import LogViewer from './LogViewer';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { fetchUsageStats } from '../services/api';

const UserDashboard = ({ 
  user, 
  apiKey, 
  dailyLimit, 
  burstSize,
  onBurst 
}) => {
  const [dailyRequests, setDailyRequests] = useState(0);
  const [minuteRequests, setMinuteRequests] = useState(0);
  const [realtimeData, setRealtimeData] = useState([]);
  const [isResetting, setIsResetting] = useState(false);
  const [usageStats, setUsageStats] = useState({ allowed: 0, blocked: 0 });
  const [loading, setLoading] = useState(true);

  // Fetch usage stats
  useEffect(() => {
    const loadUsageStats = async () => {
      try {
        const stats = await fetchUsageStats();
        const keyStats = stats.find(stat => stat._id === apiKey);
        if (keyStats) {
          setUsageStats({
            allowed: keyStats.allowed || 0,
            blocked: keyStats.blocked || 0
          });
          setDailyRequests(keyStats.totalRequests || 0);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching usage stats:', error);
        setLoading(false);
      }
    };

    loadUsageStats();
    const interval = setInterval(loadUsageStats, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, [apiKey]);

  // Update realtime data
  const updateChart = (successCount, failureCount) => {
    const now = new Date();
    const time = now.toLocaleTimeString();
    
    setRealtimeData(prev => {
      const newData = [
        ...prev,
        { 
          time, 
          success: successCount, 
          failed: failureCount,
          total: successCount + failureCount
        }
      ].slice(-20); // Keep last 20 data points
      return newData;
    });
  };

  const handleBurst = async () => {
    if (onBurst) {
      const result = await onBurst();
      updateChart(result.success, result.failed);
      setDailyRequests(prev => prev + result.success);
    }
  };

  const handleReset = async () => {
    try {
      setIsResetting(true);
      const response = await fetch(`http://localhost:3000/admin/reset/${apiKey}`, {
        method: 'POST'
      });
      
      if (!response.ok) {
        throw new Error('Reset failed');
      }

      setDailyRequests(0);
      setMinuteRequests(0);
      setRealtimeData([]);
      setUsageStats({ allowed: 0, blocked: 0 });
    } catch (error) {
      console.error('Reset failed:', error);
    } finally {
      setIsResetting(false);
    }
  };

  const successRate = usageStats.allowed + usageStats.blocked > 0 
    ? Math.round((usageStats.allowed / (usageStats.allowed + usageStats.blocked)) * 100)
    : 0;

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-xl p-6 w-full shadow-lg"
      >
        <div className="flex flex-col items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <div className="text-gray-400">Loading dashboard...</div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800 rounded-xl p-6 w-full shadow-lg hover:shadow-xl transition-all duration-300 card-hover"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-700">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-white truncate">
            {user}
          </h2>
          <p className="text-sm text-gray-400 font-mono truncate mt-1">
            {apiKey}
          </p>
        </div>
        <div className="ml-4 flex-shrink-0">
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            dailyRequests >= dailyLimit 
              ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
              : 'bg-green-500/20 text-green-400 border border-green-500/30'
          }`}>
            {dailyRequests >= dailyLimit ? 'LIMIT EXCEEDED' : 'ACTIVE'}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm text-gray-400 mb-1">Daily Requests</h3>
              <p className="text-2xl font-bold text-white">{dailyRequests}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">
                {dailyRequests >= dailyLimit ? 'Limit reached' : `${dailyLimit - dailyRequests} remaining`}
              </p>
            </div>
          </div>
          <div className="mt-3 w-full bg-gray-600 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                dailyRequests >= dailyLimit ? 'bg-red-500' : 'bg-gradient-to-r from-green-500 to-blue-500'
              }`}
              style={{ width: `${Math.min((dailyRequests / dailyLimit) * 100, 100)}%` }}
            />
          </div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <h3 className="text-sm text-gray-400 mb-1">Daily Limit</h3>
          <p className="text-2xl font-bold text-white">{dailyLimit}</p>
          <p className="text-xs text-gray-400 mt-1">Resets at midnight</p>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <h3 className="text-sm text-gray-400 mb-1">Success Rate</h3>
          <p className="text-2xl font-bold text-white">{successRate}%</p>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>{usageStats.allowed} allowed</span>
            <span>{usageStats.blocked} blocked</span>
          </div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <h3 className="text-sm text-gray-400 mb-1">Burst Size</h3>
          <p className="text-2xl font-bold text-white">{burstSize}</p>
          <p className="text-xs text-gray-400 mt-1">Requests per burst</p>
        </div>
      </div>

      {/* Realtime Chart */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm text-gray-400">Request Activity</h3>
          <span className="text-xs text-gray-500">Last 20 data points</span>
        </div>
        <div className="h-40 bg-gray-700 rounded-lg p-2 border border-gray-600">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={realtimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#444" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#888" 
                tick={{ fontSize: 10 }}
                tickCount={4}
              />
              <YAxis 
                stroke="#888" 
                tick={{ fontSize: 10 }}
                width={25}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                labelStyle={{ color: '#fff', fontWeight: 'bold' }}
              />
              <Area
                type="monotone"
                dataKey="success"
                stackId="1"
                stroke="#4ade80"
                fill="#4ade80"
                fillOpacity={0.3}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="failed"
                stackId="2"
                stroke="#f87171"
                fill="#f87171"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={handleBurst}
          disabled={dailyRequests >= dailyLimit || isResetting}
          className={`py-3 px-4 rounded-lg font-medium transition-all btn-transition ${
            dailyRequests >= dailyLimit 
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg'
          }`}
        >
          Trigger Burst
        </button>
        
        <button
          onClick={handleReset}
          disabled={isResetting}
          className={`py-3 px-4 rounded-lg font-medium transition-all btn-transition border-2 ${
            isResetting 
              ? 'border-gray-700 text-gray-500 cursor-not-allowed' 
              : 'border-red-500 text-red-500 hover:bg-red-500 hover:text-white shadow-md hover:shadow-lg'
          }`}
        >
          {isResetting ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current mr-2"></div>
              Resetting...
            </div>
          ) : 'Reset Limits'}
        </button>
      </div>

      {/* Logs Section */}
      <LogViewer apiKey={apiKey} />
    </motion.div>
  );
};

export default UserDashboard;