import { motion } from "framer-motion";

const UsageCard = ({ keyName, allowed, blocked, total }) => {
  const percentUsed = ((allowed + blocked) / total) * 100 || 0;

  return (
    <motion.div
      className="bg-gray-800 rounded-2xl shadow-lg p-5 w-full sm:w-[300px]"
      whileHover={{ scale: 1.03 }}
    >
      <h2 className="text-xl font-semibold mb-3">{keyName}</h2>
      <div className="text-gray-300 text-sm mb-2">Allowed: {allowed}</div>
      <div className="text-gray-300 text-sm mb-2">Blocked: {blocked}</div>
      <div className="w-full bg-gray-700 h-2 rounded-full mt-2">
        <div
          className="bg-green-500 h-2 rounded-full"
          style={{ width: `${percentUsed}%` }}
        ></div>
      </div>
      <p className="mt-2 text-xs text-gray-400">
        {allowed + blocked}/{total} requests logged
      </p>
    </motion.div>
  );
};

export default UsageCard;
