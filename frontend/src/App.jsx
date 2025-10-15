import { useState, useEffect } from "react";
import axios from "axios";
import UserDashboard from "./components/UserDashboard";

export default function App() {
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

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-green-400">
        Rate Limiter Dashboard 🚦
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-7xl mx-auto">
        {/* Non-Premium User */}
        <UserDashboard
          user="User A"
          apiKey="KEY_A"
          dailyLimit={100}
          burstSize={50}
          onBurst={() => triggerBurst("KEY_A", 50)}
        />

        {/* Premium User */}
        <UserDashboard
          user="User B"
          apiKey="KEY_B"
          dailyLimit={500}
          burstSize={200}
          onBurst={() => triggerBurst("KEY_B", 200)}
        />
      </div>
    </div>
  );
}
