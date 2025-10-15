import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LogViewer = ({ apiKey }) => {
  const [logs, setLogs] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const fetchLogs = async () => {
    try {
      const response = await fetch(`http://localhost:3000/admin/logs/${apiKey}`);
      const data = await response.json();
      setLogs(data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [apiKey]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'allowed':
        return 'text-green-400';
      case 'blocked':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <motion.div className="bg-gray-800 rounded-lg p-4 mt-4">
      <div 
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="text-lg font-semibold">Request Logs</h3>
        <button className="text-gray-400 hover:text-white">
          {isExpanded ? '▼' : '▶'}
        </button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4"
          >
            <div className="max-h-60 overflow-y-auto">
              {logs.length > 0 ? (
                <table className="w-full text-sm">
                  <thead className="text-gray-400">
                    <tr>
                      <th className="text-left p-2">Time</th>
                      <th className="text-left p-2">Route</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Response Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, index) => (
                      <tr 
                        key={log._id} 
                        className={`border-t border-gray-700 ${
                          index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'
                        }`}
                      >
                        <td className="p-2 text-gray-300">
                          {formatTimestamp(log.timestamp)}
                        </td>
                        <td className="p-2 text-gray-300">{log.route}</td>
                        <td className={`p-2 ${getStatusColor(log.status)}`}>
                          {log.status}
                        </td>
                        <td className="p-2 text-gray-300">
                          {log.responseTime}ms
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-gray-400 text-center py-4">No logs available</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default LogViewer;