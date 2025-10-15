import { useState, useEffect } from "react";
import axios from "axios";
import UserDashboard from "./components/UserDashboard";
import OverviewDashboard from "./components/OverviewDashboard";
import LandingPage from "./components/LandingPage";
import { fetchApiKeys } from "./services/api";

export default function App() {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => {
    if (showDashboard) {
      const loadApiKeys = async () => {
        try {
          const keys = await fetchApiKeys();
          setApiKeys(keys);
          setLoading(false);
        } catch (err) {
          setError("Failed to load API keys");
          setLoading(false);
          console.error("Error fetching API keys:", err);
        }
      };

      loadApiKeys();
    }
  }, [showDashboard]);

  const triggerBurst = async (apiKey, burstSize) => {
    let success = 0;
    let failed = 0;

    // Send requests in parallel
    const requests = Array(burstSize).fill().map(() =>
      axios.get("http://localhost:3000/api/data", {
        headers: { "x-api-key": apiKey }
      })
      .then(() => { success++; })
      .catch(() => { failed++; })
    );

    await Promise.all(requests);
    return { success, failed };
  };

  // Show landing page if not yet entered dashboard
  if (!showDashboard) {
    return <LandingPage onStart={() => setShowDashboard(true)} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6 flex items-center justify-center">
        <div className="text-xl flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500 mb-4"></div>
          <div>Loading dashboard...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6 flex items-center justify-center">
        <div className="text-xl text-red-400 text-center max-w-md">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="font-bold mb-2">Connection Error</div>
          <div className="mb-4">{error}</div>
          <div className="text-sm text-gray-400 mb-6">
            Please ensure the backend server is running on port 3000
          </div>
          <button
            onClick={() => window.location.reload()}
            className="bg-gray-800 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-green-400">
                Rate Limiter Dashboard 🚦
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Real-time API monitoring and management
              </p>
            </div>
            <button
              onClick={() => setShowDashboard(false)}
              className="text-gray-400 hover:text-white transition-colors flex items-center text-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
              </svg>
              Back to Home
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Dashboard */}
        <div className="mb-8">
          <OverviewDashboard />
        </div>

        {/* User Dashboards */}
        {apiKeys.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-12 text-center shadow-lg">
            <div className="text-5xl mb-4">📊</div>
            <div className="text-xl text-gray-300 mb-2">No API keys found</div>
            <p className="text-gray-500 max-w-md mx-auto">
              Add API keys to the database to start monitoring rate limits
            </p>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">API Keys</h2>
              <div className="text-sm text-gray-400">
                Showing {apiKeys.length} API {apiKeys.length === 1 ? 'key' : 'keys'}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {apiKeys.map((keyData) => (
                <UserDashboard
                  key={keyData._id}
                  user={keyData.owner || `User ${keyData.key.substring(0, 8)}`}
                  apiKey={keyData.key}
                  dailyLimit={keyData.perDay}
                  burstSize={Math.min(50, Math.floor(keyData.perMinute / 2))}
                  onBurst={() => triggerBurst(keyData.key, Math.min(50, Math.floor(keyData.perMinute / 2)))}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-400 text-sm">
            Rate Limiter Dashboard • Real-time API Monitoring
          </div>
        </div>
      </footer>
    </div>
  );
}