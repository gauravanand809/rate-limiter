import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

const LiveChart = ({ data }) => {
  return (
    <div className="bg-gray-800 rounded-2xl p-5 shadow-lg mt-6">
      <h2 className="text-xl font-semibold mb-3">Live Usage Trend</h2>
      <LineChart width={600} height={250} data={data}>
        <Line type="monotone" dataKey="allowed" stroke="#4ade80" />
        <Line type="monotone" dataKey="blocked" stroke="#f87171" />
        <CartesianGrid stroke="#555" strokeDasharray="3 3" />
        <XAxis dataKey="time" stroke="#aaa" />
        <YAxis stroke="#aaa" />
        <Tooltip />
      </LineChart>
    </div>
  );
};

export default LiveChart;
