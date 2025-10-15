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
  ResponsiveContainer
} from 'recharts';

const UserDashboard = ({ 
  user, 
  apiKey, 
  dailyLimit, 
  burstSize,
  onBurst 
}) => {
  const [dailyRequests, setDailyRequests] = useState(() => {
    // Try to get persisted data from localStorage
    const saved = localStorage.getItem(`requests_${apiKey}`);
    return saved ? JSON.parse(saved) : 0;
  });
  const [realtimeData, setRealtimeData] = useState([]);
  const [isResetting, setIsResetting] = useState(false);

  // Update realtime data
  const updateChart = (successCount, failureCount) => {
    const now = new Date();
    const time = now.toLocaleTimeString();
    
    setRealtimeData(prev => {
      const newData = [
        ...prev,
        { time, success: successCount, failed: failureCount }
      ].slice(-20); // Keep last 20 data points
      return newData;
    });
  };

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(`requests_${apiKey}`, JSON.stringify(dailyRequests));
  }, [dailyRequests, apiKey]);

  const handleBurst = async () => {
    if (onBurst) {
      const result = await onBurst();
      updateChart(result.success, result.failed);
      setDailyRequests(prev => {
        const newValue = prev + result.success;
        return newValue;
      });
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
      setRealtimeData([]);
      localStorage.setItem(`requests_${apiKey}`, '0');
    } catch (error) {
      console.error('Reset failed:', error);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800 rounded-xl p-6 w-full"
    >
      <h2 className="text-2xl font-bold mb-6 text-green-400">
        {user} {apiKey}
      </h2>

      {/* Daily Usage Stats */}
      <div className="bg-gray-700 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm text-gray-400">Daily Requests</h3>
            <p className="text-2xl font-bold text-white">{dailyRequests}</p>
            <p className="text-xs text-gray-400">
              {dailyRequests >= dailyLimit ? 'Daily limit reached' : `${dailyLimit - dailyRequests} remaining today`}
            </p>
          </div>
          <div>
            <h3 className="text-sm text-gray-400">Daily Limit</h3>
            <p className="text-2xl font-bold text-white">{dailyLimit}</p>
            <p className="text-xs text-gray-400">Resets at midnight</p>
          </div>
        </div>
        {/* Progress Bar */}
        <div className="w-full h-2 bg-gray-600 rounded-full mt-4">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              dailyRequests >= dailyLimit ? 'bg-red-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min((dailyRequests / dailyLimit) * 100, 100)}%` }}
          />
        </div>
        {dailyRequests >= dailyLimit && (
          <div className="mt-2 text-red-400 text-sm text-center">
            Daily limit exceeded. New requests will be available tomorrow.
          </div>
        )}
      </div>

      {/* Realtime Chart */}
      <div className="h-64 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={realtimeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: 'none',
                borderRadius: '8px'
              }}
            />
            <Line
              type="monotone"
              dataKey="success"
              stroke="#4ade80"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="failed"
              stroke="#f87171"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={handleBurst}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          Trigger {burstSize} Request Burst
        </button>
        
        <button
          onClick={handleReset}
          disabled={isResetting}
          className={`w-full border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white font-bold py-3 px-6 rounded-lg transition-colors ${
            isResetting ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isResetting ? 'Resetting...' : 'Reset Limits'}
        </button>
      </div>

      {/* Logs Section */}
      <LogViewer apiKey={apiKey} />
    </motion.div>
  );
};

export default UserDashboard;