import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchLogs } from '../services/api';

const LogViewer = ({ apiKey }) => {
  const [logs, setLogs] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, allowed, blocked

  const fetchLogsData = async () => {
    try {
      const data = await fetchLogs(apiKey);
      setLogs(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching logs:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isExpanded) {
      fetchLogsData();
      const interval = setInterval(fetchLogsData, 5000); // Refresh every 5 seconds
      return () => clearInterval(interval);
    }
  }, [apiKey, isExpanded]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'allowed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'blocked':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getMethodColor = (method) => {
    switch (method) {
      case 'GET':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'POST':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'PUT':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'DELETE':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.status === filter);

  return (
    <motion.div className="bg-gray-800 rounded-lg p-4 mt-4 border border-gray-700">
      <div 
        className="flex justify-between items-center cursor-pointer py-2"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold">Request Logs</h3>
          <span className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded-full">
            {logs.length} entries
          </span>
        </div>
        <button className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-700">
          {isExpanded ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          )}
        </button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {/* Filter Controls */}
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={() => setFilter('all')}
                className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                  filter === 'all' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                All Logs
              </button>
              <button
                onClick={() => setFilter('allowed')}
                className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                  filter === 'allowed' 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Allowed
              </button>
              <button
                onClick={() => setFilter('blocked')}
                className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                  filter === 'blocked' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Blocked
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-gray-700 overflow-hidden">
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                  <p className="text-gray-400">Loading logs...</p>
                </div>
              ) : filteredLogs.length > 0 ? (
                <div className="max-h-80 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-700 text-gray-400 sticky top-0">
                      <tr>
                        <th className="text-left p-3 font-medium w-1/4">Time</th>
                        <th className="text-left p-3 font-medium">Route</th>
                        <th className="text-left p-3 font-medium w-24">Status</th>
                        <th className="text-left p-3 font-medium w-28">Response</th>
                      </tr>
                    </thead>
                    <tbody className="table-row-hover">
                      {filteredLogs.map((log, index) => (
                        <tr 
                          key={log._id} 
                          className={`border-t border-gray-700 hover:bg-gray-700 transition-colors ${
                            index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'
                          }`}
                        >
                          <td className="p-3 text-gray-300 font-mono text-xs">
                            {formatTimestamp(log.timestamp)}
                          </td>
                          <td className="p-3 text-gray-300">
                            <div className="flex items-center">
                              <span className={`text-xs px-2 py-1 rounded mr-2 border ${getMethodColor(log.method || 'GET')}`}>
                                {log.method || 'GET'}
                              </span>
                              <span className="truncate max-w-xs">{log.route}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(log.status)}`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="p-3 text-gray-300">
                            <span className="font-mono text-xs">{log.responseTime || 0}ms</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-400 font-medium">No logs found</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {filter === 'all' ? 'No request logs available yet' : `No ${filter} requests found`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default LogViewer;