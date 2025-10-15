import { useState } from 'react';
import { motion } from 'framer-motion';

const ApiKeyManager = ({ onCreateKey }) => {
  const [formData, setFormData] = useState({
    owner: '',
    perMinute: 0,
    perDay: 0
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreateKey(formData);
    setFormData({ owner: '', perMinute: 0, perDay: 0 });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-gray-800 rounded-2xl p-6 shadow-lg w-full max-w-md mx-auto mb-6"
    >
      <h2 className="text-xl font-semibold mb-4">Create New API Key</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Owner/Application Name
          </label>
          <input
            type="text"
            value={formData.owner}
            onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
            className="w-full px-3 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Requests Per Minute
            </label>
            <input
              type="number"
              value={formData.perMinute}
              onChange={(e) => setFormData({ ...formData, perMinute: parseInt(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              required
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Requests Per Day
            </label>
            <input
              type="number"
              value={formData.perDay}
              onChange={(e) => setFormData({ ...formData, perDay: parseInt(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              required
              min="1"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Create API Key
        </button>
      </form>
    </motion.div>
  );
};

export default ApiKeyManager;